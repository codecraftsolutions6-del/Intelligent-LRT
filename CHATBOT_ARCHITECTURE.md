# Chatbot Architecture Diagram

## System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                         LRT Application                          │
│                                                                   │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │                      App.js (Root)                          │ │
│  │  ┌──────────────────────────────────────────────────────┐  │ │
│  │  │              ErrorBoundary                            │  │ │
│  │  │  ┌────────────────────────────────────────────────┐  │  │ │
│  │  │  │          ReduxProvider (Auth State)            │  │  │ │
│  │  │  │  ┌──────────────────────────────────────────┐  │  │  │ │
│  │  │  │  │        ThemeProvider (Dark/Light)        │  │  │  │ │
│  │  │  │  │  ┌────────────────────────────────────┐  │  │  │  │ │
│  │  │  │  │  │    ChatbotProvider (NEW!)          │  │  │  │  │ │
│  │  │  │  │  │  ┌──────────────────────────────┐  │  │  │  │  │ │
│  │  │  │  │  │  │    AppNavigator              │  │  │  │  │  │ │
│  │  │  │  │  │  └──────────────────────────────┘  │  │  │  │  │ │
│  │  │  │  │  └────────────────────────────────────┘  │  │  │  │ │
│  │  │  │  └──────────────────────────────────────────┘  │  │  │ │
│  │  │  └────────────────────────────────────────────────┘  │  │ │
│  │  └──────────────────────────────────────────────────────┘  │ │
│  └────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

## Navigation Structure

```
AppNavigator
│
├── AuthStack (Unauthenticated)
│   └── LoginScreen
│
└── MainStack (Authenticated)
    │
    ├── UserTabNavigator
    │   ├── Dashboard
    │   ├── Tickets
    │   ├── Live Tracking
    │   ├── Notices
    │   └── Assistant ← CHATBOT
    │
    ├── AdminTabNavigator
    │   ├── Admin Dashboard
    │   ├── Tracking
    │   ├── Notices
    │   └── Assistant ← CHATBOT
    │
    └── SuperAdminTabNavigator
        ├── Dashboard
        ├── Train Management
        ├── Notice Management
        └── Assistant ← CHATBOT
```

## Chatbot Component Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    ChatbotScreen.js                          │
│                    (Presentation Layer)                      │
│                                                               │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  Header                                              │   │
│  │  ├─ Bot Avatar & Title                              │   │
│  │  └─ Clear Chat Button                               │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                               │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  Messages List (FlatList)                           │   │
│  │  ├─ User Messages (Right aligned, blue)            │   │
│  │  ├─ Bot Messages (Left aligned, gray)              │   │
│  │  ├─ Timestamps                                      │   │
│  │  └─ Avatars                                         │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                               │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  Quick Replies (Horizontal Scroll)                  │   │
│  │  [Button 1] [Button 2] [Button 3] [Button 4]       │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                               │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  Input Area                                          │   │
│  │  ├─ Text Input Field                                │   │
│  │  └─ Send Button                                     │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                               │
└─────────────────────────────────────────────────────────────┘
                          ↓
                    Uses Context
                          ↓
┌─────────────────────────────────────────────────────────────┐
│                  ChatbotContext.js                           │
│                  (State Management Layer)                    │
│                                                               │
│  State:                                                      │
│  ├─ messages: Message[]                                     │
│  ├─ isLoading: boolean                                      │
│  ├─ isChatOpen: boolean                                     │
│  └─ unreadCount: number                                     │
│                                                               │
│  Methods:                                                    │
│  ├─ sendMessage(text)                                       │
│  ├─ clearChat()                                             │
│  ├─ openChat()                                              │
│  ├─ closeChat()                                             │
│  └─ getSuggestions()                                        │
│                                                               │
└─────────────────────────────────────────────────────────────┘
                          ↓
                    Uses Service
                          ↓
