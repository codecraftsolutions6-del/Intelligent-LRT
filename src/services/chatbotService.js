import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Chatbot Service
 * Provides intelligent responses for LRT-related queries
 */

// Knowledge base for the LRT system
const knowledgeBase = {
  greetings: [
    "Hello! I'm your LRT assistant. How can I help you today?",
    "Hi there! I'm here to help with your LRT queries. What would you like to know?",
    "Welcome! I can assist you with tickets, schedules, train tracking, and more. How may I help?",
  ],
  
  fareInfo: {
    keywords: ['fare', 'price', 'cost', 'ticket price', 'how much'],
    response: "LRT fares vary based on your journey distance:\n\n• Short distance (1-3 stations): ₹10-20\n• Medium distance (4-7 stations): ₹25-40\n• Long distance (8+ stations): ₹45-60\n\nYou can also purchase day passes and monthly passes for better value. Would you like to book a ticket?",
  },
  
  scheduleInfo: {
    keywords: ['schedule', 'timing', 'time', 'when', 'first train', 'last train', 'frequency'],
    response: "LRT Schedule Information:\n\n🕐 Weekdays:\n• First train: 5:30 AM\n• Last train: 11:30 PM\n• Frequency: Every 5-10 minutes during peak hours\n\n🕐 Weekends:\n• First train: 6:00 AM\n• Last train: 11:00 PM\n• Frequency: Every 10-15 minutes\n\nWould you like to track a specific train?",
  },
  
  ticketBooking: {
    keywords: ['book', 'ticket', 'buy', 'purchase', 'reserve'],
    response: "To book a ticket:\n\n1. Go to the 'Tickets' tab\n2. Select your origin and destination stations\n3. Choose the number of passengers\n4. Select payment method\n5. Confirm your booking\n\nYou'll receive a QR code that you can use for entry. Would you like me to guide you through the booking process?",
  },
  
  tracking: {
    keywords: ['track', 'location', 'where', 'train position', 'live', 'real-time'],
    response: "You can track trains in real-time using the 'Live Tracking' tab. Features include:\n\n📍 Real-time train positions on map\n⏱️ Estimated arrival times\n🚄 Train status and delays\n📊 Occupancy information\n\nWould you like to see the live tracking now?",
  },
  
  delays: {
    keywords: ['delay', 'late', 'delayed', 'waiting', 'prediction'],
    response: "For delay information:\n\n• Check the 'Notices & Delays' tab for current alerts\n• Our AI predicts potential delays based on:\n  - Weather conditions\n  - Traffic patterns\n  - Maintenance schedules\n  - Historical data\n\nWould you like to see current delay predictions?",
  },
  
  stations: {
    keywords: ['station', 'stop', 'route', 'line'],
    response: "Our LRT network includes major stations:\n\n🚉 Central Station\n🚉 North Terminal\n🚉 South Terminal\n🚉 East Junction\n🚉 West Hub\n🚉 Airport Link\n🚉 University Station\n🚉 Business District\n\nAll stations are equipped with modern facilities including elevators, restrooms, and ticket counters.",
  },
  
  payment: {
    keywords: ['payment', 'pay', 'card', 'upi', 'wallet', 'cash'],
    response: "We accept multiple payment methods:\n\n💳 Credit/Debit Cards\n📱 UPI (Google Pay, PhonePe, Paytm)\n💰 Digital Wallets\n🎫 Travel Cards\n💵 Cash (at station counters)\n\nAll online transactions are secure and encrypted.",
  },
  
  passes: {
    keywords: ['pass', 'monthly', 'weekly', 'subscription', 'unlimited'],
    response: "Available passes:\n\n🎫 Daily Pass: ₹100 (unlimited rides for 24 hours)\n🎫 Weekly Pass: ₹500 (7 days unlimited)\n🎫 Monthly Pass: ₹1500 (30 days unlimited)\n🎫 Student Pass: ₹800/month (with valid ID)\n\nPasses offer great value for regular commuters!",
  },
  
  help: {
    keywords: ['help', 'support', 'contact', 'customer service', 'assistance'],
    response: "I'm here to help! You can ask me about:\n\n🎫 Ticket booking\n🚄 Train schedules\n📍 Live tracking\n💰 Fares and passes\n⏰ Delays and alerts\n🚉 Station information\n💳 Payment methods\n\nWhat would you like to know?",
  },
  
  accessibility: {
    keywords: ['wheelchair', 'disabled', 'accessibility', 'elevator', 'ramp'],
    response: "All our stations are fully accessible:\n\n♿ Wheelchair ramps and elevators\n🚻 Accessible restrooms\n🅿️ Designated parking spaces\n🔊 Audio announcements\n👁️ Braille signage\n🎧 Hearing assistance systems\n\nNeed specific accessibility information for a station?",
  },
  
  safety: {
    keywords: ['safe', 'safety', 'security', 'emergency', 'lost'],
    response: "Your safety is our priority:\n\n🚨 Emergency buttons in all trains and stations\n📹 24/7 CCTV surveillance\n👮 Security personnel on duty\n📞 Emergency helpline: 1800-XXX-XXXX\n🆘 Lost & Found: Contact station master\n\nIn case of emergency, press the red button or contact staff immediately.",
  },
};

// Intent classification
function classifyIntent(message) {
  const lowerMessage = message.toLowerCase();
  
  // Check for greetings
  const greetingPatterns = ['hi', 'hello', 'hey', 'good morning', 'good evening', 'namaste'];
  if (greetingPatterns.some(pattern => lowerMessage.includes(pattern))) {
    return 'greeting';
  }
  
  // Check for thanks
  const thanksPatterns = ['thank', 'thanks', 'appreciate'];
  if (thanksPatterns.some(pattern => lowerMessage.includes(pattern))) {
    return 'thanks';
  }
  
  // Check knowledge base
  for (const [key, value] of Object.entries(knowledgeBase)) {
    if (key === 'greetings') continue;
    if (value.keywords && value.keywords.some(keyword => lowerMessage.includes(keyword))) {
      return key;
    }
  }
  
  return 'unknown';
}

