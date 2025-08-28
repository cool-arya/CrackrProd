import { useState, useEffect } from 'react';
import logo from '../assets/logo.png';
import ChatScreen from '@/components/screens/onboarding';


interface CrackrSplashProps {
  children?: React.ReactNode;
}

const LandingPage: React.FC<CrackrSplashProps> = ({}) => {
  const [showLogo, setShowLogo] = useState(false);
  const [visibleLetters, setVisibleLetters] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [showChat, setShowChat] = useState(false);
  
  const taglineLines = [
    "Crack Any Exam With Crackr",
  ];

  // Calculate total letters across all lines
  const totalLetters = taglineLines.join('').length;
  
  // Calculate letters per line for timing
  const lettersPerLine = taglineLines.map(line => line.length);
  
  useEffect(() => {
    // Start logo animation after a brief delay
    const logoTimer = setTimeout(() => {
      setShowLogo(true);
    }, 500);

    // Start letter animation after logo appears
    const letterTimer = setTimeout(() => {
      const interval = setInterval(() => {
        setVisibleLetters(prev => {
          if (prev >= totalLetters) {
            clearInterval(interval);
            // Auto-transition to chat screen after text animation completes
            setTimeout(() => {
              setIsTransitioning(true);
              // Start chat screen after a brief delay to allow transition to begin
              setTimeout(() => {
                setShowChat(true);
              }, 800);
            }, 1500); // Wait 1.5 seconds after text completes
            return prev;
          }
          return prev + 1;
        });
      }, 2000 / Math.max(...lettersPerLine)); // Adjust timing so longest line takes 2 seconds

      return () => clearInterval(interval);
    }, 1500); // Start letter animation 1.5s after component mounts

    return () => {
      clearTimeout(logoTimer);
      clearTimeout(letterTimer);
    };
  }, [totalLetters, lettersPerLine]);

  // Function to get visible text up to current letter count
  const getVisibleText = () => {
    let currentLetterCount = 0;
    const result = [];
    
    for (let lineIndex = 0; lineIndex < taglineLines.length; lineIndex++) {
      const line = taglineLines[lineIndex];
      let visibleLineText = '';
      
      for (let charIndex = 0; charIndex < line.length; charIndex++) {
        if (currentLetterCount < visibleLetters) {
          visibleLineText += line[charIndex];
          currentLetterCount++;
        } else {
          break;
        }
      }
      
      result.push(visibleLineText);
      
      if (currentLetterCount >= visibleLetters) break;
    }
    
    return result;
  };

  const visibleLines = getVisibleText();

  if (showChat) {
    return <ChatScreen />;
  }

  return (
    <div className="min-h-screen bg-black flex items-center justify-center px-4 relative overflow-hidden">
      <div className={`text-center transition-all duration-800 ease-in-out transform ${
        isTransitioning 
          ? 'opacity-0 -translate-y-20 scale-95' 
          : 'opacity-100 translate-y-0 scale-100'
      }`}>
        {/* Logo with fade-in animation */}
        <div className={`mb-8 transition-all duration-1000 ease-out transform ${
          showLogo 
            ? 'opacity-100 translate-y-0 scale-100' 
            : 'opacity-0 translate-y-8 scale-95'
        }`}>
          <div className="w-64 h-28 rounded-lg flex mx-auto mb-4">
            <img src={logo} alt="Crackr Logo" className="w-full h-full object-contain" />
          </div>
        </div>

        {/* Animated tagline with letter-by-letter reveal */}
        <div className="text-lg md:text-xl text-gray-300 font-medium max-w-2xl mx-auto leading-relaxed mb-8">
          {visibleLines.map((line, lineIndex) => (
            <div key={lineIndex} className="mb-2">
              <span className="inline-block">
                {line}
                {/* Blinking cursor effect on the active line */}
                {lineIndex === visibleLines.length - 1 && visibleLetters < totalLetters && (
                  <span className="inline-block w-0.5 h-5 bg-white ml-1 animate-pulse"></span>
                )}
              </span>
            </div>
          ))}
        </div>

        {/* Loading indicator appears after text completion */}
        {visibleLetters >= totalLetters && !isTransitioning && (
          <div className="transition-all duration-700 ease-out transform opacity-100 translate-y-0 scale-100">
            <div className="flex items-center justify-center space-x-2">
              <div className="w-2 h-2 bg-white rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
              <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
            </div>
            <p className="text-gray-400 text-sm mt-4">Preparing your experience...</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default LandingPage;