┌─────────────────────────────────────────────────────────────┐
│                 chatbotService.js                            │
│                 (Business Logic Layer)                       │
│                                                               │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  Intent Classification Engine                        │   │
│  │  ├─ classifyIntent(message)                         │   │
│  │  └─ Pattern matching with keywords                  │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                               │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  Knowledge Base                                      │   │
│  │  ├─ Greetings                                        │   │
│  │  ├─ Fare Information                                 │   │
│  │  ├─ Schedule Information                             │   │
│  │  ├─ Ticket Booking                                   │   │
│  │  ├─ Tracking                                         │   │
│  │  ├─ Delays                                           │   │
│  │  ├─ Stations                                         │   │
│  │  ├─ Payment                                          │   │
│  │  ├─ Passes                                           │   │
│  │  ├─ Help                                             │   │
│  │  ├─ Accessibility                                    │   │
│  │  └─ Safety                                           │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                               │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  Response Generation                                 │   │
│  │  ├─ generateResponse(intent, message)               │   │
│  │  └─ getQuickReplies(intent)                         │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                               │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  Conversation Management                             │   │
│  │  ├─ sendMessage(userMessage, userRole)              │   │
│  │  ├─ loadHistory()                                    │   │
│  │  ├─ saveHistory()                                    │   │
│  │  └─ clearHistory()                                   │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                               │
└─────────────────────────────────────────────────────────────┘
                          ↓
                    Uses Storage
                          ↓
┌─────────────────────────────────────────────────────────────┐
│                    AsyncStorage                              │
│                    (Data Layer)                              │
│                                                               │
│  Key: @lrt_chat_history                                     │
│  Value: JSON array of message objects                       │
│                                                               │
│  Message Object:                                             │
│  {                                                           │
│    id: string,                                              │
│    text: string,                                            │
│    sender: "user" | "bot",                                  │
│    timestamp: ISO string,                                   │
│    quickReplies?: QuickReply[],                            │
│    intent?: string                                          │
│  }                                                           │
│                                                               │
└─────────────────────────────────────────────────────────────┘
```

## Data Flow Diagram

```
User Types Message
       ↓
ChatbotScreen captures input
       ↓
Calls useChatbot().sendMessage(text)
       ↓
ChatbotContext.sendMessage()
       ↓
Calls chatbotService.sendMessage(text, role)
       ↓
┌──────────────────────────────────────┐
│  chatbotService Processing:          │
│  1. Add user message to history      │
│  2. Classify intent from message     │
│  3. Generate response based on intent│
│  4. Get quick replies for intent     │
│  5. Add bot message to history       │
│  6. Save to AsyncStorage             │
└──────────────────────────────────────┘
       ↓
Returns { userMessage, botResponse, success }
       ↓
ChatbotContext updates messages state
       ↓
ChatbotScreen re-renders with new messages
       ↓
User sees response with quick replies
```

## Intent Classification Flow

```
User Message: "How much does a ticket cost?"
       ↓
classifyIntent(message)
       ↓
Convert to lowercase: "how much does a ticket cost?"
       ↓
Check against knowledge base keywords:
  - fareInfo.keywords: ['fare', 'price', 'cost', 'ticket price', 'how much']
       ↓
Match found: "cost" and "how much"
       ↓
Return intent: "fareInfo"
       ↓
generateResponse("fareInfo", message)
       ↓
Return: knowledgeBase.fareInfo.response
       ↓
getQuickReplies("fareInfo")
       ↓
Return: [
  { id: 1, text: '🎫 Book ticket' },
  { id: 2, text: '💳 View passes' },
  { id: 3, text: '💰 Payment methods' }
]
```

## Component Interaction Diagram

```
┌─────────────────┐
│   User Taps     │
│  Assistant Tab  │
└────────┬────────┘
         ↓
┌─────────────────────────────────┐
│      ChatbotScreen Mounts       │
│  - Loads messages from context  │
│  - Subscribes to updates        │
└────────┬────────────────────────┘
         ↓
┌─────────────────────────────────┐
│   ChatbotContext Initializes    │
│  - Calls loadChatHistory()      │
│  - Sets initial state           │
└────────┬────────────────────────┘
         ↓
┌─────────────────────────────────┐
│  chatbotService.loadHistory()   │
│  - Reads from AsyncStorage      │
│  - Returns message array        │
└────────┬────────────────────────┘
         ↓
