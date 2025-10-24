import React, { useState, useEffect } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, SafeAreaView, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import QRCode from 'react-native-qrcode-svg';
import { Picker } from '@react-native-picker/picker';
import axios from 'axios';
import { getApiBaseUrl } from '../../config/apiConfig';

const UserTicketScreen = () => {
  
  const { colors, isDarkMode } = useTheme();
  const [activeTab, setActiveTab] = useState('buy');

  // Form state
  const [fromStation, setFromStation] = useState('');
  const [toStation, setToStation] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [passengers, setPassengers] = useState('1');
  const [selectedTrain, setSelectedTrain] = useState(null);

  // Data from API
  const [stations, setStations] = useState([]);
  const [availableTrains, setAvailableTrains] = useState([]);
  const [calculatedPrice, setCalculatedPrice] = useState('0.00');

  // UI State
  const [loadingStations, setLoadingStations] = useState(true);
  const [loadingTrains, setLoadingTrains] = useState(false);
  const [loadingPrice, setLoadingPrice] = useState(false);
  
  // User's tickets (local)
  const [tickets, setTickets] = useState([]);

  // 1. Fetch all stations on component mount
  useEffect(() => {
    const fetchStations = async () => {
      try {
        // Get the API base URL - this will ensure we have a tested connection
        const apiBaseUrl = await getApiBaseUrl();
        const response = await axios.get(`${apiBaseUrl}/stations`, { timeout: 5000 });
        setStations(response.data);
      } catch (error) {
        console.error('Fetch stations error:', error);
        
        // Fallback to mock stations when server is unavailable
        const mockStations = [
          { id: 1, name: 'Central Station', code: 'CS' },
          { id: 2, name: 'North Terminal', code: 'NT' },
          { id: 3, name: 'South Point', code: 'SP' },
          { id: 4, name: 'East Hub', code: 'EH' },
          { id: 5, name: 'West Junction', code: 'WJ' },
          { id: 6, name: 'Airport Link', code: 'AL' },
          { id: 7, name: 'University Station', code: 'US' },
          { id: 8, name: 'Business District', code: 'BD' },
        ];
        setStations(mockStations);
      } finally {
        setLoadingStations(false);
      }
    };
    fetchStations();
  }, []);

  // 2. Find available trains when route changes
  useEffect(() => {
    const findTrains = async () => {
      if (!fromStation || !toStation || fromStation === toStation) {
        setAvailableTrains([]);
        return;
      }
      setLoadingTrains(true);
      setAvailableTrains([]);
      setSelectedTrain(null);
      try {
        // Get the API base URL - this will ensure we have a tested connection
        const apiBaseUrl = await getApiBaseUrl();
        const response = await axios.post(`${apiBaseUrl}/find`, { fromStation, toStation });
        const sortedTrains = response.data.sort((a, b) => {
            const parseTime = t => {
              const [time, mod] = t.departureTime.split(' ');
              let [h, m] = time.split(':').map(Number);
              if (mod === 'PM' && h !== 12) h += 12;
              if (mod === 'AM' && h === 12) h = 0;
              return h * 60 + m;
            };
            return parseTime(a) - parseTime(b);
          });
        setAvailableTrains(sortedTrains);
        if (sortedTrains.length === 0) {
            Alert.alert('No Trains', 'No trains were found for the selected route.');
        }
      } catch (error) {
        Alert.alert('Network Error', 'Could not find available trains.');
        console.error('Find trains error:', error);
      } finally {
        setLoadingTrains(false);
      }
    };

    findTrains();
  }, [fromStation, toStation]);

  // 3. Calculate fare when train or passengers change
  useEffect(() => {
    const getFare = async () => {
      if (!fromStation || !toStation || !selectedTrain || !passengers) {
        setCalculatedPrice('0.00');
        return;
      }
      setLoadingPrice(true);
      try {
        // Get the API base URL - this will ensure we have a tested connection
        const apiBaseUrl = await getApiBaseUrl();
        const response = await axios.post(`${apiBaseUrl}/fare`, {
          fromStation,
          toStation,
          trainType: selectedTrain.trainType,
        });
        const passengerCount = parseInt(passengers, 10) || 1;
        const finalPrice = (parseFloat(response.data.fare) * passengerCount).toFixed(2);
        setCalculatedPrice(finalPrice);
      } catch (error) {
        Alert.alert('Network Error', 'Could not calculate the fare.');
        console.error('Fare calculation error:', error);
        setCalculatedPrice('0.00');
      } finally {
        setLoadingPrice(false);
      }
    };

    getFare();
  }, [fromStation, toStation, selectedTrain, passengers]);

  // Handle station selection and reset dependent state
  const handleFromStationChange = (value) => {
    setFromStation(value);
    setSelectedTrain(null);
    setAvailableTrains([]);
    setCalculatedPrice('0.00');
  };

  const handleToStationChange = (value) => {
    setToStation(value);
    setSelectedTrain(null);
    setAvailableTrains([]);
    setCalculatedPrice('0.00');
  };

  const handleTrainChange = (value) => {
    if (value) {
      setSelectedTrain(JSON.parse(value));
    } else {
      setSelectedTrain(null);
    }
    setCalculatedPrice('0.00');
  };

  const handleBuyTicket = () => {
    if (!fromStation || !toStation || !selectedTrain || !date || loadingPrice || calculatedPrice === '0.00') {
      Alert.alert('Missing Information', 'Please complete your selection and wait for the final price.');
      return;
    }

    const newTicket = {
      id: `T${Date.now()}`,
      trainCode: selectedTrain.trainCode,
      trainType: selectedTrain.trainType,
      from: fromStation,
      to: toStation,
      date: date,
      time: selectedTrain.departureTime,
      passengers: parseInt(passengers, 10) || 1,
      price: parseFloat(calculatedPrice),
      status: 'Upcoming',
      qrData: JSON.stringify({
        ticketId: `T${Date.now()}`,
        from: fromStation,
        to: toStation,
        train: selectedTrain.trainCode,
        passengers: parseInt(passengers, 10) || 1,
        price: parseFloat(calculatedPrice),
      }),
    };

    setTickets([newTicket, ...tickets]);
    Alert.alert('Success', `Ticket purchased successfully for LKR ${calculatedPrice}!`);

    // Reset form
    setFromStation('');
    setToStation('');
    setSelectedTrain(null);
    setAvailableTrains([]);
    setCalculatedPrice('0.00');
    setDate(new Date().toISOString().split('T')[0]);
    setPassengers('1');
    
    setActiveTab('tickets');
  };

  const renderBuyTab = () => (
    <ScrollView contentContainerStyle={styles.scrollContainer}>
      <View style={styles.tabContent}>
        <Text style={[styles.sectionTitle, { color: isDarkMode ? colors.textLight : '#2c3e50' }]}>Sri Lanka LRT Train Tickets</Text>

        {loadingStations ? (
          <ActivityIndicator size="large" color={colors.primary} style={{ marginVertical: 20 }} />
        ) : (
          <>
            {/* Direction Toggle (Up & Down) */}
            <Text style={[styles.formLabel, { color: isDarkMode ? colors.textLight : '#2c3e50' }]}>Direction</Text>
            <View style={styles.directionToggleContainer}>
              <TouchableOpacity 
                style={[styles.upDownButton, fromStation === 'Ragama' ? styles.activeDirection : null]}
                onPress={() => {
                  handleFromStationChange('Ragama');
                  handleToStationChange('Kirulapona');
                }}
              >
                <Text style={[styles.directionText, fromStation === 'Ragama' ? styles.activeDirectionText : null]}>Up</Text>
                <Text style={[styles.routeSubText, fromStation === 'Ragama' ? styles.activeDirectionText : null]}>Ragama → Kirulapona</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.upDownButton, fromStation === 'Kirulapona' ? styles.activeDirection : null]}
                onPress={() => {
                  handleFromStationChange('Kirulapona');
                  handleToStationChange('Ragama');
                }}
              >
                <Text style={[styles.directionText, fromStation === 'Kirulapona' ? styles.activeDirectionText : null]}>Down</Text>
                <Text style={[styles.routeSubText, fromStation === 'Kirulapona' ? styles.activeDirectionText : null]}>Kirulapona → Ragama</Text>
              </TouchableOpacity>
            </View>

            {/* From Station Picker */}
            <Text style={[styles.formLabel, { color: isDarkMode ? colors.textLight : '#2c3e50' }]}>From Station</Text>
            <View style={[styles.pickerContainer, { backgroundColor: isDarkMode ? colors.cardDark : '#fff', borderColor: isDarkMode ? colors.borderDark : '#ddd' }]}>
              <Picker
                selectedValue={fromStation}
                onValueChange={handleFromStationChange}
                style={[styles.picker, { color: isDarkMode ? '#fff' : '#000' }]}
                dropdownIconColor={isDarkMode ? '#fff' : '#000'}
                mode="dropdown"
              >
                <Picker.Item label="Select a starting station" value="" />
                {(stations || []).map((station) => (
                  <Picker.Item key={station} label={station} value={station} />
                ))}
              </Picker>
            </View>

            {/* To Station Picker */}
            <Text style={[styles.formLabel, { color: isDarkMode ? colors.textLight : '#2c3e50' }]}>To Station</Text>
            <View style={[styles.pickerContainer, { backgroundColor: isDarkMode ? colors.cardDark : '#fff', borderColor: isDarkMode ? colors.borderDark : '#ddd' }]}>
              <Picker
                selectedValue={toStation}
                onValueChange={handleToStationChange}
                style={[styles.picker, { color: isDarkMode ? '#fff' : '#000' }]}
                dropdownIconColor={isDarkMode ? '#fff' : '#000'}
                mode="dropdown"
                enabled={!!fromStation}
              >
                <Picker.Item label="Select a destination" value="" />
                {(stations || []).filter(s => s !== fromStation).map((station) => (
                  <Picker.Item key={station} label={station} value={station} />
                ))}
              </Picker>
            </View>
          </>
        )}

        {/* Date Picker */}
        <Text style={[styles.formLabel, { color: isDarkMode ? colors.textLight : '#2c3e50' }]}>Date</Text>
        <TextInput
          style={[styles.input, { backgroundColor: isDarkMode ? colors.cardDark : '#fff', borderColor: isDarkMode ? colors.borderDark : '#ddd', color: isDarkMode ? colors.textLight : '#2c3e50' }]}
          value={date}
          onChangeText={setDate}
          placeholder="YYYY-MM-DD"
          placeholderTextColor={isDarkMode ? colors.textLightSecondary : '#999'}
        />
        
        {/* Number of Passengers */}
        <Text style={[styles.formLabel, { color: isDarkMode ? colors.textLight : '#2c3e50' }]}>Number of Passengers</Text>
        <View style={[styles.pickerContainer, { backgroundColor: isDarkMode ? colors.cardDark : '#fff', borderColor: isDarkMode ? colors.borderDark : '#ddd' }]}>
          <Picker
            selectedValue={passengers}
            onValueChange={(itemValue) => setPassengers(itemValue)}
            style={[styles.picker, { color: isDarkMode ? '#fff' : '#000' }]}
            dropdownIconColor={isDarkMode ? '#fff' : '#000'}
            mode="dropdown"
          >
            {[1, 2, 3, 4, 5].map((num) => (
              <Picker.Item key={num} label={num.toString()} value={num.toString()} />
            ))}
          </Picker>
        </View>
        
        {loadingTrains ? (
          <ActivityIndicator size="large" color={colors.primary} style={{ marginVertical: 20 }}/>
        ) : (
          availableTrains.length > 0 && (
            <View>
              <Text style={[styles.formLabel, { color: isDarkMode ? colors.textLight : '#2c3e50' }]}>Available Trains</Text>
              <View style={styles.trainListContainer}>
                {(availableTrains || []).map((train) => (
                  <TouchableOpacity
                    key={train._id}
                    style={[
                      styles.trainItem,
                      { backgroundColor: isDarkMode ? colors.cardDark : '#fff' },
                      selectedTrain?._id === train._id && styles.selectedTrain
                    ]}
                    onPress={() => handleTrainChange(JSON.stringify(train))}
                  >
                    <View style={styles.trainItemHeader}>
                      <View style={styles.trainTypeBadge}>
                        <Text style={styles.trainTypeBadgeText}>{train.trainType}</Text>
                      </View>
                      <View style={styles.trainInfoTime}>
                        <Text style={[styles.trainCode, { color: isDarkMode ? '#FFFFFF' : '#2c3e50' }]}>{train.trainCode}</Text>
                        <Text style={[styles.trainTime, { color: isDarkMode ? '#E0E0E0' : '#7f8c8d' }]}>{train.departureTime}</Text>
                      </View>
                    </View>
                    <View style={styles.trainItemBody}>
                      <Text style={[styles.trainRoute, { color: isDarkMode ? '#E0E0E0' : '#34495e' }]}>
                        {train.from} <Ionicons name="arrow-forward" size={14} /> {train.to}
                      </Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )
        )}

        {selectedTrain && (
          <View style={[styles.priceContainer, { backgroundColor: isDarkMode ? colors.cardDark : '#f0f4f7' }]}>
            <Text style={[styles.priceLabel, { color: isDarkMode ? colors.textLight : '#2c3e50' }]}>Total Price:</Text>
            {loadingPrice ? (
              <ActivityIndicator size="small" color={colors.primary} />
            ) : (
              <Text style={[styles.priceValue, { color: isDarkMode ? colors.primary : '#27ae60' }]}>LKR {calculatedPrice}</Text>
            )}
          </View>
        )}

        <TouchableOpacity style={[styles.buyButton, { backgroundColor: colors.primary }]} onPress={handleBuyTicket}>
          <Text style={styles.buyButtonText}>Buy Ticket</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );

  const renderTicketsTab = () => (
    <ScrollView contentContainerStyle={styles.scrollContainer}>
      <View style={styles.tabContent}>
        {tickets.length === 0 ? (
          <Text style={{ color: colors.text, textAlign: 'center', marginTop: 20 }}>No tickets purchased yet.</Text>
        ) : (
          (tickets || []).map((ticket) => (
            <View key={ticket.id} style={[styles.ticketCard, { backgroundColor: isDarkMode ? colors.cardDark : '#fff' }]}>
              <View style={styles.ticketHeader}>
                <Text style={[styles.ticketTrain, { color: isDarkMode ? colors.textLight : '#2c3e50' }]}>{ticket.trainType} - {ticket.trainCode}</Text>
                <Text style={[styles.ticketStatus, { color: ticket.status === 'Active' ? '#27ae60' : '#e67e22' }]}>{ticket.status}</Text>
              </View>
              <View style={styles.ticketBody}>
                <View style={styles.ticketRoute}>
                  <Text style={[styles.station, { color: isDarkMode ? colors.textLight : '#2c3e50' }]}>{ticket.from}</Text>
                  <Ionicons name="arrow-forward-circle" size={24} color={isDarkMode ? colors.primary : '#3498db'} style={styles.arrowIcon} />
                  <Text style={[styles.station, { color: isDarkMode ? colors.textLight : '#2c3e50' }]}>{ticket.to}</Text>
                </View>
                <View style={styles.ticketDetails}>
                  <Text style={[styles.detailText, { color: isDarkMode ? colors.textLightSecondary : '#7f8c8d' }]}>Date: {ticket.date} at {ticket.time}</Text>
                  <Text style={[styles.detailText, { color: isDarkMode ? colors.textLightSecondary : '#7f8c8d' }]}>Passengers: {ticket.passengers}</Text>
                </View>
              </View>
              <View style={styles.ticketFooter}>
                <Text style={[styles.ticketPrice, { color: isDarkMode ? colors.primary : '#27ae60' }]}>LKR {ticket.price.toFixed(2)}</Text>
                <View style={styles.qrCodeContainer}>
                  <QRCode
                    value={ticket.qrData}
                    size={80}
                    backgroundColor={isDarkMode ? colors.cardDark : '#fff'}
                    color={isDarkMode ? '#fff' : '#000'}
                  />
                </View>
              </View>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: isDarkMode ? colors.backgroundDark : '#f0f4f7' }]}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <View style={styles.header}>
          <Text style={[styles.headerTitle, { color: isDarkMode ? colors.textLight : '#1a2533' }]}>Buy & Manage Tickets</Text>
        </View>

        <View style={styles.tabBar}>
          <TouchableOpacity
            style={[styles.tabItem, activeTab === 'buy' && styles.activeTab, { borderBottomColor: activeTab === 'buy' ? colors.primary : 'transparent' }]}
            onPress={() => setActiveTab('buy')}
          >
            <Ionicons name="cart-outline" size={24} color={activeTab === 'buy' ? colors.primary : (isDarkMode ? colors.textLightSecondary : '#7f8c8d')} />
            <Text style={[styles.tabText, { color: activeTab === 'buy' ? colors.primary : (isDarkMode ? colors.textLightSecondary : '#7f8c8d') }]}>Buy Ticket</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tabItem, activeTab === 'tickets' && styles.activeTab, { borderBottomColor: activeTab === 'tickets' ? colors.primary : 'transparent' }]}
            onPress={() => setActiveTab('tickets')}
          >
            <Ionicons name="ticket-outline" size={24} color={activeTab === 'tickets' ? colors.primary : (isDarkMode ? colors.textLightSecondary : '#7f8c8d')} />
            <Text style={[styles.tabText, { color: activeTab === 'tickets' ? colors.primary : (isDarkMode ? colors.textLightSecondary : '#7f8c8d') }]}>My Tickets</Text>
          </TouchableOpacity>
        </View>

        {activeTab === 'buy' ? renderBuyTab() : renderTicketsTab()}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  directionToggleContainer: {
    flexDirection: 'row',
    marginBottom: 15,
    borderRadius: 8,
    overflow: 'hidden',
  },
  upDownButton: {
    flex: 1,
    padding: 12,
    backgroundColor: '#f0f0f0',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  activeDirection: {
    backgroundColor: '#007bff',
    borderColor: '#0056b3',
  },
  directionText: {
    fontWeight: 'bold',
    fontSize: 16,
    color: '#555',
  },
  routeSubText: {
    fontSize: 12,
    color: '#777',
    marginTop: 4,
  },
  activeDirectionText: {
    color: '#fff',
  },
  container: {
    flex: 1,
  },
  scrollContainer: {
    paddingBottom: 20,
  },
  header: {
    padding: 20,
    paddingTop: 40,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  tabBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  tabItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    // Active tab style is handled by borderBottomColor in the component
  },
  tabText: {
    marginLeft: 8,
    fontSize: 16,
    fontWeight: '600',
  },
  tabContent: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  formLabel: {
    fontSize: 16,
    marginBottom: 8,
    fontWeight: '500',
  },
  pickerContainer: {
    borderWidth: 1,
    borderRadius: 8,
    marginBottom: 20,
    justifyContent: 'center',
  },
  picker: {
    height: 50,
    width: '100%',
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 15,
    fontSize: 16,
    marginBottom: 20,
  },
  trainListContainer: {
    marginTop: 10,
  },
  trainItem: {
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    elevation: 2,
  },
  selectedTrain: {
    borderColor: '#007AFF',
    borderWidth: 2,
  },
  trainItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  directionContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
  },
  directionButton: {
    flex: 1,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginHorizontal: 5,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  directionButtonActive: {
    borderColor: '#007AFF',
    borderWidth: 2,
  },
  directionButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  directionSubText: {
    fontSize: 12,
    marginTop: 4,
  },
  priceLabel: {
    fontSize: 18,
    fontWeight: '600',
  },
  priceValue: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  buyButton: {
    padding: 18,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 20,
  },
  buyButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  ticketCard: {
    borderRadius: 12,
    marginBottom: 20,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  ticketHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  ticketTrain: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  ticketStatus: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
  },
  ticketStatusText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 12,
  },
  ticketBody: {
    marginBottom: 16,
  },
  ticketRoute: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  stationInfo: {
    alignItems: 'center',
  },
  stationLabel: {
    fontSize: 12,
    marginBottom: 4,
  },
  stationName: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  arrowIcon: {
    marginHorizontal: 10,
  },
  ticketDetails: {
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: 12,
    marginTop: 12,
  },
  detailText: {
    fontSize: 14,
    marginBottom: 4,
  },
  qrCodeContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
});

export default UserTicketScreen;
