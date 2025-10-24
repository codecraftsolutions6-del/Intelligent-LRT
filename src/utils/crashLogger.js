import AsyncStorage from '@react-native-async-storage/async-storage';

const CRASH_LOG_KEY = '@crash_logs';
const MAX_LOGS = 50; // Keep last 50 crashes

class CrashLogger {
  static async logCrash(error, errorInfo = {}) {
    try {
      const crashData = {
        timestamp: new Date().toISOString(),
        error: {
          message: error?.message || 'Unknown error',
          stack: error?.stack || 'No stack trace',
          name: error?.name || 'Error',
        },
        errorInfo: errorInfo,
        deviceInfo: {
          platform: 'React Native',
          // Add more device info as needed
        },
      };

      // Get existing logs
      const existingLogs = await this.getCrashLogs();
      
      // Add new log at the beginning
      const updatedLogs = [crashData, ...existingLogs].slice(0, MAX_LOGS);
      
      // Save to AsyncStorage
      await AsyncStorage.setItem(CRASH_LOG_KEY, JSON.stringify(updatedLogs));
      
      // Also log to console for immediate debugging
      console.error('=== CRASH LOGGED ===');
      console.error('Time:', crashData.timestamp);
      console.error('Error:', crashData.error.message);
      console.error('Stack:', crashData.error.stack);
      console.error('Info:', errorInfo);
      console.error('==================');
      
      return true;
    } catch (e) {
      console.error('Failed to log crash:', e);
      return false;
    }
  }

  static async getCrashLogs() {
    try {
      const logs = await AsyncStorage.getItem(CRASH_LOG_KEY);
      return logs ? JSON.parse(logs) : [];
    } catch (e) {
      console.error('Failed to get crash logs:', e);
      return [];
    }
  }

  static async clearCrashLogs() {
    try {
      await AsyncStorage.removeItem(CRASH_LOG_KEY);
      console.log('Crash logs cleared');
      return true;
    } catch (e) {
      console.error('Failed to clear crash logs:', e);
      return false;
    }
  }

  static async getCrashCount() {
    try {
      const logs = await this.getCrashLogs();
      return logs.length;
    } catch (e) {
      return 0;
    }
  }

  static async getLastCrash() {
    try {
      const logs = await this.getCrashLogs();
      return logs[0] || null;
    } catch (e) {
      return null;
    }
  }

  static formatCrashLog(crash) {
    if (!crash) return 'No crash data';
    
    return `
=== CRASH REPORT ===
Time: ${crash.timestamp}
Error: ${crash.error.name}: ${crash.error.message}

Stack Trace:
${crash.error.stack}

Additional Info:
${JSON.stringify(crash.errorInfo, null, 2)}

Device Info:
${JSON.stringify(crash.deviceInfo, null, 2)}
===================
    `.trim();
  }

  static async exportCrashLogs() {
    try {
      const logs = await this.getCrashLogs();
      return logs.map(log => this.formatCrashLog(log)).join('\n\n');
    } catch (e) {
      return 'Failed to export crash logs';
    }
  }
}

export default CrashLogger;
