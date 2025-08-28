import React, { useState, useRef, useEffect } from 'react';
import { Mic, ArrowUp, Clock } from 'lucide-react';
import { type Message, type UserData } from '@/constants/Chat';
import TestDemo from '../Test/DailyTest';
import type { ChatPost, MessageStatus } from '@/types/all';
import LaTeXRenderer from '../Latex/latex';

// Extended Message type to include API status
interface ExtendedMessage extends Message {
  status?: 'processing';
}

interface DashboardContentProps {
  userData: UserData;
  selectedMenu: string;
  sidebarCollapsed: boolean;
}

export interface Message {
  id: number | string;   // allow both Date.now() and backend ids
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
}

interface ExtendedMessage {
  id: number | string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
  status?: 'processing';
}

const DashboardContent: React.FC<DashboardContentProps> = ({ userData, selectedMenu, sidebarCollapsed }) => {
  const [inputText, setInputText] = useState('');
  const [chatStarted, setChatStarted] = useState(false);
  const [messages, setMessages] = useState<ExtendedMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showDailyTest, setShowDailyTest] = useState(false);
  const [showFullTest, setShowFullTest] = useState(false);
  const [testMode, setTestMode] = useState<'daily' | 'full-length' | null>(null);
  const [pendingMessages, setPendingMessages] = useState<Map<string, MessageStatus>>(new Map());
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // API Configuration
  const API_BASE_URL = 'http://localhost:8000/api'; // Adjust this to your FastAPI server URL

  // Poll for message status when needed
  const pollMessageStatus = async (messageId: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/message/${messageId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const status: MessageStatus = await response.json();
      setPendingMessages(prev => new Map(prev).set(messageId, status));

      if (status.status === 'completed') {
        // Update the message with the result
        setMessages(prev => prev.map(msg => {
          if (msg.id.toString() === messageId && msg.sender === 'bot') {
            const resultText = status.result?.text || 
                              status.result?.rendered || 
                              'Analysis completed successfully';
            
            // Handle analytics results specially
            if (status.kind === 'function_call' && status.result?.recommendations) {
              const analyticsText = `${status.result.summary || 'Performance Analysis'}\n\nRecommendations:\n${status.result.recommendations.map((rec, i) => `${i + 1}. ${rec}`).join('\n')}`;
              return { ...msg, text: analyticsText, status: undefined };
            }
            
            return { ...msg, text: resultText, status: undefined };
          }
          return msg;
        }));
        
        // Remove from pending
        setPendingMessages(prev => {
          const newMap = new Map(prev);
          newMap.delete(messageId);
          return newMap;
        });
      } else if (status.status === 'failed') {
        // Update message with error
        setMessages(prev => prev.map(msg => {
          if (msg.id.toString() === messageId && msg.sender === 'bot') {
            return { ...msg, text: `Sorry, there was an error processing your request: ${status.error}`, status: undefined };
          }
          return msg;
        }));
        
        // Remove from pending
        setPendingMessages(prev => {
          const newMap = new Map(prev);
          newMap.delete(messageId);
          return newMap;
        });
      } else {
        // Continue polling if still processing
        setTimeout(() => pollMessageStatus(messageId), 2000);
      }
    } catch (error) {
      console.error('Error polling message status:', error);
      // Update message with error
      setMessages(prev => prev.map(msg => {
        if (msg.id.toString() === messageId && msg.sender === 'bot') {
          return { ...msg, text: 'Sorry, there was an error processing your request.', status: undefined };
        }
        return msg;
      }));
      
      // Remove from pending
      setPendingMessages(prev => {
        const newMap = new Map(prev);
        newMap.delete(messageId);
        return newMap;
      });
    }
  };

  // Send message to API
  const sendMessageToAPI = async (query: string) => {
    try {
      const payload: ChatPost = {
        query,
        context: {
          user_id: userData.email || userData.name,
          user_name: userData.name,
          target_air: userData.target_air,
          target_college: userData.target_college,
        },
        user_id: userData.email || userData.name,
        stream: false,
      };

      const response = await fetch(`${API_BASE_URL}/message`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const status: MessageStatus = await response.json();

      if (response.status === 202) {
        // Analytics query - start polling
        const botMessage: ExtendedMessage = {
          id: parseInt(status.id),
          text: 'Analyzing your performance data... This may take a moment.',
          sender: 'bot',
          timestamp: new Date(),
          status: 'processing',
        };
        setMessages(prev => [...prev, botMessage]);
        
        // Add to pending and start polling
        setPendingMessages(prev => new Map(prev).set(status.id, status));
        setTimeout(() => pollMessageStatus(status.id), 1000);
        
      } else if (response.status === 200) {
        // Immediate response
        const botMessage: ExtendedMessage = {
          id: parseInt(status.id),
          text: status.result?.text || status.result?.rendered || 'Response received',
          sender: 'bot',
          timestamp: new Date(),
        };
        setMessages(prev => [...prev, botMessage]);
      } else {
        throw new Error(`Unexpected response status: ${response.status}`);
      }

    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage: ExtendedMessage = {
        id: Date.now(),
        text: 'Sorry, I encountered an error processing your request. Please try again.',
        sender: 'bot',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Get menu-specific welcome message and quick actions
  const getMenuContent = () => {
    switch (selectedMenu) {
      case 'home':
        return {
          title: `Hello ${userData.name}!`,
          subtitle: 'Ready to continue your JEE preparation journey?',
          quickActions: [
            'Take a full length test',
            'Review my weak topics', 
            'Take a daily test',
            'Show me my analytics'
          ]
        };
      case 'my-stats':
        return {
          title: 'My Stats',
          subtitle: 'Track your progress and performance analytics',
          quickActions: [
            'Show my overall performance',
            'Compare with peers',
            'Show subject-wise analysis',
            'Display improvement trends'
          ]
        };
      case 'action-plan':
        return {
          title: 'Action Plan',
          subtitle: 'Get personalized study recommendations',
          quickActions: [
            'Create study plan for this week',
            'Show weak topics to focus on',
            'Suggest practice problems',
            'Plan revision schedule'
          ]
        };
      case 'jee-simulator':
        return {
          title: 'JEE Simulator',
          subtitle: 'Practice with realistic JEE exam conditions',
          quickActions: [
            'Start JEE Main simulation',
            'Practice previous year papers',
            'Take subject-wise tests',
            'Time-based practice sessions'
          ]
        };
      case 'daily-tests':
        return {
          title: 'Daily Tests',
          subtitle: 'Quick daily practice to stay sharp',
          quickActions: [
            'Take today\'s daily test',
            'Review yesterday\'s performance',
            'Show daily test history',
            'Set daily test reminders'
          ]
        };
      case 'full-length-tests':
        return {
          title: 'Full Length Tests',
          subtitle: 'Complete mock tests for comprehensive preparation',
          quickActions: [
            'Start new full length test',
            'Resume incomplete test',
            'Review past test results',
            'Compare test performances'
          ]
        };
      case 'tracker':
        return {
          title: 'Study Tracker',
          subtitle: 'Monitor your study habits and progress',
          quickActions: [
            'Log today\'s study session',
            'Show this week\'s progress',
            'Set study goals',
            'View study statistics'
          ]
        };
      case 'quick-cards':
        return {
          title: 'Quick Cards',
          subtitle: 'Flashcards for quick revision',
          quickActions: [
            'Create new flashcards',
            'Practice existing cards',
            'Review difficult concepts',
            'Organize cards by topic'
          ]
        };
      case 'smart-notes':
        return {
          title: 'Smart Notes',
          subtitle: 'AI-powered note-taking and organization',
          quickActions: [
            'Create new smart note',
            'Search through my notes',
            'Summarize chapter notes',
            'Generate concept maps'
          ]
        };
      case 'history':
        return {
          title: 'History',
          subtitle: 'Review your learning journey',
          quickActions: [
            'Show recent activities',
            'Review past conversations',
            'Display learning milestones',
            'Export study history'
          ]
        };
      case 'profile':
        return {
          title: 'Profile Settings',
          subtitle: 'Manage your account and preferences',
          quickActions: [
            'Update study preferences',
            'Change target college',
            'Set notification settings',
            'View account details'
          ]
        };
      default:
        return {
          title: `Hello ${userData.name}!`,
          subtitle: 'How can I help you today?',
          quickActions: [
            'Take a full length test',
            'Review my weak topics', 
            'Take a daily test',
            'Show me my analytics'
          ]
        };
    }
  };

  const handleQuickAction = (action: string) => {
    if (action.toLowerCase().includes('full length test') || action.toLowerCase().includes('take a test')) {
      setInputText(action);
      setTimeout(() => handleSend(), 100);
      return;
    }
    
    if (action.toLowerCase().includes('daily test')) {
      setInputText(action);
      setTimeout(() => handleSend(), 100);
      return;
    }

    // For all other actions, including analytics, send through API
    setInputText(action);
    setTimeout(() => handleSend(), 100);
  };

  const handleSend = async () => {
    if (!inputText.trim() || isLoading) return;

    const userMessage: ExtendedMessage = {
      id: Date.now(),
      text: inputText,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setChatStarted(true);
    
    const messageText = inputText.toLowerCase();
    const originalInput = inputText;
    setInputText('');
    setIsLoading(true);

    try {
      // Check for test-related queries first (keep original logic)
      if (messageText.includes('full length test') || messageText.includes('take a test')) {
        const aiMessage: ExtendedMessage = {
          id: Date.now() + 1,
          text: "Great! I'll start a full-length JEE test for you. This will be a 3-hour test with 90 questions covering Physics, Chemistry, and Mathematics. Ready to begin?",
          sender: 'bot',
          timestamp: new Date()
        };
        setMessages(prev => [...prev, aiMessage]);
        setIsLoading(false);
        
        setTimeout(() => {
          setShowFullTest(true);
          setTestMode('full-length');
        }, 1000);
        return;
      }

      if (messageText.includes('daily test')) {
        const aiMessage: ExtendedMessage = {
          id: Date.now() + 1,
          text: "Perfect! Let's start your daily practice test. This will be a 1-hour test with 10 questions. Let's see how well you perform today!",
          sender: 'bot',
          timestamp: new Date()
        };
        setMessages(prev => [...prev, aiMessage]);
        setIsLoading(false);
        
        setTimeout(() => {
          setShowDailyTest(true);
          setTestMode('daily');
        }, 1000);
        return;
      }

      // For all other queries, send to API
      await sendMessageToAPI(originalInput);
      
    } finally {
      setIsLoading(false);
    }
  };

  // Render status indicator for processing messages
  const renderStatusIndicator = (message: ExtendedMessage) => {
    if (message.sender !== 'bot' || !message.status) return null;

    if (message.status === 'processing') {
      return (
        <div className="flex items-center space-x-2 mt-2 text-yellow-400">
          <Clock className="w-3 h-3 animate-spin" />
          <span className="text-xs">Processing...</span>
        </div>
      );
    }

    return null;
  };

  const handleCloseTest = () => {
    setShowDailyTest(false);
    setShowFullTest(false);
    setTestMode(null);
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleTextareaInput = (e: React.FormEvent<HTMLTextAreaElement>) => {
    const target = e.target as HTMLTextAreaElement;
    target.style.height = 'auto';
    target.style.height = `${Math.min(target.scrollHeight, 128)}px`;
  };

  const isTestActive = showDailyTest || showFullTest;
  const menuContent = getMenuContent();

  return (
    <div className="flex-1 flex flex-col h-full">
      {/* Main Content Area */}
      <div className="flex-1 flex overflow-hidden h-full">
        {/* Chat Area - Takes full width when no test, half when test is active */}
        <div className={`flex flex-col h-full transition-all duration-500 ease-in-out ${
          isTestActive ? 'w-1/4' : 'w-full'
        }`}>
          {/* Chat Messages Area */}
          <div className="flex-1 overflow-y-auto p-6 lg:p-8 pb-4">
            <div className={`mx-auto transition-all duration-300 ${
              sidebarCollapsed ? 'max-w-5xl' : 'max-w-4xl'
            }`}>
              {!chatStarted ? (
                // Welcome Screen - Menu-specific greeting
                <div className="mb-8">
                  <h1 className="text-2xl lg:text-3xl font-bold text-white mb-2">
                    {menuContent.title}
                  </h1>
                  <p className="text-gray-400">{menuContent.subtitle}</p>
                </div>
              ) : (
                // Chat Messages
                <div className="space-y-4">
                  <div className="mb-6">
                  </div>

                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[75%] px-4 py-3 rounded-2xl text-white ${
                          message.sender === 'user'
                            ? 'bg-[#1E1E1E] rounded-br-sm'
                            : ' rounded-bl-sm'
                        }`}
                      >
                        {message.sender === 'bot' ? (
                          <LaTeXRenderer content={message.text} />
                        ) : (
                          <div className="whitespace-pre-wrap">{message.text}</div>
                        )}
                        {renderStatusIndicator(message)}
                      </div>
                    </div>
                  ))}

                  {isLoading && (
                    <div className="flex justify-start">
                      <div className="bg-gray-800 text-white px-4 py-3 rounded-2xl rounded-bl-sm">
                        <div className="flex items-center space-x-2">
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                        </div>
                      </div>
                    </div>
                  )}

                  <div ref={messagesEndRef} />
                </div>
              )}
            </div>
          </div>

          {/* Chat Input Area */}
          <div className="border-t bg-black p-4 lg:p-6 mt-6">
            <div className={`mx-auto transition-all duration-300 ${
              sidebarCollapsed ? 'max-w-5xl' : 'max-w-4xl'
            }`}>
              <div className="flex items-end space-x-3">
                <div className="flex-1 relative">
                  <div className="flex items-center rounded-2xl border border-gray-600 px-4 py-3" style={{ backgroundColor: '#0F0F0F' }}>
                    <button className="text-gray-400 mr-3 hover:text-white transition-colors">
                      <div className="w-6 h-6 rounded-full bg-gray-600 flex items-center justify-center mr-3">
                        <span className="text-xs">+</span>
                      </div>
                    </button>
                    <textarea
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                      onKeyPress={handleKeyPress}
                      onInput={handleTextareaInput}
                      placeholder={chatStarted ? "Type your message..." : "Hey, what's on your mind today"}
                      disabled={isLoading}
                      className="flex-1 bg-transparent text-white placeholder-gray-400 outline-none resize-none max-h-32 min-h-[24px]"
                      rows={1}
                    />
                    <button className="text-gray-400 ml-3 hover:text-white transition-colors">
                      <Mic className="w-5 h-5" />
                    </button>
                    <button 
                      onClick={handleSend}
                      disabled={!inputText.trim() || isLoading}
                      className="text-gray-400 hover:text-white ml-2 p-1 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isLoading ? (
                        <div className="w-5 h-5 animate-spin rounded-full border-2 border-gray-400 border-t-transparent"></div>
                      ) : (
                        <ArrowUp className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Action Buttons - Now below chat input, show menu-specific actions when chat hasn't started */}
          {!chatStarted && (
            <div className="bg-black p-4 lg:p-6 ">
              <div className={`mx-auto transition-all duration-300 ${
                sidebarCollapsed ? 'max-w-5xl' : 'max-w-4xl'
              }`}>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {menuContent.quickActions.map((text, index) => (
                    <button
                      key={index}
                      onClick={() => handleQuickAction(text)}
                      className="hover:bg-gray-700 text-gray-300 hover:text-white px-4 py-3 rounded-lg transition-colors text-sm text-left"
                      style={{ backgroundColor: '#0F0F0F' }}
                    >
                      {text}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Test Area - Only visible when test is active, slides in from right */}
        <div className={`h-full transition-all duration-500 ease-in-out overflow-hidden ${
          isTestActive ? 'w-1/2 opacity-100' : 'w-0 opacity-0'
        }`}>
          {isTestActive && (
            <TestDemo 
              isOpen={true}
              onClose={handleCloseTest}
              testType={testMode || 'daily'}
              splitView={true}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardContent;