import React, { createContext, useContext, useState, useEffect } from 'react';
import chatbotService from '../services/chatbotService';
import { useSelector } from 'react-redux';

const ChatbotContext = createContext();

export const useChatbot = () => {
  const context = useContext(ChatbotContext);
  if (!context) {
    throw new Error('useChatbot must be used within a ChatbotProvider');
  }
  return context;
};

export const ChatbotProvider = ({ children }) => {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const { role } = useSelector((state) => state.auth);

  // Load chat history on mount
  useEffect(() => {
    loadChatHistory();
  }, []);

  const loadChatHistory = async () => {
    try {
      const history = await chatbotService.loadHistory();
      if (history.length === 0) {
        // Add initial greeting if no history
        const initialMessage = chatbotService.getInitialMessage();
        setMessages([initialMessage]);
      } else {
        setMessages(history);
      }
    } catch (error) {
      console.error('Error loading chat history:', error);
      const initialMessage = chatbotService.getInitialMessage();
      setMessages([initialMessage]);
    }
  };

  const sendMessage = async (text) => {
    if (!text.trim()) return;

    setIsLoading(true);
    try {
      const result = await chatbotService.sendMessage(text, role);
      if (result.success) {
        setMessages([...chatbotService.getHistory()]);
        
        // Increment unread count if chat is not open
        if (!isChatOpen) {
          setUnreadCount(prev => prev + 1);
        }
      }
    } catch (error) {
      console.error('Error sending message:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = async () => {
    try {
      await chatbotService.clearHistory();
      const initialMessage = chatbotService.getInitialMessage();
      setMessages([initialMessage]);
    } catch (error) {
      console.error('Error clearing chat:', error);
    }
  };

  const openChat = () => {
    setIsChatOpen(true);
    setUnreadCount(0);
  };

  const closeChat = () => {
    setIsChatOpen(false);
  };

  const getSuggestions = () => {
    return chatbotService.getRoleSuggestions(role);
  };

  const value = {
    messages,
    isLoading,
    isChatOpen,
    unreadCount,
    sendMessage,
    clearChat,
    openChat,
    closeChat,
    getSuggestions,
  };

  return (
    <ChatbotContext.Provider value={value}>
      {children}
    </ChatbotContext.Provider>
  );
};
