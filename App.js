import React from 'react';
import { Provider as ReduxProvider } from 'react-redux';
import { store } from './src/redux/store';
import AppNavigator from './src/navigation/AppNavigator';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import { ChatbotProvider } from './src/context/ChatbotContext';
import ErrorBoundary from './src/components/ErrorBoundary';

// Main App component
export default function App() {
  return (
    <ErrorBoundary>
      <ReduxProvider store={store}>
        <ThemeProvider>
          <ChatbotProvider>
            <Root />
          </ChatbotProvider>
        </ThemeProvider>
      </ReduxProvider>
    </ErrorBoundary>
  );
}

// Root component to access theme context
const Root = () => {
  const { isDarkMode } = useTheme();
  return (
    <SafeAreaProvider>
      <StatusBar style={isDarkMode ? 'light' : 'dark'} />
      <AppNavigator />
    </SafeAreaProvider>
  );
};
