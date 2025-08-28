// import React, { useState, useRef, useEffect } from 'react';
// import { Send, Mic, Paperclip } from 'lucide-react';

// interface ChatInputProps {
//   onSendMessage: (message: string) => void;
//   isLoading: boolean;
//   placeholder?: string;
//   sidebarCollapsed: boolean;
//   isCompact?: boolean; // New prop for compact mode
// }

// const ChatInput: React.FC<ChatInputProps> = ({ 
//   onSendMessage, 
//   isLoading, 
//   placeholder = "Type your message...",
//   sidebarCollapsed,
//   isCompact = false 
// }) => {
//   const [message, setMessage] = useState('');
//   const textareaRef = useRef<HTMLTextAreaElement>(null);

//   const handleSubmit = (e: React.FormEvent) => {
//     e.preventDefault();
//     if (message.trim() && !isLoading) {
//       onSendMessage(message);
//       setMessage('');
//       resetTextareaHeight();
//     }
//   };

//   const handleKeyDown = (e: React.KeyboardEvent) => {
//     if (e.key === 'Enter' && !e.shiftKey) {
//       e.preventDefault();
//       handleSubmit(e);
//     }
//   };

//   const resetTextareaHeight = () => {
//     if (textareaRef.current) {
//       textareaRef.current.style.height = 'auto';
//     }
//   };

//   const adjustTextareaHeight = () => {
//     if (textareaRef.current) {
//       textareaRef.current.style.height = 'auto';
//       const scrollHeight = textareaRef.current.scrollHeight;
//       const maxHeight = isCompact ? 80 : 120; // Reduced max height in compact mode
//       textareaRef.current.style.height = `${Math.min(scrollHeight, maxHeight)}px`;
//     }
//   };

//   useEffect(() => {
//     adjustTextareaHeight();
//   }, [message, isCompact]);

//   return (
//     <div className={`transition-all duration-300 ${
//       isCompact ? 'p-2' : 'p-4'
//     }`}>
//       <div className={`mx-auto transition-all duration-300 ${
//         sidebarCollapsed ? 'max-w-5xl' : 'max-w-4xl'
//       }`}>
//         <form onSubmit={handleSubmit} className="relative">
//           <div className={`flex items-end bg-[#1A1A1A] border border-gray-600 rounded-xl transition-all duration-300 ${
//             isCompact ? 'min-h-[40px]' : 'min-h-[52px]'
//           }`}>
//             {/* Attachment button - hidden in compact mode to save space */}
//             {!isCompact && (
//               <button
//                 type="button"
//                 className="p-3 text-gray-400 hover:text-gray-200 transition-colors"
//                 disabled={isLoading}
//               >
//                 <Paperclip className="w-5 h-5" />
//               </button>
//             )}

//             {/* Text Input */}
//             <textarea
//               ref={textareaRef}
//               value={message}
//               onChange={(e) => setMessage(e.target.value)}
//               onKeyDown={handleKeyDown}
//               placeholder={placeholder}
//               disabled={isLoading}
//               className={`flex-1 bg-transparent border-none outline-none resize-none placeholder-gray-400 text-white scrollbar-hide ${
//                 isCompact 
//                   ? 'px-3 py-2 text-sm min-h-[36px] leading-5' 
//                   : 'px-4 py-3 text-base min-h-[48px] leading-6'
//               }`}
//               style={{ 
//                 scrollbarWidth: 'none',
//                 msOverflowStyle: 'none'
//               }}
//               rows={1}
//             />

//             {/* Voice button - hidden in compact mode to save space */}
//             {!isCompact && (
//               <button
//                 type="button"
//                 className="p-3 text-gray-400 hover:text-gray-200 transition-colors"
//                 disabled={isLoading}
//               >
//                 <Mic className="w-5 h-5" />
//               </button>
//             )}

//             {/* Send Button */}
//             <button
//               type="submit"
//               disabled={!message.trim() || isLoading}
//               className={`text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors rounded-lg ${
//                 isCompact 
//                   ? 'p-2 m-1' 
//                   : 'p-2.5 m-2'
//               }`}
//             >
//               <Send className={isCompact ? 'w-4 h-4' : 'w-5 h-5'} />
//             </button>
//           </div>
//         </form>

//         {/* Character count or other info - smaller in compact mode */}
//         {message.length > 0 && (
//           <div className={`flex justify-between items-center mt-2 ${
//             isCompact ? 'text-xs' : 'text-sm'
//           } text-gray-400`}>
//             <span>{message.length} characters</span>
//             <span className={isCompact ? 'text-xs' : 'text-sm'}>
//               {isCompact ? 'Enter to send' : 'Enter to send, Shift+Enter for new line'}
//             </span>
//           </div>
//         )}
//       </div>

//       <style jsx>{`
//         .scrollbar-hide::-webkit-scrollbar {
//           display: none;
//         }
//       `}</style>
//     </div>
//   );
// };

// export default ChatInput;