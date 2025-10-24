# LRT Chatbot Assistant - Documentation

## Overview

The LRT Chatbot Assistant is a fully functional, AI-powered conversational interface integrated into the Intelligent LRT Management System. It provides users with instant answers to common queries, assists with ticket booking, provides real-time information, and guides users through various features of the application.

## Features

### 🤖 Intelligent Response System
- **Natural Language Processing**: Understands user queries in natural language
- **Intent Classification**: Automatically categorizes user questions into relevant topics
- **Context-Aware Responses**: Provides role-specific suggestions based on user type (User, Admin, Super Admin)
- **Knowledge Base**: Comprehensive information about LRT services, schedules, fares, and more

### 💬 Conversational UI
- **Modern Chat Interface**: Beautiful, intuitive chat UI with message bubbles
- **Message History**: Persistent conversation history stored locally
- **Quick Replies**: Smart suggestion buttons for common follow-up questions
- **Typing Indicators**: Visual feedback when the bot is processing responses
- **Timestamps**: All messages include timestamps for reference

### 🎯 Topic Coverage

The chatbot can help with:

1. **Ticket Booking**
   - How to book tickets
   - Fare information
   - Payment methods
   - Pass options (daily, weekly, monthly)

2. **Train Schedules**
   - First and last train timings
   - Frequency information
   - Weekday vs weekend schedules

3. **Live Tracking**
   - Real-time train positions
   - Estimated arrival times
   - Train status updates

4. **Delay Information**
   - Current delay alerts
   - AI-powered delay predictions
   - Factors affecting delays

5. **Station Information**
   - Station locations
   - Available facilities
   - Route information

6. **Accessibility**
   - Wheelchair access
   - Elevators and ramps
   - Audio announcements
   - Braille signage

7. **Safety & Security**
   - Emergency procedures
   - Contact information
   - Lost and found

## Architecture

### Components

```
src/
├── services/
│   └── chatbotService.js          # Core chatbot logic and knowledge base
├── context/
│   └── ChatbotContext.js          # State management for chatbot
├── screens/
│   └── common/
│       └── ChatbotScreen.js       # Main chat UI screen
└── components/
    └── FloatingChatButton.js      # Optional floating chat button
```

### Service Layer (`chatbotService.js`)

**Key Functions:**
- `classifyIntent(message)`: Analyzes user input and determines intent
- `generateResponse(intent, message)`: Creates appropriate responses
- `getQuickReplies(intent)`: Provides contextual quick reply suggestions
- `sendMessage(userMessage, userRole)`: Processes messages and updates history
- `loadHistory()`: Retrieves conversation history from storage
- `clearHistory()`: Clears all conversation data

**Knowledge Base Structure:**
```javascript
{
  greetings: [...],
  fareInfo: { keywords: [...], response: "..." },
  scheduleInfo: { keywords: [...], response: "..." },
  ticketBooking: { keywords: [...], response: "..." },
  // ... more topics
}
```

### Context Provider (`ChatbotContext.js`)

**State Management:**
- `messages`: Array of all chat messages
- `isLoading`: Loading state for bot responses
- `isChatOpen`: Track if chat is currently open
- `unreadCount`: Number of unread messages

**Methods:**
- `sendMessage(text)`: Send a user message
- `clearChat()`: Clear conversation history
- `openChat()`: Mark chat as open and reset unread count
- `closeChat()`: Mark chat as closed
- `getSuggestions()`: Get role-specific suggestions

### UI Screen (`ChatbotScreen.js`)

**Features:**
- Scrollable message list with auto-scroll to latest
- Message bubbles with user/bot avatars
- Quick reply buttons
- Suggested questions on initial screen
- Input field with send button
- Clear chat functionality
- Dark mode support

## Integration

### 1. Navigation Integration

The chatbot is integrated as a tab in all user role navigators:

**User Tab Navigator:**
- Dashboard
- Tickets
- Live Tracking
- Notices
- **Assistant** ← Chatbot

**Admin Tab Navigator:**
- Admin Dashboard
- Tracking
- Notices
- **Assistant** ← Chatbot

**Super Admin Tab Navigator:**
- Dashboard
- Train Management
- Notice Management
- **Assistant** ← Chatbot

### 2. Context Provider Setup

The `ChatbotProvider` is wrapped around the entire app in `App.js`:

```javascript
<ReduxProvider store={store}>
  <ThemeProvider>
    <ChatbotProvider>
      <Root />
    </ChatbotProvider>
  </ThemeProvider>
</ReduxProvider>
```

## Usage

### For End Users

1. **Access the Chatbot:**
   - Tap the "Assistant" tab in the bottom navigation
   - The chatbot will greet you with a welcome message

2. **Ask Questions:**
   - Type your question in the input field
   - Or tap on suggested questions
   - Or use quick reply buttons

3. **Get Instant Answers:**
   - The bot responds within seconds
   - Follow-up questions are suggested
   - All conversations are saved

4. **Clear History:**
   - Tap the trash icon in the header to clear all messages
   - This will reset the conversation

### For Developers

