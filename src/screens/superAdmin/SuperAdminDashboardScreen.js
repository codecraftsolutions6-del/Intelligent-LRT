import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';

const SuperAdminDashboardScreen = ({ navigation }) => {
  const { colors: theme } = useTheme();

  const menuItems = [
    {
      title: 'Manage Trains & Drivers',
      icon: 'train-outline',
      screen: 'Train Management',
      description: 'Add new trains and assign drivers (admins).'
    },
    {
      title: 'Manage Notices & Delays',
      icon: 'megaphone-outline',
      screen: 'Notice Management',
      description: 'Create special notices and manage train delays.'
    },
    {
      title: 'Server Configuration',
      icon: 'server-outline',
      screen: 'ServerConfig',
      description: 'Test and configure backend server connection.'
    },
    {
      title: 'Crash Logs (Dev)',
      icon: 'bug-outline',
      screen: 'CrashLogs',
      description: 'View app crash logs for debugging.'
    },
  ];

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.headerContainer}>
        <Text style={[styles.header, { color: theme.text }]}>Super Admin Dashboard</Text>
        <Text style={[styles.subHeader, { color: theme.subtext }]}>System-wide management and controls</Text>
      </View>
      {menuItems.map((item, index) => (
        <TouchableOpacity
          key={index}
          style={[styles.card, { backgroundColor: theme.cardBackground }]}
          onPress={() => navigation.navigate(item.screen)}
        >
          <Ionicons name={item.icon} size={40} color={theme.primary} style={styles.cardIcon} />
          <View style={styles.cardContent}>
            <Text style={[styles.cardTitle, { color: theme.text }]}>{item.title}</Text>
            <Text style={[styles.cardDescription, { color: theme.subtext }]}>{item.description}</Text>
          </View>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerContainer: {
    padding: 20,
  },
  header: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  subHeader: {
    fontSize: 16,
    marginTop: 5,
  },
  card: {
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 15,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  cardIcon: {
    marginRight: 20,
  },
  cardContent: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  cardDescription: {
    fontSize: 14,
  },
});

export default SuperAdminDashboardScreen;