// Generate response based on intent
function generateResponse(intent, message) {
  switch (intent) {
    case 'greeting':
      return knowledgeBase.greetings[Math.floor(Math.random() * knowledgeBase.greetings.length)];
    
    case 'thanks':
      return "You're welcome! Is there anything else I can help you with?";
    
    case 'unknown':
      return "I'm not sure I understand. I can help you with:\n\n• Ticket booking\n• Train schedules\n• Live tracking\n• Fares and passes\n• Delays and alerts\n• Station information\n\nCould you please rephrase your question?";
    
    default:
      return knowledgeBase[intent]?.response || "I'm here to help! What would you like to know?";
  }
}

// Quick reply suggestions based on context
function getQuickReplies(intent) {
  const quickReplies = {
    greeting: [
      { id: 1, text: '🎫 Book a ticket' },
      { id: 2, text: '📍 Track trains' },
      { id: 3, text: '💰 Check fares' },
      { id: 4, text: '⏰ View schedule' },
    ],
    fareInfo: [
      { id: 1, text: '🎫 Book ticket' },
      { id: 2, text: '💳 View passes' },
      { id: 3, text: '💰 Payment methods' },
    ],
    scheduleInfo: [
      { id: 1, text: '📍 Track trains' },
      { id: 2, text: '⏰ Check delays' },
      { id: 3, text: '🎫 Book ticket' },
    ],
    ticketBooking: [
      { id: 1, text: '💰 Check fares' },
      { id: 2, text: '💳 Payment options' },
      { id: 3, text: '🚉 View stations' },
    ],
    tracking: [
      { id: 1, text: '⏰ Check delays' },
      { id: 2, text: '🎫 Book ticket' },
      { id: 3, text: '🚉 Station info' },
    ],
    delays: [
      { id: 1, text: '📍 Track trains' },
      { id: 2, text: '⏰ View schedule' },
      { id: 3, text: '🎫 Book ticket' },
    ],
    unknown: [
      { id: 1, text: '🎫 Book ticket' },
      { id: 2, text: '📍 Track trains' },
      { id: 3, text: '💰 Check fares' },
      { id: 4, text: '❓ Help' },
    ],
  };
  
  return quickReplies[intent] || quickReplies.greeting;
}

// Main chatbot service
class ChatbotService {
  constructor() {
    this.conversationHistory = [];
    this.storageKey = '@lrt_chat_history';
  }
  
  // Load conversation history from storage
  async loadHistory() {
    try {
      const history = await AsyncStorage.getItem(this.storageKey);
      if (history) {
        this.conversationHistory = JSON.parse(history);
      }
      return this.conversationHistory;
    } catch (error) {
      console.error('Error loading chat history:', error);
      return [];
    }
  }
  
  // Save conversation history to storage
  async saveHistory() {
    try {
      await AsyncStorage.setItem(this.storageKey, JSON.stringify(this.conversationHistory));
    } catch (error) {
      console.error('Error saving chat history:', error);
    }
  }
  
  // Clear conversation history
  async clearHistory() {
    try {
      this.conversationHistory = [];
      await AsyncStorage.removeItem(this.storageKey);
    } catch (error) {
      console.error('Error clearing chat history:', error);
    }
  }
  
  // Process user message and generate response
  async sendMessage(userMessage, userRole = 'user') {
    try {
      // Add user message to history
      const userMsg = {
        id: Date.now().toString(),
        text: userMessage,
        sender: 'user',
        timestamp: new Date().toISOString(),
      };
      
      this.conversationHistory.push(userMsg);
      
      // Simulate typing delay for more natural feel
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Classify intent and generate response
      const intent = classifyIntent(userMessage);
      const responseText = generateResponse(intent, userMessage);
      const quickReplies = getQuickReplies(intent);
      
      // Add bot response to history
      const botMsg = {
        id: (Date.now() + 1).toString(),
        text: responseText,
        sender: 'bot',
        timestamp: new Date().toISOString(),
        quickReplies: quickReplies,
        intent: intent,
      };
      
      this.conversationHistory.push(botMsg);
      
      // Save to storage
      await this.saveHistory();
      
      return {
        userMessage: userMsg,
        botResponse: botMsg,
        success: true,
      };
    } catch (error) {
      console.error('Error processing message:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  }
  
  // Get conversation history
  getHistory() {
    return this.conversationHistory;
  }
  
  // Get initial greeting message
  getInitialMessage() {
    return {
      id: 'initial',
      text: knowledgeBase.greetings[0],
      sender: 'bot',
      timestamp: new Date().toISOString(),
      quickReplies: getQuickReplies('greeting'),
    };
  }
  
  // Context-aware suggestions based on user role
  getRoleSuggestions(role) {
    const suggestions = {
      user: [
        '🎫 How do I book a ticket?',
        '📍 Where is my train?',
        '💰 What are the fares?',
        '⏰ What time is the first train?',
      ],
      admin: [
        '🚄 How do I update train status?',
        '📊 View system statistics',
        '⚠️ Report an issue',
        '📍 Track all trains',
      ],
      superadmin: [
        '🚄 Manage train schedules',
        '💰 Update pricing',
        '📢 Create announcements',
        '📊 View analytics',
      ],
    };
    
    return suggestions[role] || suggestions.user;
  }
}

// Export singleton instance
export default new ChatbotService();
