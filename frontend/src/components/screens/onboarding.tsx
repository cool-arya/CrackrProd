import React, { useState, useRef, useEffect } from 'react';
import { BarChart3, Target, TrendingUp, ArrowUp, Clock, Calendar } from 'lucide-react';
import LogoComponent from '../Logo';
import AnimatedSpeedometer from '../AnimatedSpeedometer';
import { botMessages, SOCIAL_LINKS, UI_CONSTANTS, VALIDATION_PATTERNS, type ChatMessage, type SignupData, } from '@/constants/chat';
import { signupUser } from '@/api/api';

// Add navigation prop interface
interface ChatScreenProps {
    onSignupSuccess?: (userData: any, token: string) => void;
}



const ChatScreen: React.FC<ChatScreenProps> = ({ onSignupSuccess }) => {
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [inputText, setInputText] = useState('');
    const [currentBotMessageIndex, setCurrentBotMessageIndex] = useState(0);
    const [showCards, setShowCards] = useState(false);
    const [, setConversationStarted] = useState(false);
    const [waitingForUserInput, setWaitingForUserInput] = useState(false);
    const [waitingForExam, setWaitingForExam] = useState(false);
    const [waitingForSignup, setWaitingForSignup] = useState(false);
    const [waitingForConversational, setWaitingForConversational] = useState(false);
    const [inExamFlow, setInExamFlow] = useState(false);
    const [currentSignupField, setCurrentSignupField] = useState('');
    const [currentConversationalField, setCurrentConversationalField] = useState('');
    const [signupData, setSignupData] = useState<SignupData>({});
    const [userToken, setUserToken] = useState<string | null>(null);
    const [, setExamType] = useState('');
    
    // Refs
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const hasInitialized = useRef(false);
    
    // Utility functions
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };
    
    // Effects
    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    useEffect(() => {
        if (!hasInitialized.current) {
            hasInitialized.current = true;
            setConversationStarted(true);
            sendBotMessage(0);
        }
    }, []);

    // Persist login state
    useEffect(() => {
        console.log('🔍 ChatScreen: Checking for existing token...');
        // Check for existing token on component mount
        const storedToken = localStorage.getItem('crackr_token');
        const storedUserData = localStorage.getItem('crackr_user_data');
        
        console.log('🔍 ChatScreen: Stored token:', storedToken ? 'EXISTS' : 'NOT_FOUND');
        console.log('🔍 ChatScreen: Stored user data:', storedUserData ? 'EXISTS' : 'NOT_FOUND');
        console.log('🔍 ChatScreen: onSignupSuccess prop:', onSignupSuccess ? 'PROVIDED' : 'NOT_PROVIDED');
        
        if (storedToken && storedUserData && onSignupSuccess) {
            try {
                const userData = JSON.parse(storedUserData);
                console.log('✅ ChatScreen: Auto-login attempt with stored data:', userData);
                setUserToken(storedToken);
                (window as any).crackr_token = storedToken;
                // Auto redirect to dashboard if already logged in
                console.log(' ChatScreen: Calling onSignupSuccess for auto-login');
                onSignupSuccess(userData, storedToken);
            } catch (error) {
                console.error(' ChatScreen: Error parsing stored user data:', error);
                // Clear invalid data
                localStorage.removeItem('crackr_token');
                localStorage.removeItem('crackr_user_data');
            }
        }
    }, [onSignupSuccess]);

    // Bot message handling
    const sendBotMessage = (messageIndex: number) => {
        console.log('Sending bot message at index:', messageIndex);

        if (messageIndex >= botMessages.length) {
            console.log('Message index out of bounds');
            return;
        }

        const botMessage = botMessages[messageIndex];

        const newMessage: ChatMessage = {
            id: Date.now(),
            text: botMessage.text,
            sender: 'bot',
            timestamp: new Date(),
            showCards: botMessage.showCards,
            showFinalMessage: botMessage.showFinalMessage
        };

        setTimeout(() => {
            setMessages(prev => [...prev, newMessage]);

            if (botMessage.showCards) {
                setTimeout(() => setShowCards(true), UI_CONSTANTS.CARD_FADE_DELAY);
            }

            if (botMessage.isSignupInput) {
                setWaitingForSignup(true);
                if (botMessage.signupField) {
                    setCurrentSignupField(botMessage.signupField);
                }
                setCurrentBotMessageIndex(messageIndex);
            } else if (botMessage.isConversationalInput) {
                setWaitingForConversational(true);
                if (botMessage.conversationalField) {
                    setCurrentConversationalField(botMessage.conversationalField);
                }
                setCurrentBotMessageIndex(messageIndex);
            } else if (botMessage.isExamInput) {
                setWaitingForExam(true);
                setCurrentBotMessageIndex(messageIndex);
            } else if (botMessage.expectsResponse) {
                setWaitingForUserInput(true);
                setCurrentBotMessageIndex(messageIndex);
            } else if (botMessage.next !== undefined) {
                setTimeout(() => {
                    if (typeof botMessage.next === 'number') {
                        setCurrentBotMessageIndex(botMessage.next);
                        sendBotMessage(botMessage.next);
                    }
                }, UI_CONSTANTS.AUTO_NEXT_DELAY);
            }
        }, messageIndex === 0 ? UI_CONSTANTS.INITIAL_DELAY : UI_CONSTANTS.MESSAGE_DELAY);
    };

    // Validation functions
    const validateInput = (field: string, input: string): boolean => {
        const trimmedInput = input.trim();
        
        switch (field) {
            case 'email':
                return VALIDATION_PATTERNS.email.test(trimmedInput);
            case 'phone':
                return VALIDATION_PATTERNS.phone.test(trimmedInput.replace(/\D/g, '')) && 
                       trimmedInput.replace(/\D/g, '').length === 10;
            case 'desired_rank':
                const rankNumber = parseInt(trimmedInput);
                return !isNaN(rankNumber) && rankNumber >= 1;
            default:
                return trimmedInput.length > 0;
        }
    };

    const getValidationErrorMessage = (field: string): string => {
        switch (field) {
            case 'email':
                return "Please enter a valid email address (e.g., john@example.com)";
            case 'phone':
                return "Please enter a valid 10-digit phone number.";
            case 'desired_rank':
                return "Please enter a valid rank number (e.g., 1000)";
            default:
                return "Please enter a valid value.";
        }
    };

    // Conversational flow handling
    const handleConversationalFlow = async (userInput: string) => {
        const trimmedInput = userInput.trim();
        
        if (!trimmedInput) {
            setTimeout(() => {
                const errorMessage: ChatMessage = {
                    id: Date.now(),
                    text: "Please provide some details so I can help you better!",
                    sender: 'bot',
                    timestamp: new Date()
                };
                setMessages(prev => [...prev, errorMessage]);
            }, 1000);
            return;
        }

        // Parse the conversational response
        const parsedData = parseConversationalResponse(currentConversationalField, trimmedInput);
        
        // Update signup data with parsed information
        const updatedSignupData = {
            ...signupData,
            ...parsedData,
            [currentConversationalField]: trimmedInput // Keep original response too
        };
        setSignupData(updatedSignupData);

        // Check if this is the last conversational field
        const currentMessage = botMessages[currentBotMessageIndex];
        if (currentMessage.isLastConversationalField) {
            // Move to target year question (index 11)
            setWaitingForConversational(false);
            setTimeout(() => {
                sendBotMessage(11);
            }, 1000);
        } else {
            // Move to next conversational field
            setWaitingForConversational(false);
            setTimeout(() => {
                sendBotMessage(currentBotMessageIndex + 1);
            }, 1000);
        }
    };

    // Add parseConversationalResponse function (if not already defined)
    const parseConversationalResponse = (field: string, input: string): Partial<SignupData> => {
        const parsedData: Partial<SignupData> = {};
        const lowerInput = input.toLowerCase();
        
        if (field === 'target_details') {
            // Extract target college and rank from input
            if (lowerInput.includes('iit')) {
                parsedData.target_college = 'IIT';
            }
            // You can add more parsing logic here based on your requirements
        }
        
        return parsedData;
    };

    // Signup flow handling
    const handleSignupFlow = async (userInput: string) => {
        const trimmedInput = userInput.trim();
        
        if (!validateInput(currentSignupField, trimmedInput)) {
            setTimeout(() => {
                const errorMessage: ChatMessage = {
                    id: Date.now(),
                    text: getValidationErrorMessage(currentSignupField),
                    sender: 'bot',
                    timestamp: new Date()
                };
                setMessages(prev => [...prev, errorMessage]);
            }, 1000);
            return;
        }

        // Update signup data
        const updatedSignupData = {
            ...signupData,
            [currentSignupField]: currentSignupField === 'phone' ? trimmedInput.replace(/\D/g, '') : trimmedInput
        };
        setSignupData(updatedSignupData);

        // Check if this is the last field
        const currentMessage = botMessages[currentBotMessageIndex];
        if (currentMessage.isLastSignupField) {
            await completeSignup(updatedSignupData);
        } else {
            setWaitingForSignup(false);
            setTimeout(() => {
                sendBotMessage(currentBotMessageIndex + 1);
            }, 1000);
        }
    };

    const completeSignup = async (finalSignupData: SignupData) => {
        console.log('🚀 ChatScreen: Starting signup process...');
        console.log('📝 ChatScreen: Final signup data:', finalSignupData);
        console.log('🔗 ChatScreen: onSignupSuccess callback:', onSignupSuccess ? 'PROVIDED' : 'NOT_PROVIDED');
        
        setWaitingForSignup(false);
        
        // Show loading message
        setTimeout(() => {
            const loadingMessage: ChatMessage = {
                id: Date.now(),
                text: "Creating your account... ⏳",
                sender: 'bot',
                timestamp: new Date()
            };
            setMessages(prev => [...prev, loadingMessage]);
        }, 1000);

        try {
            const signupPayload = {
                ...finalSignupData,
                gender: 'Other',
                caste: 'General'
            };

            console.log('📤 ChatScreen: Sending signup request with payload:', signupPayload);
            const result = await signupUser(signupPayload);
            console.log('📥 ChatScreen: Signup response:', result);

            if (result.success && result.token) {
                console.log('✅ ChatScreen: Signup successful, token received:', result.token);
                
                setUserToken(result.token);
                (window as any).crackr_token = result.token;
                
                // Store login data in localStorage for persistence
                console.log('💾 ChatScreen: Storing token and user data in localStorage');
                localStorage.setItem('crackr_token', result.token);
                localStorage.setItem('crackr_user_data', JSON.stringify(finalSignupData));
                
                setTimeout(() => {
                    const successMessage: ChatMessage = {
                        id: Date.now(),
                        text: `🎉 Welcome to Crackr, ${finalSignupData.first_name}!\n\nYour account has been created successfully!\n\nRedirecting you to your dashboard...`,
                        sender: 'bot',
                        timestamp: new Date()
                    };
                    setMessages(prev => [...prev, successMessage]);
                    
                    // Redirect to dashboard after showing success message
                    setTimeout(() => {
                        if (onSignupSuccess) {
                            console.log('🚀 ChatScreen: Calling onSignupSuccess callback');
                            onSignupSuccess(finalSignupData, result.token);
                        } else {
                            console.error('❌ ChatScreen: onSignupSuccess callback not provided!');
                            console.log('🔄 ChatScreen: Attempting manual navigation fallback...');
                            // Fallback: try to navigate manually if callback not provided
                            window.location.href = '/dashboard';
                        }
                    }, 2000);
                    
                }, 2000);
            } else {
                console.error('❌ ChatScreen: Signup failed:', result);
                setTimeout(() => {
                    const errorMessage: ChatMessage = {
                        id: Date.now(),
                        text: `❌ ${result.message || 'Signup failed. Please try again.'}\n\nLet's start over. What's your first name?`,
                        sender: 'bot',
                        timestamp: new Date()
                    };
                    setMessages(prev => [...prev, errorMessage]);
                    setWaitingForSignup(true);
                    setCurrentSignupField('first_name');
                    setSignupData({});
                }, 2000);
            }
        } catch (error) {
            console.error('❌ ChatScreen: Signup error:', error);
            setTimeout(() => {
                const errorMessage: ChatMessage = {
                    id: Date.now(),
                    text: "❌ Something went wrong. Please check your internet connection and try again.\n\nWhat's your first name?",
                    sender: 'bot',
                    timestamp: new Date()
                };
                setMessages(prev => [...prev, errorMessage]);
                setWaitingForSignup(true);
                setCurrentSignupField('first_name');
                setSignupData({});
            }, 2000);
        }
    };

    // User response handling
    const handleUserResponse = (userInput: string) => {
        const userResponse = userInput.toLowerCase().trim();

        console.log('handleUserResponse called with:', userInput);
        console.log('waitingForExam:', waitingForExam);
        console.log('inExamFlow:', inExamFlow);
        console.log('waitingForUserInput:', waitingForUserInput);
        console.log('waitingForSignup:', waitingForSignup);
        console.log('waitingForConversational:', waitingForConversational);

        if (waitingForSignup) {
            handleSignupFlow(userInput);
            return;
        }

        if (waitingForConversational) {
            handleConversationalFlow(userInput);
            return;
        }

        if (waitingForExam) {
            setExamType(userInput.trim());
            setWaitingForExam(false);
            setInExamFlow(true);

            setTimeout(() => {
                const noWorriesMessage: ChatMessage = {
                    id: Date.now(),
                    text: "No worries!\nI can help you with that as well.\nDo you want to know how?",
                    sender: 'bot',
                    timestamp: new Date()
                };
                setMessages(prev => [...prev, noWorriesMessage]);
                setWaitingForUserInput(true);
            }, 1000);
            return;
        }

        if (inExamFlow && waitingForUserInput) {
            const isPositiveResponse = userResponse.includes('yes') || userResponse.includes('yeah') ||
                userResponse.includes('sure') || userResponse.includes('okay') ||
                userResponse.includes('ok') || userResponse.includes('definitely') ||
                userResponse.includes('absolutely');

            const isNegativeResponse = userResponse.includes('no') || userResponse.includes('nope') ||
                userResponse.includes('not really') || userResponse.includes('nah');

            if (isPositiveResponse) {
                setWaitingForUserInput(false);
                setInExamFlow(false);
                sendBotMessage(3);
                return;
            } else if (isNegativeResponse) {
                setWaitingForUserInput(false);
                setInExamFlow(false);
                setTimeout(() => {
                    const endMessage: ChatMessage = {
                        id: Date.now(),
                        text: "That's okay! Feel free to reach out when you're ready to start your preparation journey with Crackr.\nMeanwhile, feel free to join our channels if you would like.\n\n",
                        sender: 'bot',
                        timestamp: new Date(),
                        showFinalMessage: true
                    };
                    setMessages(prev => [...prev, endMessage]);
                }, 1000);
                return;
            } else {
                setTimeout(() => {
                    const clarificationMessage: ChatMessage = {
                        id: Date.now(),
                        text: "I didn't quite understand that. Could you please respond with 'yes' or 'no'?",
                        sender: 'bot',
                        timestamp: new Date()
                    };
                    setMessages(prev => [...prev, clarificationMessage]);
                }, 1000);
                return;
            }
        }

        const currentBotMessage = botMessages[currentBotMessageIndex];

        if (currentBotMessage && currentBotMessage.expectsResponse) {
            const isPositiveResponse = userResponse.includes('yes') || userResponse.includes('yeah') ||
                userResponse.includes('sure') || userResponse.includes('okay') ||
                userResponse.includes('ok') || userResponse.includes('definitely') ||
                userResponse.includes('absolutely');

            const isNegativeResponse = userResponse.includes('no') || userResponse.includes('nope') ||
                userResponse.includes('not really') || userResponse.includes('nah');

            if (isPositiveResponse && currentBotMessage.nextOnYes !== undefined) {
                if (currentBotMessage.nextOnYes === "end") {
                    setTimeout(() => {
                        const endMessage: ChatMessage = {
                            id: Date.now(),
                            text: `That's okay! Feel free to reach out when you're ready to start your preparation journey with Crackr.\nMeanwhile, feel free to join our channels if you would like.\n\n`,
                            sender: 'bot',
                            timestamp: new Date(),
                            showFinalMessage: true
                        };
                        setMessages(prev => [...prev, endMessage]);
                    }, 1000);
                    setWaitingForUserInput(false);
                    return;
                }

                if (typeof currentBotMessage.nextOnYes === 'number') {
                    const nextIndex = currentBotMessage.nextOnYes;
                    setCurrentBotMessageIndex(nextIndex);
                    setWaitingForUserInput(false);
                    sendBotMessage(nextIndex);
                }
            } else if (isNegativeResponse && currentBotMessage.nextOnNo !== undefined) {
                if (currentBotMessage.nextOnNo === "end") {
                    setWaitingForUserInput(false);
                    setTimeout(() => {
                        const endMessage: ChatMessage = {
                            id: Date.now(),
                            text: "That's okay! Feel free to reach out when you're ready to start your preparation journey with Crackr.\nMeanwhile, feel free to join our channels if you would like.\n\n",
                            sender: 'bot',
                            timestamp: new Date(),
                            showFinalMessage: true
                        };
                        setMessages(prev => [...prev, endMessage]);
                    }, 1000);
                    return;
                } else {
                    if (typeof currentBotMessage.nextOnNo === 'number') {
                        const nextIndex = currentBotMessage.nextOnNo;
                        setCurrentBotMessageIndex(nextIndex);
                        setWaitingForUserInput(false);
                        sendBotMessage(nextIndex);
                    }
                }
            } else {
                setTimeout(() => {
                    const clarificationMessage: ChatMessage = {
                        id: Date.now(),
                        text: "I didn't quite understand that. Could you please respond with 'yes' or 'no'?",
                        sender: 'bot',
                        timestamp: new Date()
                    };
                    setMessages(prev => [...prev, clarificationMessage]);
                }, 1000);
            }
        }
    };

    const handleSendMessage = () => {
        if (!inputText.trim()) return;

        const userMessage: ChatMessage = {
            id: Date.now(),
            text: inputText,
            sender: 'user',
            timestamp: new Date()
        };

        setMessages(prev => [...prev, userMessage]);

        if (waitingForUserInput || waitingForExam || waitingForSignup || waitingForConversational) {
            handleUserResponse(inputText);
        } else {
            setTimeout(() => {
                const aiMessage: ChatMessage = {
                    id: Date.now() + 1,
                    text: "Thanks for your message! I'm here to help with your preparation journey.",
                    sender: 'bot',
                    timestamp: new Date()
                };
                setMessages(prev => [...prev, aiMessage]);
            }, 1500);
        }

        setInputText('');
    };

    const getPlaceholder = (): string => {
        if (waitingForExam) {
            return "Enter exam name (e.g., NEET)...";
        } else if (waitingForSignup) {
            switch (currentSignupField) {
                case 'first_name': return "Enter your first name...";
                case 'last_name': return "Enter your last name...";
                case 'email': return "Enter your email...";
                case 'phone': return "Enter your phone number...";
                case 'target_jee_mains_year': return "Enter target year (e.g., 2026)...";
                default: return "Type your response...";
            }
        } else if (waitingForConversational) {
            switch (currentConversationalField) {
                case 'target_details': return "e.g., I am targeting IIT BOMBAY and my target is within 1000 AIR";
                case 'category_location': return "e.g., I am from SC category and I am from Pune";
                default: return "Share your details...";
            }
        } else if (waitingForUserInput) {
            return "Type 'yes' or 'no'...";
        } else {
            return "Ready to crack it? Type away...";
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    };

    const handleTextareaInput = (e: React.FormEvent<HTMLTextAreaElement>) => {
        const target = e.currentTarget;
        target.style.height = 'auto';
        target.style.height = `${Math.min(target.scrollHeight, 128)}px`;
    };

    const fadeInStyle = {
        animation: 'fadeIn 0.8s ease-out forwards'
    };

    return (
        <div className="flex h-screen overflow-hidden" style={{ backgroundColor: UI_CONSTANTS.BACKGROUND_COLOR }}>
            <style>
                {`
          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
          }
          
          .hide-scrollbar::-webkit-scrollbar {
            display: none;
          }
          
          .hide-scrollbar {
            -ms-overflow-style: none;
            scrollbar-width: none;
          }
        `}
            </style>

            <div className="fixed top-3 left-3 sm:top-4 sm:left-4 md:top-6 md:left-6 z-10">
                <LogoComponent />
            </div>

            <div className="flex-1 flex flex-col h-full">
                <div className="flex-1 overflow-y-auto hide-scrollbar px-3 sm:px-4 md:px-6 pb-24 sm:pb-28 md:pb-32">
                    <div className="h-16 sm:h-20 md:h-24"></div>

                    <div className="max-w-4xl mx-auto">
                        <div className="space-y-4 sm:space-y-6">
                            {messages.map((message) => (
                                <div key={message.id}>
                                    <div className={`flex items-start space-x-2 sm:space-x-3 ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                                        {message.sender === 'bot' && (
                                            <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-full flex items-center justify-center flex-shrink-0"></div>
                                        )}

                                        <div
                                            className={`px-3 sm:px-4 md:px-6 py-2 sm:py-3 rounded-2xl ${
                                                message.sender === 'user'
                                                    ? 'text-white ml-auto max-w-[85%] sm:max-w-[70%] md:max-w-md lg:max-w-lg'
                                                    : 'text-white max-w-[85%] sm:max-w-[75%] md:max-w-md lg:max-w-lg'
                                            }`}
                                            style={{
                                                ...(message.sender === 'user'
                                                    ? { backgroundColor: '#1E1E1E' } 
                                                    : { backgroundColor: '' }),
                                                whiteSpace: 'pre-line'
                                            }}
                                        >
                                            {message.text}
                                        </div>
                                    </div>

                                    {message.showFinalMessage && (
                                        <div className="mt-4 sm:mt-6 space-y-4" style={fadeInStyle}>
                                            <div className="text-center">
                                                <p className="text-white mb-4">
                                                    Here are the links to join our channels. See you there!
                                                </p>
                                                <p className="text-white">
                                                    <a 
                                                        href={SOCIAL_LINKS.WHATSAPP} 
                                                        target="_blank" 
                                                        rel="noopener noreferrer"
                                                        className="text-green-400 hover:text-green-300 underline transition-colors"
                                                    >
                                                        WhatsApp
                                                    </a>
                                                    {"  |  "}
                                                    <a 
                                                        href={SOCIAL_LINKS.TELEGRAM} 
                                                        target="_blank" 
                                                        rel="noopener noreferrer"
                                                        className="text-blue-400 hover:text-blue-300 underline transition-colors"
                                                    >
                                                        Telegram
                                                    </a>
                                                </p>
                                            </div>
                                        </div>
                                    )}

                                    {message.showCards && showCards && (
                                        <div className="mt-4 sm:mt-6 space-y-4 sm:space-y-6" style={fadeInStyle}>
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 md:gap-6">
                                                {/* All India Rank Card */}
                                                <div className="rounded-xl border border-gray-700 p-4 sm:p-5 md:p-6 hover:shadow-xl transition-shadow" style={{ backgroundColor: UI_CONSTANTS.BACKGROUND_COLOR }}>
                                                    <div className="flex items-center space-x-2 mb-3 sm:mb-4">
                                                        <BarChart3 className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                                                        <h3 className="font-semibold text-white text-sm sm:text-base">All India Rank</h3>
                                                    </div>
                                                    <div className="text-center space-y-3 sm:space-y-4">
                                                        <div>
                                                            <p className="text-gray-400 text-xs sm:text-sm mb-1">Your AIR</p>
                                                            <p className="text-xl sm:text-2xl md:text-3xl font-bold text-white">3671</p>
                                                        </div>
                                                        <div className="space-y-2">
                                                            <div className="flex justify-between text-xs sm:text-sm">
                                                                <span className="text-gray-400">Competitive AIR</span>
                                                                <span className="font-medium text-gray-300">3671 / 12,25,040</span>
                                                            </div>
                                                            <div className="w-full bg-gray-700 rounded-full h-2">
                                                                <div className="bg-blue-500 h-2 rounded-full w-5/5"></div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Test Analytics Card */}
                                                <div className="rounded-xl border border-gray-700 p-4 sm:p-5 md:p-6 hover:shadow-xl transition-shadow" style={{ backgroundColor: UI_CONSTANTS.BACKGROUND_COLOR }}>
                                                    <div className="flex items-center space-x-2 mb-3 sm:mb-4">
                                                        <Target className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                                                        <h3 className="font-semibold text-white text-sm sm:text-base">Test Analysis</h3>
                                                    </div>
                                                    <div className="space-y-3 sm:space-y-4">
                                                        <p className="text-gray-400 text-xs sm:text-sm text-center">Subject-wise Scores:</p>
                                                        <div className="grid grid-cols-3 gap-2 sm:gap-3">
                                            <div className="text-center">
                                                <div className="text-lg sm:text-xl font-bold text-green-400">85</div>
                                                <div className="text-xs text-gray-500">Physics</div>
                                            </div>
                                            <div className="text-center">
                                                <div className="text-lg sm:text-xl font-bold text-yellow-400">72</div>
                                                <div className="text-xs text-gray-500">Chemistry</div>
                                            </div>
                                            <div className="text-center">
                                                <div className="text-lg sm:text-xl font-bold text-red-400">68</div>
                                                <div className="text-xs text-gray-500">Math</div>
                                            </div>
                                        </div>
                                        <div className="pt-2">
                                            <div className="flex justify-between text-xs sm:text-sm">
                                                <span className="text-gray-400">Overall Score</span>
                                                <span className="font-medium text-white">225/360</span>
                                            </div>
                                            <div className="w-full bg-gray-700 rounded-full h-2 mt-1">
                                                <div className="bg-green-500 h-2 rounded-full" style={{ width: '62.5%' }}></div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Performance Trend Card */}
                                <div className="rounded-xl border border-gray-700 p-4 sm:p-5 md:p-6 hover:shadow-xl transition-shadow" style={{ backgroundColor: UI_CONSTANTS.BACKGROUND_COLOR }}>
                                    <div className="flex items-center space-x-2 mb-3 sm:mb-4">
                                        <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-green-400" />
                                        <h3 className="font-semibold text-white text-sm sm:text-base">Performance Trend</h3>
                                    </div>
                                    <div className="space-y-3 sm:space-y-4">
                                        <div className="flex items-center justify-between">
                                            <span className="text-gray-400 text-xs sm:text-sm">Last 30 days</span>
                                            <div className="flex items-center space-x-1">
                                                <ArrowUp className="w-3 h-3 text-green-400" />
                                                <span className="text-green-400 text-xs sm:text-sm font-medium">+15%</span>
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <AnimatedSpeedometer value="75" maxValue="100" label="Accuracy" />
                                        </div>
                                        <div className="grid grid-cols-2 gap-3 text-center text-xs sm:text-sm">
                                            <div>
                                                <div className="text-white font-semibold">142</div>
                                                <div className="text-gray-400">Tests Taken</div>
                                            </div>
                                            <div>
                                                <div className="text-white font-semibold">89%</div>
                                                <div className="text-gray-400">Attendance</div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Study Schedule Card */}
                                <div className="rounded-xl border border-gray-700 p-4 sm:p-5 md:p-6 hover:shadow-xl transition-shadow" style={{ backgroundColor: UI_CONSTANTS.BACKGROUND_COLOR }}>
                                    <div className="flex items-center space-x-2 mb-3 sm:mb-4">
                                        <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-blue-400" />
                                        <h3 className="font-semibold text-white text-sm sm:text-base">Today's Schedule</h3>
                                    </div>
                                    <div className="space-y-3">
                                        <div className="flex items-center justify-between py-2 border-b border-gray-700">
                                            <div>
                                                <div className="text-white text-xs sm:text-sm font-medium">Physics - Mechanics</div>
                                                <div className="text-gray-400 text-xs">9:00 AM - 11:00 AM</div>
                                            </div>
                                            <div className="w-2 h-2 rounded-full bg-green-400"></div>
                                        </div>
                                        <div className="flex items-center justify-between py-2 border-b border-gray-700">
                                            <div>
                                                <div className="text-white text-xs sm:text-sm font-medium">Mock Test</div>
                                                <div className="text-gray-400 text-xs">2:00 PM - 5:00 PM</div>
                                            </div>
                                            <div className="w-2 h-2 rounded-full bg-yellow-400"></div>
                                        </div>
                                        <div className="flex items-center justify-between py-2">
                                            <div>
                                                <div className="text-white text-xs sm:text-sm font-medium">Revision</div>
                                                <div className="text-gray-400 text-xs">7:00 PM - 9:00 PM</div>
                                            </div>
                                            <div className="w-2 h-2 rounded-full bg-blue-400"></div>
                                        </div>
                                    </div>
                                </div>

                                {/* Target Progress Card */}
                                <div className="rounded-xl border border-gray-700 p-4 sm:p-5 md:p-6 hover:shadow-xl transition-shadow" style={{ backgroundColor: UI_CONSTANTS.BACKGROUND_COLOR }}>
                                    <div className="flex items-center space-x-2 mb-3 sm:mb-4">
                                        <Calendar className="w-4 h-4 sm:w-5 sm:h-5 text-purple-400" />
                                        <h3 className="font-semibold text-white text-sm sm:text-base">Target Progress</h3>
                                    </div>
                                    <div className="space-y-3 sm:space-y-4">
                                        <div className="text-center">
                                            <div className="text-gray-400 text-xs sm:text-sm mb-1">Days Remaining</div>
                                            <div className="text-xl sm:text-2xl font-bold text-purple-400">287</div>
                                        </div>
                                        <div className="space-y-2">
                                            <div className="flex justify-between text-xs sm:text-sm">
                                                <span className="text-gray-400">Syllabus Coverage</span>
                                                <span className="text-white">68%</span>
                                            </div>
                                            <div className="w-full bg-gray-700 rounded-full h-2">
                                                <div className="bg-purple-500 h-2 rounded-full" style={{ width: '68%' }}></div>
                                            </div>
                                        </div>
                                        <div className="text-center">
                                            <div className="text-gray-400 text-xs sm:text-sm">Target Rank</div>
                                            <div className="text-lg sm:text-xl font-bold text-white">1000</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            ))}
            <div ref={messagesEndRef} />
        </div>
    </div>

    {/* Input Section */}
    <div className="fixed bottom-0 left-0 right-0 p-3 sm:p-4 md:p-6 border-t border-gray-700" style={{ backgroundColor: UI_CONSTANTS.BACKGROUND_COLOR }}>
        <div className="max-w-4xl mx-auto">
            <div className="flex items-end space-x-2 sm:space-x-3">
                <div className="flex-1 relative">
                    <textarea
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        onKeyPress={handleKeyPress}
                        onInput={handleTextareaInput}
                        placeholder={getPlaceholder()}
                        className="w-full px-4 py-3 sm:py-4 bg-gray-800 border border-gray-600 rounded-xl text-white placeholder-gray-400 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-sm sm:text-base"
                        style={{ minHeight: '48px', maxHeight: '128px' }}
                        rows={1}
                        disabled={userToken !== null} // Disable if user is logged in
                    />
                    {userToken && (
                        <div className="absolute inset-0 flex items-center justify-center bg-gray-800 bg-opacity-90 rounded-xl">
                            <span className="text-gray-400 text-sm">Redirecting to dashboard...</span>
                        </div>
                    )}
                </div>
                <button
                    onClick={handleSendMessage}
                    disabled={!inputText.trim() || userToken !== null}
                    className="px-4 sm:px-6 py-3 sm:py-4 bg-blue-600 text-white rounded-xl hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base font-medium"
                >
                    Send
                </button>
            </div>
        </div>
    </div>
    </div>
    </div>
</div>
);
};
export default ChatScreen;