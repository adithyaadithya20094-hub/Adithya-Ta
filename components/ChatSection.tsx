
import React, { useEffect, useRef } from 'react';
import { Message } from '../types';
import Button from './Button';
import Icon from './Icon';

interface ChatSectionProps {
  messages: Message[];
  isListening: boolean;
  isSpeaking: boolean;
  isLoading: boolean;
  userInput: string;
  setUserInput: (value: string) => void;
  onSendMessage: () => void;
  onToggleMic: () => void;
  isMonitoring: boolean;
}

const TypingIndicator: React.FC = () => (
    <div className="flex items-center space-x-1 p-3">
        <div className="w-2 h-2 bg-[#667eea] rounded-full animate-bounce [animation-delay:-0.3s]"></div>
        <div className="w-2 h-2 bg-[#667eea] rounded-full animate-bounce [animation-delay:-0.15s]"></div>
        <div className="w-2 h-2 bg-[#667eea] rounded-full animate-bounce"></div>
    </div>
);

const VoiceWave: React.FC = () => (
  <div className="flex items-center gap-0.5">
    {[0, 0.1, 0.2, 0.3, 0.4].map(delay => (
      <div key={delay} className="w-1 h-3 bg-green-400 rounded-full animate-wave" style={{ animationDelay: `${delay}s` }}></div>
    ))}
  </div>
);

const ChatSection: React.FC<ChatSectionProps> = ({ messages, isListening, isSpeaking, isLoading, userInput, setUserInput, onSendMessage, onToggleMic, isMonitoring }) => {
  const chatContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages, isLoading]);
  
  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSendMessage();
    }
  };

  return (
    <>
    <style>{`
      @keyframes wave {
        0%, 100% { transform: scaleY(1); }
        50% { transform: scaleY(1.5); }
      }
      .animate-wave {
        animation: wave 1.5s infinite ease-in-out;
      }
    `}</style>
    <section className="bg-glass rounded-2xl p-4 sm:p-6 flex flex-col">
      <h2 className="font-orbitron text-xl md:text-2xl text-[#667eea] flex items-center gap-2 mb-4">
        <Icon name="chat" className="w-6 h-6" />
        Voice Conversation
      </h2>

      <div ref={chatContainerRef} className="chat-container flex-grow h-64 md:h-auto overflow-y-auto bg-black/20 rounded-lg p-4 mb-4 space-y-4">
        {messages.map((msg, index) => (
          <div key={index} className={`flex ${msg.sender === 'user' ? 'justify-start' : 'justify-end'}`}>
            <div className={`max-w-[85%] p-3 rounded-lg text-white ${msg.sender === 'maitri' ? 'bg-gradient-to-r from-[#667eea]/50 to-[#764ba2]/50 rounded-br-none' : 'bg-white/10 rounded-bl-none'}`}>
              <p className="text-sm md:text-base leading-relaxed break-words">{msg.text}</p>
            </div>
          </div>
        ))}
        {isLoading && <div className="flex justify-end"><div className="bg-gradient-to-r from-[#667eea]/50 to-[#764ba2]/50 rounded-lg rounded-br-none"><TypingIndicator/></div></div>}
      </div>

      <div className="mt-auto flex items-center gap-2">
        <input
          type="text"
          value={userInput}
          onChange={(e) => setUserInput(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Type or speak your message..."
          className="flex-1 px-4 py-2.5 border-2 border-white/20 rounded-full bg-black/30 text-white placeholder-white/50 focus:outline-none focus:border-[#667eea] transition-colors"
          disabled={isLoading || isSpeaking}
        />
        <Button onClick={onToggleMic} disabled={!isMonitoring || isSpeaking} variant="secondary" className={`!p-3 !rounded-full ${isListening ? 'bg-red-500 !border-red-500 !text-white hover:bg-red-600' : ''}`}>
           {isListening ? <Icon name="stop" className="w-5 h-5"/> : <Icon name="microphone" className="w-5 h-5"/>}
        </Button>
      </div>

      <div className="h-6 mt-2 flex items-center text-sm">
        {isSpeaking && 
          <div className="flex items-center gap-2 text-green-400">
            <span>MAITRI is speaking</span>
            <VoiceWave />
          </div>
        }
        {isListening && !isSpeaking &&
          <div className="flex items-center gap-2 text-yellow-400">
            <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse"></div>
            <span>Listening...</span>
          </div>
        }
      </div>
    </section>
    </>
  );
};

export default ChatSection;