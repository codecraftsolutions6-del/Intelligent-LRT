import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Share } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import CrashLogger from '../../utils/crashLogger';

const CrashLogsScreen = ({ navigation }) => {
  const { colors, isDarkMode } = useTheme();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedLog, setExpandedLog] = useState(null);

  useEffect(() => {
    loadLogs();
  }, []);

  const loadLogs = async () => {
    setLoading(true);
    const crashLogs = await CrashLogger.getCrashLogs();
    setLogs(crashLogs);
    setLoading(false);
  };

  const handleClearLogs = () => {
    Alert.alert(
      'Clear Crash Logs',
      'Are you sure you want to clear all crash logs?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            await CrashLogger.clearCrashLogs();
            setLogs([]);
            Alert.alert('Success', 'Crash logs cleared');
          },
        },
      ]
    );
  };

  const handleExportLogs = async () => {
    try {
      const exportedLogs = await CrashLogger.exportCrashLogs();
      await Share.share({
        message: exportedLogs,
        title: 'Crash Logs Export',
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to export crash logs');
    }
  };

  const toggleExpand = (index) => {
    setExpandedLog(expandedLog === index ? null : index);
  };

  const formatDate = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleString();
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.card }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Crash Logs</Text>
        <View style={styles.headerRight}>
          <TouchableOpacity onPress={loadLogs} style={styles.iconButton}>
            <Ionicons name="refresh" size={24} color={colors.primary} />
          </TouchableOpacity>
          {logs.length > 0 && (
            <>
              <TouchableOpacity onPress={handleExportLogs} style={styles.iconButton}>
                <Ionicons name="share-outline" size={24} color={colors.primary} />
              </TouchableOpacity>
              <TouchableOpacity onPress={handleClearLogs} style={styles.iconButton}>
                <Ionicons name="trash-outline" size={24} color="#FF3B30" />
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>

      {/* Stats */}
      <View style={[styles.statsContainer, { backgroundColor: colors.card }]}>
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: colors.text }]}>{logs.length}</Text>
          <Text style={[styles.statLabel, { color: colors.subtext }]}>Total Crashes</Text>
        </View>
        {logs.length > 0 && (
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: colors.text }]}>
              {formatDate(logs[0].timestamp).split(',')[0]}
            </Text>
            <Text style={[styles.statLabel, { color: colors.subtext }]}>Last Crash</Text>
          </View>
        )}
      </View>

      {/* Logs List */}
      <ScrollView style={styles.logsList}>
        {loading ? (
          <Text style={[styles.emptyText, { color: colors.text }]}>Loading...</Text>
        ) : logs.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="checkmark-circle-outline" size={64} color="#4CAF50" />
            <Text style={[styles.emptyText, { color: colors.text }]}>No crashes logged!</Text>
            <Text style={[styles.emptySubtext, { color: colors.subtext }]}>
              The app is running smoothly
            </Text>
          </View>
        ) : (
          logs.map((log, index) => (
            <View key={index} style={[styles.logCard, { backgroundColor: colors.card }]}>
              <TouchableOpacity
                style={styles.logHeader}
                onPress={() => toggleExpand(index)}
              >
                <View style={styles.logHeaderLeft}>
                  <Ionicons name="bug-outline" size={20} color="#FF3B30" />
                  <View style={styles.logHeaderText}>
                    <Text style={[styles.logError, { color: colors.text }]} numberOfLines={1}>
                      {log.error.name}: {log.error.message}
                    </Text>
                    <Text style={[styles.logTime, { color: colors.subtext }]}>
                      {formatDate(log.timestamp)}
                    </Text>
                  </View>
                </View>
                <Ionicons
                  name={expandedLog === index ? 'chevron-up' : 'chevron-down'}
                  size={20}
                  color={colors.text}
                />
              </TouchableOpacity>

              {expandedLog === index && (
                <View style={styles.logDetails}>
                  <Text style={[styles.detailsTitle, { color: colors.text }]}>Stack Trace:</Text>
                  <ScrollView style={[styles.stackScroll, { backgroundColor: isDarkMode ? '#1a1a1a' : '#f5f5f5' }]}>
                    <Text style={[styles.stackText, { color: colors.text }]}>
                      {log.error.stack}
                    </Text>
                  </ScrollView>

                  {log.errorInfo?.componentStack && (
                    <>
                      <Text style={[styles.detailsTitle, { color: colors.text, marginTop: 10 }]}>
                        Component Stack:
                      </Text>
                      <ScrollView style={[styles.stackScroll, { backgroundColor: isDarkMode ? '#1a1a1a' : '#f5f5f5' }]}>
                        <Text style={[styles.stackText, { color: colors.text }]}>
                          {log.errorInfo.componentStack}
                        </Text>
                      </ScrollView>
                    </>
                  )}
                </View>
              )}
            </View>
          ))
        )}
      </ScrollView>
    </View>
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
    padding: 16,
    elevation: 2,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    flex: 1,
    marginLeft: 8,
  },
  headerRight: {
    flexDirection: 'row',
  },
  iconButton: {
    padding: 8,
    marginLeft: 8,
  },
  statsContainer: {
    flexDirection: 'row',
    padding: 16,
    justifyContent: 'space-around',
    marginBottom: 8,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  statLabel: {
    fontSize: 12,
    marginTop: 4,
  },
  logsList: {
    flex: 1,
    padding: 16,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    marginTop: 8,
  },
  logCard: {
    borderRadius: 8,
    marginBottom: 12,
    elevation: 2,
    overflow: 'hidden',
  },
  logHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
  },
  logHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  logHeaderText: {
    marginLeft: 12,
    flex: 1,
  },
  logError: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  logTime: {
    fontSize: 12,
  },
  logDetails: {
    padding: 12,
    paddingTop: 0,
  },
  detailsTitle: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 8,
  },
  stackScroll: {
    maxHeight: 200,
    borderRadius: 4,
    padding: 8,
  },
  stackText: {
    fontSize: 10,
    fontFamily: 'monospace',
  },
});

export default CrashLogsScreen;
