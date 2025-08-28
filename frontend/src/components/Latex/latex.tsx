import React, { useState, useRef, useEffect } from 'react';

// Declare MathJax on window
declare global {
  interface Window {
    MathJax: any;
  }
}

interface LaTeXRendererProps {
  content: string;
}

const LaTeXRenderer: React.FC<LaTeXRendererProps> = ({ content }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [mathJaxLoaded, setMathJaxLoaded] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const contentRef = useRef<string>('');

  // Initialize MathJax only once
  useEffect(() => {
    const initMathJax = async () => {
      if (typeof window === 'undefined') return;

      // Check if MathJax is already loaded
      if (window.MathJax && window.MathJax.startup && window.MathJax.startup.document) {
        setMathJaxLoaded(true);
        return;
      }

      try {
        // Configure MathJax before loading
        window.MathJax = {
          tex: {
            inlineMath: [['$', '$'], ['\\(', '\\)']],
            displayMath: [['$$', '$$'], ['\\[', '\\]']],
            processEscapes: true,
            processEnvironments: true,
            packages: {'[+]': ['ams', 'newcommand', 'configmacros']}
          },
          options: {
            skipHtmlTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code'],
            ignoreHtmlClass: 'tex2jax_ignore',
            processHtmlClass: 'tex2jax_process'
          },
          chtml: {
            scale: 1,
            minScale: 0.5,
            matchFontHeight: false,
            fontURL: 'https://cdn.jsdelivr.net/npm/mathjax@3/es5/output/chtml/fonts/woff-v2'
          },
          startup: {
            ready: () => {
              console.log('MathJax is loaded and ready');
              window.MathJax.startup.defaultReady();
              // Small delay to ensure everything is properly initialized
              setTimeout(() => {
                setMathJaxLoaded(true);
              }, 100);
            }
          }
        };

        // Load MathJax
        const mathjaxScript = document.createElement('script');
        mathjaxScript.id = 'MathJax-script';
        mathjaxScript.async = true;
        mathjaxScript.src = 'https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-chtml.js';
        
        mathjaxScript.onerror = () => {
          console.error('Failed to load MathJax');
          // Fallback - just show content without math rendering
          setMathJaxLoaded(false);
        };

        document.head.appendChild(mathjaxScript);

      } catch (error) {
        console.error('Failed to initialize MathJax:', error);
        setMathJaxLoaded(false);
      }
    };

    initMathJax();
  }, []);

  // Render LaTeX when content changes and MathJax is ready
  useEffect(() => {
    const renderMath = async () => {
      if (!mathJaxLoaded || !containerRef.current || isProcessing) return;
      if (contentRef.current === content) return; // Skip if content hasn't changed

      setIsProcessing(true);
      contentRef.current = content;

      try {
        const processedContent = processContent(content);
        
        // Set the content first
        if (containerRef.current) {
          containerRef.current.innerHTML = processedContent;
        }

        // Wait a bit for DOM to update
        await new Promise(resolve => setTimeout(resolve, 10));

        // Clear any existing MathJax output
        if (window.MathJax?.typesetClear) {
          window.MathJax.typesetClear([containerRef.current]);
        }

        // Typeset the new content
        if (window.MathJax?.typesetPromise) {
          await window.MathJax.typesetPromise([containerRef.current]);
        } else if (window.MathJax?.Hub?.Queue) {
          // Fallback for MathJax v2
          window.MathJax.Hub.Queue(['Typeset', window.MathJax.Hub, containerRef.current]);
        }

      } catch (error) {
        console.error('Error rendering LaTeX:', error);
        
        // Fallback: set content without math processing
        if (containerRef.current) {
          containerRef.current.innerHTML = processContent(content).replace(/\$\$?(.*?)\$?\$/g, '[$1]');
        }
      } finally {
        setIsProcessing(false);
      }
    };

    const timeoutId = setTimeout(renderMath, 100); // Increased delay for better stability
    return () => clearTimeout(timeoutId);
  }, [content, mathJaxLoaded]);

  // Process content to handle LaTeX and markdown formatting
  const processContent = (text: string) => {
    if (!text) return '';
    
    return text
      // Handle LaTeX integral notation properly
      .replace(/\\int_([^\\]+)\\([^\\]+)/g, '$$\\int_{$1}^{$2}$$')
      .replace(/\\int_([^\\]+)/g, '$$\\int_{$1}$$')
      .replace(/\\int\\([^\\]+)/g, '$$\\int^{$1}$$')
      .replace(/\\int/g, '$$\\int$$')
      
      // Handle fractions
      .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '$$\\frac{$1}{$2}$$')
      
      // Handle common functions
      .replace(/\\sin/g, '$$\\sin$$')
      .replace(/\\cos/g, '$$\\cos$$')
      .replace(/\\tan/g, '$$\\tan$$')
      .replace(/\\ln/g, '$$\\ln$$')
      .replace(/\\log/g, '$$\\log$$')
      
      // Handle Greek letters
      .replace(/\\pi/g, '$$\\pi$$')
      .replace(/\\infty/g, '$$\\infty$$')
      
      // Handle power notation
      .replace(/\^([a-zA-Z0-9]+)/g, '^{$1}')
      
      // Convert LaTeX delimiters
      .replace(/\\\[/g, '$$')
      .replace(/\\\]/g, '$$')
      .replace(/\\\(/g, '$')
      .replace(/\\\)/g, '$')
      
      // Handle markdown-style formatting
      .replace(/### (.*?)$/gm, '<h3>$1</h3>')
      .replace(/## (.*?)$/gm, '<h2>$1</h2>')
      .replace(/# (.*?)$/gm, '<h1>$1</h1>')
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      
      // Handle numbered lists
      .replace(/^\d+\.\s+(.*)$/gm, '<p>$&</p>')
      
      // Handle boxed equations
      .replace(/\\boxed\{([^}]+)\}/g, '<span class="boxed">$1</span>')
      
      // Convert double newlines to paragraph breaks
      .replace(/\n\n/g, '</p><p>')
      
      // Convert single newlines to line breaks
      .replace(/\n/g, '<br>')
      
      // Handle horizontal rules
      .replace(/---/g, '<hr>')
      
      // Wrap in paragraph tags if not already wrapped
      .replace(/^(?!<[ph])/gm, '<p>')
      .replace(/(?<!>)$/gm, '</p>');
  };

  // Show loading state while MathJax initializes
  if (!mathJaxLoaded) {
    return (
      <div className="latex-content leading-relaxed">
        <div 
          className="text-gray-300"
          dangerouslySetInnerHTML={{ 
            __html: processContent(content)
              .replace(/\$\$([^$]+)\$\$/g, '<span style="background: rgba(59, 130, 246, 0.1); padding: 2px 4px; border-radius: 3px;">[$1]</span>')
              .replace(/\$([^$]+)\$/g, '<span style="background: rgba(59, 130, 246, 0.1); padding: 1px 2px; border-radius: 2px;">$1</span>')
          }} 
        />
      </div>
    );
  }

  return (
    <div 
      ref={containerRef}
      className="latex-content leading-relaxed tex2jax_process"
      style={{ 
        minHeight: '20px',
        color: 'inherit'
      }}
    >
      {/* This will be replaced by processed content */}
    </div>
  );
};

export default LaTeXRenderer;