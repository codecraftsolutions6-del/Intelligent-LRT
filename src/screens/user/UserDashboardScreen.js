import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import axios from 'axios';
import { getServerBaseUrl } from '../../config/apiConfig';

const UserDashboardScreen = ({ navigation }) => {
  const { colors, isDarkMode } = useTheme();
  const [upcomingTrains, setUpcomingTrains] = useState([]);
  const [recentTickets, setRecentTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  
  const fetchData = async () => {
    try {
      const baseUrl = await getServerBaseUrl();
      const routesResponse = await axios.get(`${baseUrl}/api/trains/routes`, { timeout: 5000 });
      const trainSchedule = routesResponse.data;
      
      // Get current time
      const now = new Date();
      const currentHour = now.getHours();
      const currentMinute = now.getMinutes();
      
      // Filter trains that are coming up in the next few hours
      const filteredTrains = trainSchedule
        .filter(train => {
          // Parse train departure time
          const [time, period] = train.departureTime.split(' ');
          let [hour, minute] = time.split(':');
          hour = parseInt(hour);
          minute = parseInt(minute);
          
          // Convert to 24-hour format
          if (period === 'PM' && hour !== 12) {
            hour += 12;
          } else if (period === 'AM' && hour === 12) {
            hour = 0;
          }
          
          // Calculate if train is upcoming
          if (hour > currentHour || (hour === currentHour && minute > currentMinute)) {
            const hourDiff = hour - currentHour;
            if (hourDiff < 5) { // Show trains in the next 5 hours
              return true;
            }
          }
          return false;
        })
        .slice(0, 5); // Show up to 5 upcoming trains
      
      const formattedTrains = filteredTrains.map((train, index) => ({
        id: `${train.trainCode}-${index}`,
        name: `${train.trainType === 'I' ? 'Intercity' : train.trainType === 'E' ? 'Express' : 'Slow'} ${train.trainCode}`,
        from: train.from,
        to: train.to,
        time: train.departureTime,
        platform: String(Math.floor(Math.random() * 5) + 1), // Random platform for demo
      }));
      
      setUpcomingTrains(formattedTrains);
      
      // For now, keep tickets as demo data since we don't have a tickets backend yet
      setRecentTickets([
        { id: 'T1001', routeFrom: 'Ragama', routeTo: 'Pettah', date: 'July 15, 2025', status: 'Used' },
        { id: 'T1002', routeFrom: 'Kiribathgoda', routeTo: 'Kirulapona', date: 'July 18, 2025', status: 'Active' },
        { id: 'T1003', routeFrom: 'Ragama', routeTo: 'Bambalapitiya', date: 'July 20, 2025', status: 'Active' },
      ]);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      
      // Fallback to mock data when server is unavailable
      const now = new Date();
      const currentHour = now.getHours();
      
      // Generate mock upcoming trains
      const mockTrains = [
        { id: '1', name: 'Express 101', from: 'Central Station', to: 'North Terminal', time: `${(currentHour + 1) % 12 || 12}:15 ${currentHour + 1 >= 12 ? 'PM' : 'AM'}`, platform: '2' },
        { id: '2', name: 'Intercity 205', from: 'East Hub', to: 'West Junction', time: `${(currentHour + 1) % 12 || 12}:45 ${currentHour + 1 >= 12 ? 'PM' : 'AM'}`, platform: '4' },
        { id: '3', name: 'Slow 312', from: 'South Point', to: 'Airport Link', time: `${(currentHour + 2) % 12 || 12}:20 ${currentHour + 2 >= 12 ? 'PM' : 'AM'}`, platform: '1' },
        { id: '4', name: 'Express 118', from: 'University Station', to: 'Business District', time: `${(currentHour + 2) % 12 || 12}:50 ${currentHour + 2 >= 12 ? 'PM' : 'AM'}`, platform: '3' },
        { id: '5', name: 'Intercity 421', from: 'Central Station', to: 'Airport Link', time: `${(currentHour + 3) % 12 || 12}:30 ${currentHour + 3 >= 12 ? 'PM' : 'AM'}`, platform: '5' },
      ];
      
      setUpcomingTrains(mockTrains);
      setRecentTickets([
        { id: 'T1001', routeFrom: 'Ragama', routeTo: 'Pettah', date: 'Oct 20, 2025', status: 'Used' },
        { id: 'T1002', routeFrom: 'Kiribathgoda', routeTo: 'Kirulapona', date: 'Oct 22, 2025', status: 'Active' },
        { id: 'T1003', routeFrom: 'Ragama', routeTo: 'Bambalapitiya', date: 'Oct 24, 2025', status: 'Active' },
      ]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };
  
  useEffect(() => {
    fetchData();
  }, []);
  
  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: isDarkMode ? colors.backgroundDark : colors.backgroundLight, justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={{ color: isDarkMode ? colors.textLight : colors.textDark, marginTop: 10 }}>Loading...</Text>
      </View>
    );
  }
  
  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: isDarkMode ? colors.backgroundDark : colors.backgroundLight }]}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />
      }
    >
      <View style={[styles.header, { backgroundColor: isDarkMode ? colors.headerBackground : '#2c3e50' }]}>
        <Text style={styles.headerTitle}>Welcome to LRT</Text>
        <Text style={styles.headerSubtitle}>Your smart transit companion</Text>
      </View>

      <View style={[styles.quickActions, { backgroundColor: isDarkMode ? colors.cardDark : '#fff' }]}>
        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => navigation.navigate('Tickets')}
        >
          <Ionicons name="ticket" size={24} color={isDarkMode ? colors.textLight : '#2c3e50'} />
          <Text style={[styles.actionText, { color: isDarkMode ? colors.textLight : '#2c3e50' }]}>Buy Ticket</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => navigation.navigate('Live Tracking')}
        >
          <Ionicons name="location" size={24} color={isDarkMode ? colors.textLight : '#2c3e50'} />
          <Text style={[styles.actionText, { color: isDarkMode ? colors.textLight : '#2c3e50' }]}>Track Train</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton}>
          <Ionicons name="time" size={24} color={isDarkMode ? colors.textLight : '#2c3e50'} />
          <Text style={[styles.actionText, { color: isDarkMode ? colors.textLight : '#2c3e50' }]}>Schedules</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: isDarkMode ? colors.textLight : '#2c3e50' }]}>Upcoming Trains</Text>
          <TouchableOpacity>
            <Text style={styles.sectionLink}>View All</Text>
          </TouchableOpacity>
        </View>
        
        {(upcomingTrains || []).map((train) => (
          <View key={train.id} style={[styles.trainCard, { backgroundColor: isDarkMode ? colors.cardDark : '#fff' }]}>
            <View style={styles.trainHeader}>
              <Text style={[styles.trainName, { color: isDarkMode ? colors.textLight : '#2c3e50' }]}>{train.name}</Text>
              <Text style={[styles.trainTime, { color: isDarkMode ? '#ff6b6b' : '#e74c3c' }]}>{train.time}</Text>
            </View>
            <View style={styles.trainRoute}>
              <Text style={[styles.trainRouteText, { color: isDarkMode ? colors.textLight : '#34495e' }]}>{train.from} <Text>→</Text> {train.to}</Text>
            </View>
            <View style={styles.trainFooter}>
              <Text style={[styles.platformLabel, { backgroundColor: isDarkMode ? '#2c3e50' : '#ecf0f1', color: isDarkMode ? '#ecf0f1' : '#2c3e50' }]}>Platform {train.platform}</Text>
              <TouchableOpacity 
                style={[styles.trackButton, { backgroundColor: isDarkMode ? colors.primary : '#3498db' }]} 
                onPress={() => navigation.navigate('Live Tracking')}
              >
                <Text style={styles.trackButtonText}>Track</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: isDarkMode ? colors.textLight : '#2c3e50' }]}>Recent Tickets</Text>
          <TouchableOpacity>
            <Text style={styles.sectionLink}>View All</Text>
          </TouchableOpacity>
        </View>
        
        {(recentTickets || []).map((ticket) => (
          <View key={ticket.id} style={[styles.ticketCard, { backgroundColor: isDarkMode ? colors.cardDark : '#fff' }]}>
            <View style={styles.ticketHeader}>
              <Text style={[styles.ticketId, { color: isDarkMode ? colors.textLight : '#2c3e50' }]}>Ticket #{ticket.id}</Text>
              <Text style={[
                styles.ticketStatus, 
                ticket.status === 'Active' ? styles.activeStatus : styles.usedStatus
              ]}>
                {ticket.status}
              </Text>
            </View>
            <Text style={[styles.ticketRoute, { color: isDarkMode ? colors.textLight : '#2c3e50' }]}>{ticket.routeFrom} <Text>→</Text> {ticket.routeTo}</Text>
            <Text style={[styles.ticketDate, { color: isDarkMode ? '#a0a0a0' : '#7f8c8d' }]}>{ticket.date}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 20,
    backgroundColor: '#2c3e50',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#ecf0f1',
    marginTop: 5,
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 15,
    backgroundColor: '#fff',
    borderRadius: 10,
    margin: 15,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  actionButton: {
    alignItems: 'center',
    padding: 10,
  },
  actionText: {
    marginTop: 5,
    color: '#2c3e50',
  },
  section: {
    margin: 15,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  sectionLink: {
    color: '#3498db',
  },
  trainCard: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  trainHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  trainName: {
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  trainTime: {
    fontWeight: 'bold',
    color: '#e74c3c',
  },
  trainRoute: {
    marginBottom: 10,
  },
  trainRouteText: {
    fontSize: 14,
    color: '#34495e',
  },
  trainFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  platformLabel: {
    backgroundColor: '#ecf0f1',
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 5,
    fontSize: 12,
  },
  trackButton: {
    backgroundColor: '#3498db',
    paddingVertical: 5,
    paddingHorizontal: 15,
    borderRadius: 5,
  },
  trackButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  ticketCard: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  ticketHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  ticketId: {
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  ticketStatus: {
    fontWeight: 'bold',
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: 5,
    fontSize: 12,
  },
  activeStatus: {
    color: '#27ae60',
    backgroundColor: '#e9f7ef',
  },
  usedStatus: {
    color: '#7f8c8d',
    backgroundColor: '#ecf0f1',
  },
  ticketRoute: {
    marginBottom: 5,
    fontSize: 16,
  },
  ticketDate: {
    color: '#7f8c8d',
    fontSize: 12,
  },
});

export default UserDashboardScreen;