┌─────────────────────────────────┐
│    Messages Displayed to User   │
│  - If empty, show initial msg   │
│  - If exists, show history      │
└─────────────────────────────────┘
```

## Theme Integration

```
┌─────────────────────────────────────┐
│         ThemeContext                │
│  - isDarkMode: boolean              │
│  - toggleTheme()                    │
└────────┬────────────────────────────┘
         ↓
    Used by ChatbotScreen
         ↓
┌─────────────────────────────────────┐
│    Dynamic Styling                  │
│  - Background colors                │
│  - Text colors                      │
│  - Message bubble colors            │
│  - Border colors                    │
│  - Icon colors                      │
└─────────────────────────────────────┘

Light Mode:
  - Background: #FFF
  - User bubble: #007AFF
  - Bot bubble: #E9E9EB
  - Text: #000

Dark Mode:
  - Background: #000
  - User bubble: #007AFF
  - Bot bubble: #2C2C2E
  - Text: #FFF
```

## Redux Integration

```
┌─────────────────────────────────────┐
│         Redux Store                 │
│  - auth.role: "user" | "admin" |    │
│               "superadmin"          │
└────────┬────────────────────────────┘
         ↓
    Used by ChatbotContext
         ↓
┌─────────────────────────────────────┐
│    Role-Based Features              │
│  - Different suggestions per role   │
│  - Contextual responses             │
│  - Personalized help                │
└─────────────────────────────────────┘

User Role → User suggestions
Admin Role → Admin suggestions
SuperAdmin Role → SuperAdmin suggestions
```

## File Dependencies

```
App.js
  ├─ imports ChatbotProvider
  └─ wraps entire app

ChatbotContext.js
  ├─ imports chatbotService
  ├─ imports useSelector (Redux)
  └─ provides context to children

ChatbotScreen.js
  ├─ imports useChatbot (context)
  ├─ imports useTheme (context)
  └─ imports Ionicons

chatbotService.js
  ├─ imports AsyncStorage
  └─ exports singleton instance

AppNavigator.js
  ├─ imports ChatbotScreen
  └─ adds to all tab navigators

FloatingChatButton.js (Optional)
  ├─ imports useChatbot
  ├─ imports useTheme
  └─ imports Ionicons
```

## Scalability Considerations

```
Current Architecture (Local)
┌────────────────────────────┐
│  React Native App          │
│  ├─ ChatbotService         │
│  │  └─ Knowledge Base      │
│  └─ AsyncStorage           │
└────────────────────────────┘

Future Architecture (Backend)
┌────────────────────────────┐
│  React Native App          │
│  ├─ ChatbotService         │
│  │  └─ API Client          │
│  └─ AsyncStorage (Cache)   │
└────────┬───────────────────┘
         ↓ HTTP/WebSocket
┌────────────────────────────┐
│  Backend Server            │
│  ├─ NLP Engine             │
│  │  └─ OpenAI/Dialogflow   │
│  ├─ Database               │
│  └─ Analytics              │
└────────────────────────────┘
```

## Performance Optimization

```
┌─────────────────────────────────────┐
│  Optimization Strategies            │
│                                     │
│  1. FlatList for Messages           │
│     - Virtualized rendering         │
│     - Only visible items rendered   │
│                                     │
│  2. Context Optimization            │
│     - Minimal re-renders            │
│     - Memoized values               │
│                                     │
│  3. Lazy Loading                    │
│     - Load history on demand        │
│     - Paginate old messages         │
│                                     │
│  4. Local Storage                   │
│     - Fast read/write               │
│     - No network latency            │
│                                     │
│  5. Debounced Input                 │
│     - Prevent spam                  │
│     - Better UX                     │
└─────────────────────────────────────┘
```

## Error Handling Flow

```
User sends message
       ↓
Try: sendMessage()
       ↓
Success? ──Yes──→ Update UI with response
       │
       No
       ↓
Catch error
       ↓
Log to console
       ↓
Show error message to user
       ↓
Maintain previous state
```

---

This architecture provides a solid foundation for a production-ready chatbot while maintaining flexibility for future enhancements.
