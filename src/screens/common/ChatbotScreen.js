import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useChatbot } from '../../context/ChatbotContext';
import { useTheme } from '../../context/ThemeContext';

const ChatbotScreen = () => {
  const [inputText, setInputText] = useState('');
  const { messages, isLoading, sendMessage, clearChat, getSuggestions } = useChatbot();
  const { isDarkMode } = useTheme();
  const flatListRef = useRef(null);
  const [suggestions] = useState(getSuggestions());

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages]);

  const handleSend = () => {
    if (inputText.trim()) {
      sendMessage(inputText);
      setInputText('');
    }
  };

  const handleQuickReply = (text) => {
    sendMessage(text);
  };

  const handleSuggestion = (suggestion) => {
    setInputText(suggestion);
  };

  const renderMessage = ({ item }) => {
    const isUser = item.sender === 'user';
    const backgroundColor = isUser
      ? '#007AFF'
      : isDarkMode
      ? '#2C2C2E'
      : '#E9E9EB';
    const textColor = isUser ? '#FFF' : isDarkMode ? '#FFF' : '#000';
    const alignment = isUser ? 'flex-end' : 'flex-start';

    return (
      <View style={[styles.messageContainer, { alignItems: alignment }]}>
        {!isUser && (
          <View style={styles.botAvatar}>
            <Ionicons name="chatbubble-ellipses" size={20} color="#007AFF" />
          </View>
        )}
        <View style={[styles.messageBubble, { backgroundColor }]}>
          <Text style={[styles.messageText, { color: textColor }]}>
            {item.text}
          </Text>
          <Text style={[styles.timestamp, { color: isUser ? '#FFF' : isDarkMode ? '#8E8E93' : '#666' }]}>
            {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </Text>
        </View>
        {isUser && (
          <View style={styles.userAvatar}>
            <Ionicons name="person" size={20} color="#FFF" />
          </View>
        )}
      </View>
    );
  };

  const renderQuickReplies = (quickReplies) => {
    if (!quickReplies || quickReplies.length === 0) return null;

    return (
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.quickRepliesContainer}
        contentContainerStyle={styles.quickRepliesContent}
      >
        {quickReplies.map((reply) => (
          <TouchableOpacity
            key={reply.id}
            style={[
              styles.quickReplyButton,
              { backgroundColor: isDarkMode ? '#2C2C2E' : '#E9E9EB' }
            ]}
            onPress={() => handleQuickReply(reply.text)}
          >
            <Text style={[styles.quickReplyText, { color: isDarkMode ? '#FFF' : '#000' }]}>
              {reply.text}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    );
  };

  const renderSuggestions = () => {
    if (messages.length > 1) return null; // Only show on initial screen

    return (
      <View style={styles.suggestionsContainer}>
        <Text style={[styles.suggestionsTitle, { color: isDarkMode ? '#8E8E93' : '#666' }]}>
          Suggested questions:
        </Text>
        {suggestions.map((suggestion, index) => (
          <TouchableOpacity
            key={index}
            style={[
              styles.suggestionButton,
              { backgroundColor: isDarkMode ? '#2C2C2E' : '#F2F2F7' }
            ]}
            onPress={() => handleSuggestion(suggestion)}
          >
            <Text style={[styles.suggestionText, { color: isDarkMode ? '#FFF' : '#000' }]}>
              {suggestion}
            </Text>
            <Ionicons name="arrow-forward" size={16} color={isDarkMode ? '#8E8E93' : '#666'} />
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  const renderFooter = () => {
    const lastMessage = messages[messages.length - 1];
    const showQuickReplies = lastMessage?.sender === 'bot' && lastMessage?.quickReplies;

    return (
      <View>
        {showQuickReplies && renderQuickReplies(lastMessage.quickReplies)}
        {isLoading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color="#007AFF" />
            <Text style={[styles.loadingText, { color: isDarkMode ? '#8E8E93' : '#666' }]}>
              Typing...
            </Text>
          </View>
        )}
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: isDarkMode ? '#000' : '#FFF' }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      {/* Header */}
      <View style={[styles.header, { backgroundColor: isDarkMode ? '#1C1C1E' : '#F2F2F7' }]}>
        <View style={styles.headerLeft}>
          <View style={styles.botHeaderAvatar}>
            <Ionicons name="chatbubble-ellipses" size={24} color="#007AFF" />
          </View>
          <View>
            <Text style={[styles.headerTitle, { color: isDarkMode ? '#FFF' : '#000' }]}>
              LRT Assistant
            </Text>
            <Text style={[styles.headerSubtitle, { color: isDarkMode ? '#8E8E93' : '#666' }]}>
              Online • Always here to help
            </Text>
          </View>
        </View>
        <TouchableOpacity onPress={clearChat} style={styles.clearButton}>
          <Ionicons name="trash-outline" size={20} color={isDarkMode ? '#FF3B30' : '#FF3B30'} />
        </TouchableOpacity>
      </View>

      {/* Messages List */}
      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={renderMessage}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.messagesList}
        ListFooterComponent={renderFooter}
        ListHeaderComponent={renderSuggestions}
        onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
      />

      {/* Input Area */}
      <View style={[styles.inputContainer, { backgroundColor: isDarkMode ? '#1C1C1E' : '#F2F2F7' }]}>
        <View style={[styles.inputWrapper, { backgroundColor: isDarkMode ? '#2C2C2E' : '#FFF' }]}>
          <TextInput
            style={[styles.input, { color: isDarkMode ? '#FFF' : '#000' }]}
            placeholder="Type your message..."
            placeholderTextColor={isDarkMode ? '#8E8E93' : '#999'}
            value={inputText}
            onChangeText={setInputText}
            multiline
            maxLength={500}
          />
          <TouchableOpacity
            onPress={handleSend}
            style={[
              styles.sendButton,
              { opacity: inputText.trim() ? 1 : 0.5 }
            ]}
            disabled={!inputText.trim() || isLoading}
          >
            <Ionicons name="send" size={24} color="#007AFF" />
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  botHeaderAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E9F5FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  headerSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  clearButton: {
    padding: 8,
  },
  messagesList: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  messageContainer: {
    flexDirection: 'row',
    marginVertical: 4,
    maxWidth: '80%',
  },
  botAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#E9F5FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  userAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  messageBubble: {
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 10,
    maxWidth: '100%',
  },
  messageText: {
    fontSize: 15,
    lineHeight: 20,
  },
  timestamp: {
    fontSize: 10,
    marginTop: 4,
    alignSelf: 'flex-end',
  },
  quickRepliesContainer: {
    marginTop: 8,
    marginBottom: 8,
  },
  quickRepliesContent: {
    paddingHorizontal: 16,
  },
  quickReplyButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
  },
  quickReplyText: {
    fontSize: 14,
  },
  suggestionsContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  suggestionsTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 12,
  },
  suggestionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  suggestionText: {
    fontSize: 15,
    flex: 1,
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  loadingText: {
    marginLeft: 8,
    fontSize: 14,
  },
  inputContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E5EA',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  input: {
    flex: 1,
    fontSize: 16,
    maxHeight: 100,
    paddingVertical: 8,
  },
  sendButton: {
    marginLeft: 8,
    padding: 4,
  },
});

export default ChatbotScreen;
