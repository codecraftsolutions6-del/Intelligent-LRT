import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import {
  testConnection,
  getCachedIp,
  setServerIp,
  clearCachedIp,
  getServerBaseUrl,
} from '../../config/apiConfig';

const ServerConfigScreen = () => {
  const { colors, isDarkMode } = useTheme();
  const [connectionStatus, setConnectionStatus] = useState(null);
  const [testing, setTesting] = useState(false);
  const [customIp, setCustomIp] = useState('');
  const [currentIp, setCurrentIp] = useState(null);
  const [serverInfo, setServerInfo] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadCurrentConfig();
  }, []);

  const loadCurrentConfig = async () => {
    const cached = getCachedIp();
    setCurrentIp(cached);
  };

  const handleTestConnection = async () => {
    setTesting(true);
    setConnectionStatus(null);
    setServerInfo(null);

    try {
      const result = await testConnection();
      setConnectionStatus(result);
      
      if (result.success) {
        setServerInfo(result.data);
        setCurrentIp(getCachedIp());
        Alert.alert(
          'Connection Successful! ✓',
          `Connected to server at ${result.url}\n\nServer: ${result.data?.server?.hostname || 'Unknown'}\nDatabase: ${result.data?.database?.connected ? 'Connected' : 'Disconnected'}`
        );
      } else {
        Alert.alert(
          'Connection Failed ✗',
          `Could not connect to server.\n\nError: ${result.error}\n\nPlease check:\n1. Server is running\n2. Correct IP address\n3. Same WiFi network\n4. Firewall settings`
        );
      }
    } catch (error) {
      Alert.alert('Error', `Failed to test connection: ${error.message}`);
    } finally {
      setTesting(false);
    }
  };

  const handleSetCustomIp = async () => {
    if (!customIp.trim()) {
      Alert.alert('Error', 'Please enter an IP address');
      return;
    }

    // Basic IP validation
    const ipPattern = /^(\d{1,3}\.){3}\d{1,3}$|^localhost$/;
    if (!ipPattern.test(customIp.trim())) {
      Alert.alert('Invalid IP', 'Please enter a valid IP address (e.g., 192.168.1.100) or "localhost"');
      return;
    }

    try {
      await setServerIp(customIp.trim());
      setCurrentIp(customIp.trim());
      Alert.alert('Success', `Server IP set to: ${customIp.trim()}\n\nTap "Test Connection" to verify.`);
      setCustomIp('');
    } catch (error) {
      Alert.alert('Error', `Failed to set IP: ${error.message}`);
    }
  };

  const handleClearCache = async () => {
    Alert.alert(
      'Clear Cached IP?',
      'This will remove the saved server IP and search for a new one on next connection.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            try {
              await clearCachedIp();
              setCurrentIp(null);
              setConnectionStatus(null);
              setServerInfo(null);
              Alert.alert('Success', 'Cached IP cleared');
            } catch (error) {
              Alert.alert('Error', `Failed to clear cache: ${error.message}`);
            }
          },
        },
      ]
    );
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadCurrentConfig();
    await handleTestConnection();
    setRefreshing(false);
  };

  const getStatusColor = () => {
    if (!connectionStatus) return isDarkMode ? '#666' : '#999';
    return connectionStatus.success ? '#34C759' : '#FF3B30';
  };

  const getStatusIcon = () => {
    if (!connectionStatus) return 'help-circle-outline';
    return connectionStatus.success ? 'checkmark-circle' : 'close-circle';
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: isDarkMode ? colors.backgroundDark : '#f5f5f5' }]}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      {/* Header */}
      <View style={[styles.header, { backgroundColor: isDarkMode ? colors.headerBackground : '#2c3e50' }]}>
        <Ionicons name="server-outline" size={40} color="#FFF" />
        <Text style={styles.headerTitle}>Server Configuration</Text>
        <Text style={styles.headerSubtitle}>Test and configure your backend connection</Text>
      </View>

      {/* Current Status Card */}
      <View style={[styles.card, { backgroundColor: isDarkMode ? colors.cardDark : '#FFF' }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: isDarkMode ? colors.textLight : '#2c3e50' }]}>
            Connection Status
          </Text>
          <Ionicons name={getStatusIcon()} size={24} color={getStatusColor()} />
        </View>

        {currentIp && (
          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, { color: isDarkMode ? '#999' : '#666' }]}>Current IP:</Text>
            <Text style={[styles.infoValue, { color: isDarkMode ? colors.textLight : '#2c3e50' }]}>
              {currentIp}
            </Text>
          </View>
        )}

        {serverInfo && (
          <>
            <View style={styles.infoRow}>
              <Text style={[styles.infoLabel, { color: isDarkMode ? '#999' : '#666' }]}>Server:</Text>
              <Text style={[styles.infoValue, { color: isDarkMode ? colors.textLight : '#2c3e50' }]}>
                {serverInfo.server?.hostname || 'Unknown'}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={[styles.infoLabel, { color: isDarkMode ? '#999' : '#666' }]}>Database:</Text>
              <Text style={[styles.infoValue, { color: serverInfo.database?.connected ? '#34C759' : '#FF3B30' }]}>
                {serverInfo.database?.connected ? 'Connected ✓' : 'Disconnected ✗'}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={[styles.infoLabel, { color: isDarkMode ? '#999' : '#666' }]}>Platform:</Text>
              <Text style={[styles.infoValue, { color: isDarkMode ? colors.textLight : '#2c3e50' }]}>
                {serverInfo.server?.platform || 'Unknown'}
              </Text>
            </View>
          </>
        )}

        <TouchableOpacity
          style={[styles.testButton, testing && styles.testButtonDisabled]}
          onPress={handleTestConnection}
          disabled={testing}
        >
          {testing ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <>
              <Ionicons name="wifi-outline" size={20} color="#FFF" />
              <Text style={styles.testButtonText}>Test Connection</Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      {/* Manual IP Configuration */}
      <View style={[styles.card, { backgroundColor: isDarkMode ? colors.cardDark : '#FFF' }]}>
        <Text style={[styles.cardTitle, { color: isDarkMode ? colors.textLight : '#2c3e50' }]}>
          Manual Configuration
        </Text>
        <Text style={[styles.cardDescription, { color: isDarkMode ? '#999' : '#666' }]}>
          If automatic detection fails, enter your server IP manually
        </Text>

        <TextInput
          style={[
            styles.input,
            {
              backgroundColor: isDarkMode ? '#2C2C2E' : '#F2F2F7',
              color: isDarkMode ? colors.textLight : '#000',
              borderColor: isDarkMode ? '#444' : '#E5E5EA',
            },
          ]}
          placeholder="e.g., 192.168.1.100 or localhost"
          placeholderTextColor={isDarkMode ? '#666' : '#999'}
          value={customIp}
          onChangeText={setCustomIp}
          autoCapitalize="none"
          autoCorrect={false}
        />

        <TouchableOpacity style={styles.setButton} onPress={handleSetCustomIp}>
          <Ionicons name="save-outline" size={20} color="#FFF" />
          <Text style={styles.setButtonText}>Set Custom IP</Text>
        </TouchableOpacity>
      </View>

      {/* Common IP Addresses */}
      <View style={[styles.card, { backgroundColor: isDarkMode ? colors.cardDark : '#FFF' }]}>
        <Text style={[styles.cardTitle, { color: isDarkMode ? colors.textLight : '#2c3e50' }]}>
          Common IP Addresses
        </Text>
        <Text style={[styles.cardDescription, { color: isDarkMode ? '#999' : '#666' }]}>
          Tap to quickly set a common IP address
        </Text>

        {[
          { label: 'Android Emulator', ip: '10.0.2.2' },
          { label: 'iOS Simulator', ip: 'localhost' },
          { label: 'Genymotion', ip: '10.0.3.2' },
          { label: 'Mobile Hotspot', ip: '192.168.43.1' },
        ].map((item, index) => (
          <TouchableOpacity
            key={index}
            style={[styles.ipButton, { backgroundColor: isDarkMode ? '#2C2C2E' : '#F2F2F7' }]}
            onPress={() => setCustomIp(item.ip)}
          >
            <Text style={[styles.ipButtonLabel, { color: isDarkMode ? colors.textLight : '#2c3e50' }]}>
              {item.label}
            </Text>
            <Text style={[styles.ipButtonValue, { color: isDarkMode ? '#999' : '#666' }]}>
              {item.ip}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Actions */}
      <View style={[styles.card, { backgroundColor: isDarkMode ? colors.cardDark : '#FFF' }]}>
        <Text style={[styles.cardTitle, { color: isDarkMode ? colors.textLight : '#2c3e50' }]}>
          Actions
        </Text>

        <TouchableOpacity style={styles.clearButton} onPress={handleClearCache}>
          <Ionicons name="trash-outline" size={20} color="#FF3B30" />
          <Text style={styles.clearButtonText}>Clear Cached IP</Text>
        </TouchableOpacity>
      </View>

      {/* Help Section */}
      <View style={[styles.card, { backgroundColor: isDarkMode ? colors.cardDark : '#FFF' }]}>
        <Text style={[styles.cardTitle, { color: isDarkMode ? colors.textLight : '#2c3e50' }]}>
          Troubleshooting Tips
        </Text>
        <View style={styles.tipsList}>
          <Text style={[styles.tip, { color: isDarkMode ? '#999' : '#666' }]}>
            • Ensure your server is running on port 5001
          </Text>
          <Text style={[styles.tip, { color: isDarkMode ? '#999' : '#666' }]}>
            • Check that your device and server are on the same WiFi network
          </Text>
          <Text style={[styles.tip, { color: isDarkMode ? '#999' : '#666' }]}>
            • Disable firewall or add exception for port 5001
          </Text>
          <Text style={[styles.tip, { color: isDarkMode ? '#999' : '#666' }]}>
            • Use 10.0.2.2 for Android Emulator
          </Text>
          <Text style={[styles.tip, { color: isDarkMode ? '#999' : '#666' }]}>
            • Use localhost for iOS Simulator
          </Text>
          <Text style={[styles.tip, { color: isDarkMode ? '#999' : '#666' }]}>
            • Check server console for your computer's IP address
          </Text>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 30,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFF',
    marginTop: 10,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#ecf0f1',
    marginTop: 5,
    textAlign: 'center',
  },
  card: {
    margin: 15,
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  cardDescription: {
    fontSize: 14,
    marginBottom: 15,
    lineHeight: 20,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  testButton: {
    backgroundColor: '#007AFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 15,
    borderRadius: 8,
    marginTop: 15,
  },
  testButtonDisabled: {
    opacity: 0.6,
  },
  testButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  input: {
    padding: 15,
    borderRadius: 8,
    fontSize: 16,
    borderWidth: 1,
    marginBottom: 15,
  },
  setButton: {
    backgroundColor: '#34C759',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 15,
    borderRadius: 8,
  },
  setButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  ipButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
  },
  ipButtonLabel: {
    fontSize: 15,
    fontWeight: '500',
  },
  ipButtonValue: {
    fontSize: 14,
    fontFamily: 'monospace',
  },
  clearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 15,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#FF3B30',
  },
  clearButtonText: {
    color: '#FF3B30',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  tipsList: {
    marginTop: 10,
  },
  tip: {
    fontSize: 14,
    lineHeight: 24,
  },
});

export default ServerConfigScreen;
