import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, ActivityIndicator, Alert } from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';
import { useTheme } from '../../context/ThemeContext';
import axios from 'axios';
import { getServerBaseUrl } from '../../config/apiConfig';

const AdminLiveTrackingScreen = () => {
  const { colors, isDarkMode } = useTheme();
  const [trains, setTrains] = useState([]);
  const [stations, setStations] = useState([]);
  const [selectedTrain, setSelectedTrain] = useState(null);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedStation, setSelectedStation] = useState('');
  const [isMoving, setIsMoving] = useState(false);
  const [speed, setSpeed] = useState(60);
  
  const [mapRegion, setMapRegion] = useState({
    latitude: 6.9271,
    longitude: 79.8612,
    latitudeDelta: 0.5,
    longitudeDelta: 0.5,
  });

  const fetchData = useCallback(async () => {
    try {
      const baseUrl = await getServerBaseUrl();
      const [trainsRes, stationsRes] = await Promise.all([
        axios.get(`${baseUrl}/api/trains/live`),
        axios.get(`${baseUrl}/api/trains/stations`)
      ]);
      
      setTrains(trainsRes.data || []);
      setStations(stationsRes.data || []);
    } catch (error) {
      console.error('Error fetching tracking data:', error);
      Alert.alert('Error', 'Failed to fetch train data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    // Auto-refresh every 10 seconds
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const handleUpdateLocation = async () => {
    if (!selectedTrain || !selectedStation) {
      Alert.alert('Error', 'Please select a station');
      return;
    }

    try {
      const baseUrl = await getServerBaseUrl();
      
      // Get station coordinates (simplified - in production, fetch from station data)
      const stationCoordinates = getStationCoordinates(selectedStation);
      
      await axios.put(`${baseUrl}/api/trains/${selectedTrain._id}/location`, {
        stationName: selectedStation,
        coordinates: stationCoordinates,
        isMoving,
        speed: isMoving ? speed : 0
      });

      Alert.alert('Success', 'Train location updated successfully');
      setModalVisible(false);
      fetchData();
    } catch (error) {
      console.error('Error updating location:', error);
      Alert.alert('Error', 'Failed to update train location');
    }
  };

  const getStationCoordinates = (stationName) => {
    // Simplified station coordinates - in production, fetch from database
    const stationMap = {
      'Colombo Fort': { latitude: 6.9344, longitude: 79.8428 },
      'Maradana': { latitude: 6.9292, longitude: 79.8606 },
      'Dematagoda': { latitude: 6.9389, longitude: 79.8794 },
      'Kelaniya': { latitude: 6.9553, longitude: 79.9219 },
      'Wanawasala': { latitude: 6.9667, longitude: 79.9333 },
      'Hunupitiya': { latitude: 6.9778, longitude: 79.9444 },
      'Enderamulla': { latitude: 6.9889, longitude: 79.9556 },
      'Horape': { latitude: 7.0000, longitude: 79.9667 },
      'Ragama': { latitude: 7.0278, longitude: 79.9167 },
      'Walpola': { latitude: 7.0389, longitude: 79.9278 },
      'Batuwatta': { latitude: 7.0500, longitude: 79.9389 },
      'Bulugahagoda': { latitude: 7.0611, longitude: 79.9500 },
      'Ganemulla': { latitude: 7.0722, longitude: 79.9611 },
      'Yagoda': { latitude: 7.0833, longitude: 79.9722 },
      'Gampaha': { latitude: 7.0917, longitude: 79.9944 },
    };
    return stationMap[stationName] || { latitude: 6.9271, longitude: 79.8612 };
  };

  const openControlModal = (train) => {
    setSelectedTrain(train);
    setSelectedStation(train.currentLocation?.stationName || '');
    setIsMoving(train.isMoving || false);
    setSpeed(train.speed || 60);
    setModalVisible(true);
  };

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={{ color: colors.text, marginTop: 10 }}>Loading trains...</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.card }]}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Live Train Tracking</Text>
        <TouchableOpacity onPress={fetchData} style={styles.refreshButton}>
          <Ionicons name="refresh" size={24} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {/* Map View */}
      <MapView
        style={styles.map}
        provider={PROVIDER_GOOGLE}
        region={mapRegion}
        onRegionChangeComplete={setMapRegion}
      >
        {/* Train Markers */}
        {(trains || []).map((train) => (
          train.currentLocation?.coordinates?.latitude && (
            <Marker
              key={train._id}
              coordinate={{
                latitude: train.currentLocation.coordinates.latitude,
                longitude: train.currentLocation.coordinates.longitude,
              }}
              title={train.trainName}
              description={`${train.currentLocation.stationName || 'Unknown'} - ${train.status}`}
              onPress={() => setSelectedTrain(train)}
            >
              <View style={[styles.trainMarker, { backgroundColor: train.isMoving ? '#4CAF50' : '#FF9500' }]}>
                <Ionicons name="train" size={20} color="#FFF" />
              </View>
            </Marker>
          )
        ))}
      </MapView>

      {/* Train List */}
      <View style={[styles.trainList, { backgroundColor: colors.card }]}>
        <Text style={[styles.listTitle, { color: colors.text }]}>Active Trains</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {(trains || []).map((train) => (
            <TouchableOpacity
              key={train._id}
              style={[
                styles.trainCard,
                { backgroundColor: isDarkMode ? colors.cardDark : '#FFF' },
                selectedTrain?._id === train._id && { borderColor: colors.primary, borderWidth: 2 }
              ]}
              onPress={() => openControlModal(train)}
            >
              <View style={styles.trainCardHeader}>
                <Ionicons 
                  name="train" 
                  size={24} 
                  color={train.isMoving ? '#4CAF50' : '#FF9500'} 
                />
                <Text style={[styles.trainName, { color: colors.text }]}>{train.trainName}</Text>
              </View>
              <Text style={[styles.trainNumber, { color: colors.subtext }]}>#{train.trainNumber}</Text>
              <Text style={[styles.trainLocation, { color: colors.text }]}>
                📍 {train.currentLocation?.stationName || 'Not Set'}
              </Text>
              <View style={styles.trainStatus}>
                <View style={[styles.statusBadge, { backgroundColor: train.isMoving ? '#4CAF50' : '#FF9500' }]}>
                  <Text style={styles.statusText}>{train.isMoving ? 'Moving' : 'Stopped'}</Text>
                </View>
                {train.isMoving && (
                  <Text style={[styles.speedText, { color: colors.subtext }]}>{train.speed} km/h</Text>
                )}
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Control Modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>
                Update Train Location
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color={colors.text} />
              </TouchableOpacity>
            </View>

            {selectedTrain && (
              <>
                <Text style={[styles.modalTrainName, { color: colors.primary }]}>
                  {selectedTrain.trainName} (#{selectedTrain.trainNumber})
                </Text>

                <Text style={[styles.label, { color: colors.text }]}>Current Station</Text>
                <View style={[styles.pickerContainer, { backgroundColor: isDarkMode ? colors.cardDark : '#F5F5F5' }]}>
                  <Picker
                    selectedValue={selectedStation}
                    onValueChange={setSelectedStation}
                    style={{ color: colors.text }}
                  >
                    <Picker.Item label="Select Station" value="" />
                    {(stations || []).map((station) => (
                      <Picker.Item key={station} label={station} value={station} />
                    ))}
                  </Picker>
                </View>

                <View style={styles.switchRow}>
                  <Text style={[styles.label, { color: colors.text }]}>Train Moving</Text>
                  <TouchableOpacity
                    style={[styles.switch, { backgroundColor: isMoving ? '#4CAF50' : '#CCC' }]}
                    onPress={() => setIsMoving(!isMoving)}
                  >
                    <View style={[styles.switchThumb, { marginLeft: isMoving ? 20 : 0 }]} />
                  </TouchableOpacity>
                </View>

                {isMoving && (
                  <>
                    <Text style={[styles.label, { color: colors.text }]}>Speed: {speed} km/h</Text>
                    <View style={styles.speedButtons}>
                      {[30, 60, 90, 120].map((s) => (
                        <TouchableOpacity
                          key={s}
                          style={[
                            styles.speedButton,
                            { backgroundColor: speed === s ? colors.primary : colors.cardDark }
                          ]}
                          onPress={() => setSpeed(s)}
                        >
                          <Text style={styles.speedButtonText}>{s}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </>
                )}

                <TouchableOpacity
                  style={[styles.updateButton, { backgroundColor: colors.primary }]}
                  onPress={handleUpdateLocation}
                >
                  <Text style={styles.updateButtonText}>Update Location</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    elevation: 2,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  refreshButton: {
    padding: 8,
  },
  map: {
    flex: 1,
  },
  trainMarker: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
  },
  trainList: {
    padding: 16,
    maxHeight: 200,
  },
  listTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  trainCard: {
    width: 180,
    padding: 12,
    marginRight: 12,
    borderRadius: 12,
    elevation: 2,
  },
  trainCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  trainName: {
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
    flex: 1,
  },
  trainNumber: {
    fontSize: 12,
    marginBottom: 4,
  },
  trainLocation: {
    fontSize: 14,
    marginBottom: 8,
  },
  trainStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  speedText: {
    fontSize: 12,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  modalTrainName: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    marginTop: 12,
  },
  pickerContainer: {
    borderRadius: 8,
    marginBottom: 16,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  switch: {
    width: 50,
    height: 30,
    borderRadius: 15,
    padding: 2,
    justifyContent: 'center',
  },
  switchThumb: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#FFF',
  },
  speedButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  speedButton: {
    flex: 1,
    padding: 12,
    marginHorizontal: 4,
    borderRadius: 8,
    alignItems: 'center',
  },
  speedButtonText: {
    color: '#FFF',
    fontWeight: 'bold',
  },
  updateButton: {
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  updateButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default AdminLiveTrackingScreen;
