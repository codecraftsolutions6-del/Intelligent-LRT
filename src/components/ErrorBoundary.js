import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import CrashLogger from '../utils/crashLogger';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  async componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    
    // Log crash to AsyncStorage
    await CrashLogger.logCrash(error, errorInfo);
    
    // Update state with error info for display
    this.setState({ errorInfo });
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      const { error, errorInfo } = this.state;
      const timestamp = new Date().toLocaleString();
      
      return (
        <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
          <Ionicons name="alert-circle-outline" size={64} color="#FF3B30" />
          <Text style={styles.title}>Oops! Something went wrong</Text>
          <Text style={styles.message}>
            {error?.message || 'An unexpected error occurred'}
          </Text>
          
          <View style={styles.detailsContainer}>
            <Text style={styles.detailsTitle}>Crash Details (for developers):</Text>
            <Text style={styles.timestamp}>Time: {timestamp}</Text>
            <Text style={styles.errorName}>Error: {error?.name || 'Unknown'}</Text>
            
            {error?.stack && (
              <View style={styles.stackContainer}>
                <Text style={styles.stackTitle}>Stack Trace:</Text>
                <ScrollView style={styles.stackScroll} nestedScrollEnabled>
                  <Text style={styles.stackText}>{error.stack}</Text>
                </ScrollView>
              </View>
            )}
            
            {errorInfo?.componentStack && (
              <View style={styles.stackContainer}>
                <Text style={styles.stackTitle}>Component Stack:</Text>
                <ScrollView style={styles.stackScroll} nestedScrollEnabled>
                  <Text style={styles.stackText}>{errorInfo.componentStack}</Text>
                </ScrollView>
              </View>
            )}
          </View>
          
          <TouchableOpacity style={styles.button} onPress={this.handleReset}>
            <Text style={styles.buttonText}>Try Again</Text>
          </TouchableOpacity>
          
          <Text style={styles.note}>
            This crash has been logged for debugging purposes.
          </Text>
        </ScrollView>
      );
    }

    return this.props.children;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  contentContainer: {
    padding: 20,
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginTop: 20,
    marginBottom: 10,
    textAlign: 'center',
  },
  message: {
    fontSize: 16,
    color: '#7f8c8d',
    textAlign: 'center',
    marginBottom: 20,
  },
  detailsContainer: {
    width: '100%',
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 15,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  detailsTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 10,
  },
  timestamp: {
    fontSize: 12,
    color: '#7f8c8d',
    marginBottom: 5,
  },
  errorName: {
    fontSize: 12,
    color: '#e74c3c',
    marginBottom: 10,
    fontWeight: '600',
  },
  stackContainer: {
    marginTop: 10,
  },
  stackTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#2c3e50',
    marginBottom: 5,
  },
  stackScroll: {
    maxHeight: 150,
    backgroundColor: '#f5f5f5',
    borderRadius: 4,
    padding: 8,
  },
  stackText: {
    fontSize: 10,
    fontFamily: 'monospace',
    color: '#333',
  },
  button: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 10,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  note: {
    fontSize: 12,
    color: '#95a5a6',
    textAlign: 'center',
    fontStyle: 'italic',
  },
});

export default ErrorBoundary;
