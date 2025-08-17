
import React, { useState, useRef, useEffect, useCallback } from 'react';
import type { Chat } from '@google/genai';
import { ChatMessage } from '../types';
import { Icon } from './Icon';
import Button from './Button';

interface ChatWindowProps {
  chatInstance: Chat;
  suggestedQuestions: string[];
  initialPrompt?: string;
}

// Custom hook for typewriter effect
const useTypewriter = (text: string, speed: number = 30) => {
    const [displayedText, setDisplayedText] = useState('');
  
    useEffect(() => {
      setDisplayedText(''); // Reset on new text
      if (text) {
        let i = 0;
        const intervalId = setInterval(() => {
          setDisplayedText(prev => prev + text.charAt(i));
          i++;
          if (i >= text.length) {
            clearInterval(intervalId);
          }
        }, speed);
  
        return () => clearInterval(intervalId);
      }
    }, [text, speed]);
  
    return displayedText;
};

const ModelMessage: React.FC<{ message: ChatMessage, isLastMessage: boolean }> = ({ message, isLastMessage }) => {
    const animatedText = useTypewriter(message.text);
    const textToShow = isLastMessage ? animatedText : message.text;

    return (
      <div className="relative max-w-md p-3 rounded-lg bg-light-secondary dark:bg-dark-secondary">
        <p className="text-sm" style={{ whiteSpace: 'pre-wrap' }}>{textToShow}</p>
      </div>
    );
};


const ChatWindow: React.FC<ChatWindowProps> = ({ chatInstance, suggestedQuestions, initialPrompt }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [userInput, setUserInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [hasSentFirstMessage, setHasSentFirstMessage] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);
  
  const sendMessage = useCallback(async (messageText: string) => {
    if (!messageText.trim()) return;
    setHasSentFirstMessage(true);

    const userMessage: ChatMessage = { role: 'user', text: messageText };
    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    try {
        const result = await chatInstance.sendMessage({ message: messageText });
        const modelMessage: ChatMessage = { role: 'model', text: result.text };
        setMessages(prev => [...prev, modelMessage]);
    } catch (error) {
        console.error('Error sending message:', error);
        const errorMessage: ChatMessage = {
            role: 'model',
            text: 'Sorry, I encountered an error. Please try again.',
        };
        setMessages(prev => [...prev, errorMessage]);
    } finally {
        setIsLoading(false);
    }
  }, [chatInstance]);

  useEffect(() => {
    if (initialPrompt) {
        sendMessage(initialPrompt);
    }
  }, [initialPrompt, sendMessage]);


  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(userInput);
    setUserInput('');
  };

  const handleSuggestedQuestionClick = (question: string) => {
      setUserInput(question);
      sendMessage(question);
      setUserInput('');
  }

  return (
    <div className="flex flex-col h-full border border-light-secondary dark:border-dark-secondary rounded-lg overflow-hidden bg-light-bg-secondary/50 dark:bg-dark-bg-secondary/50 shadow-inner">
      <div className="flex-grow p-4 overflow-y-auto">
        <div className="space-y-4">
          {messages.map((msg, index) => (
            <div
              key={index}
              className={`flex items-start gap-3 ${
                msg.role === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              {msg.role === 'model' && (
                <div className="w-8 h-8 flex-shrink-0 rounded-full bg-light-secondary dark:bg-dark-secondary flex items-center justify-center text-light-primary dark:text-dark-primary">
                  <Icon icon="Sparkles" className="w-5 h-5" />
                </div>
              )}
               {msg.role === 'model' ? (
                 <ModelMessage message={msg} isLastMessage={index === messages.length - 1 && !isLoading} />
               ) : (
                <div
                  className={`relative max-w-md p-3 rounded-lg bg-light-primary dark:bg-dark-primary text-white`}
                >
                  <p className="text-sm" style={{ whiteSpace: 'pre-wrap' }}>{msg.text}</p>
                </div>
               )}
            </div>
          ))}
          {isLoading && (
            <div className="flex items-start gap-3 justify-start">
               <div className="w-8 h-8 flex-shrink-0 rounded-full bg-light-secondary dark:bg-dark-secondary flex items-center justify-center text-light-primary dark:text-dark-primary">
                  <Icon icon="Sparkles" className="w-5 h-5" />
                </div>
              <div className="max-w-md p-3 rounded-lg bg-light-secondary dark:bg-dark-secondary">
                <div className="flex items-center space-x-1">
                  <span className="w-2 h-2 bg-gray-500 rounded-full animate-pulse"></span>
                  <span className="w-2 h-2 bg-gray-500 rounded-full animate-pulse [animation-delay:75ms]"></span>
                  <span className="w-2 h-2 bg-gray-500 rounded-full animate-pulse [animation-delay:150ms]"></span>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>
      
      {!hasSentFirstMessage && suggestedQuestions.length > 0 && (
          <div className="p-2 border-t border-light-secondary dark:border-dark-secondary flex flex-wrap items-center gap-2">
              {suggestedQuestions.map((q, i) => (
                  <button
                    key={i}
                    onClick={() => handleSuggestedQuestionClick(q)}
                    className="text-xs px-3 py-1 rounded-full bg-light-secondary dark:bg-dark-secondary hover:bg-light-primary/20 dark:hover:bg-dark-primary/20 transition-colors"
                  >
                      {q}
                  </button>
              ))}
          </div>
      )}

      <form onSubmit={handleSendMessage} className="p-4 border-t border-light-secondary dark:border-dark-secondary flex items-center gap-2 bg-light-bg dark:bg-dark-bg">
        <input
          type="text"
          value={userInput}
          onChange={(e) => setUserInput(e.target.value)}
          placeholder="Ask a follow-up question..."
          className="w-full px-4 py-2 rounded-lg bg-light-secondary dark:bg-dark-secondary focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary focus:outline-none transition-shadow"
          disabled={isLoading}
        />
        <Button type="submit" size="md" isLoading={isLoading} disabled={!userInput.trim()}>
           <Icon icon="Send" />
        </Button>
      </form>
    </div>
  );
};

export default ChatWindow;