#### Using the Chatbot Context

```javascript
import { useChatbot } from '../context/ChatbotContext';

function MyComponent() {
  const { 
    messages, 
    isLoading, 
    sendMessage, 
    clearChat,
    unreadCount 
  } = useChatbot();

  const handleSend = () => {
    sendMessage("How do I book a ticket?");
  };

  return (
    // Your component JSX
  );
}
```

#### Adding New Topics to Knowledge Base

Edit `src/services/chatbotService.js`:

```javascript
const knowledgeBase = {
  // ... existing topics
  
  newTopic: {
    keywords: ['keyword1', 'keyword2', 'phrase'],
    response: "Your detailed response here...",
  },
};
```

#### Customizing Responses

Responses support:
- Multi-line text with `\n`
- Emojis for visual appeal
- Bullet points and formatting
- Dynamic content based on user role

## Customization

### Styling

All styles are defined in the component files using StyleSheet:
- Colors adapt to dark/light theme
- Consistent with app's design system
- Easily customizable

### Theme Support

The chatbot fully supports the app's theme system:
- Light mode: Clean, bright interface
- Dark mode: OLED-friendly dark colors
- Automatic theme switching

### Role-Based Suggestions

Different suggestions are shown based on user role:

```javascript
getRoleSuggestions(role) {
  const suggestions = {
    user: ['Book a ticket', 'Track trains', ...],
    admin: ['Update train status', 'View statistics', ...],
    superadmin: ['Manage schedules', 'Update pricing', ...],
  };
  return suggestions[role];
}
```

## Data Persistence

- **Storage**: Uses AsyncStorage for local persistence
- **Key**: `@lrt_chat_history`
- **Format**: JSON array of message objects
- **Automatic**: Saves after each message exchange

## Future Enhancements

### Potential Improvements:

1. **Backend Integration**
   - Connect to real AI/ML services (OpenAI, Dialogflow)
   - Server-side conversation management
   - Advanced NLP capabilities

2. **Enhanced Features**
   - Voice input/output
   - Image sharing for QR codes
   - Rich media responses (images, videos)
   - Multi-language support

3. **Analytics**
   - Track common queries
   - Measure user satisfaction
   - Identify knowledge gaps

4. **Actions**
   - Direct ticket booking from chat
   - Navigate to specific screens
   - Trigger app functions

5. **Notifications**
   - Proactive alerts via chat
   - Delay notifications
   - Personalized recommendations

## Troubleshooting

### Common Issues

**Issue: Chat history not loading**
- Solution: Check AsyncStorage permissions
- Clear app data and restart

**Issue: Bot not responding**
- Solution: Check console for errors
- Verify ChatbotProvider is properly wrapped

**Issue: Quick replies not working**
- Solution: Ensure message object has quickReplies array
- Check intent classification logic

## API Reference

### ChatbotService Methods

```javascript
// Send a message
await chatbotService.sendMessage(text, userRole)
// Returns: { userMessage, botResponse, success }

// Load history
await chatbotService.loadHistory()
// Returns: Array of messages

// Clear history
await chatbotService.clearHistory()

// Get initial message
chatbotService.getInitialMessage()
// Returns: Message object

// Get role suggestions
chatbotService.getRoleSuggestions(role)
// Returns: Array of suggestion strings
```

### Message Object Structure

```javascript
{
  id: "unique-id",
  text: "Message content",
  sender: "user" | "bot",
  timestamp: "ISO-8601 timestamp",
  quickReplies: [
    { id: 1, text: "Quick reply text" }
  ],
  intent: "classified-intent"
}
```

## Performance Considerations

- **Lazy Loading**: Messages load on demand
- **Optimized Rendering**: FlatList for efficient scrolling
- **Minimal Re-renders**: Context optimization
- **Local Storage**: Fast response times
- **Lightweight**: No heavy dependencies

## Security & Privacy

- **Local Storage**: All data stored on device
- **No External Calls**: Currently offline-first
- **User Data**: No personal data collection
- **Secure**: No API keys or sensitive data exposed

## Testing

### Manual Testing Checklist

- [ ] Send various types of queries
- [ ] Test quick reply buttons
- [ ] Verify message history persistence
- [ ] Test clear chat functionality
- [ ] Check dark/light theme switching
- [ ] Verify role-specific suggestions
- [ ] Test on different screen sizes
- [ ] Check keyboard behavior

### Test Queries

Try these to test the chatbot:
- "Hello"
- "How much does a ticket cost?"
- "What time is the first train?"
- "How do I book a ticket?"
- "Where can I track trains?"
- "Tell me about accessibility"
- "Is it safe?"
- "Help"

## Credits

- **UI Design**: Modern chat interface inspired by popular messaging apps
- **Icons**: Ionicons from Expo
- **State Management**: React Context API
- **Storage**: AsyncStorage

## Support

For issues or questions:
- Check this documentation
- Review the code comments
- Test with sample queries
- Check console logs for errors

---

**Version**: 1.0.0  
**Last Updated**: October 2025  
**Status**: Production Ready ✅
