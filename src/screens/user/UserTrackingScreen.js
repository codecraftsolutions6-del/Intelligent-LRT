import React, { useState, useEffect, useCallback } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { View, Text, StyleSheet, Dimensions, TouchableOpacity, ScrollView, ActivityIndicator, RefreshControl } from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import axios from 'axios';
import { getServerBaseUrl } from '../../config/apiConfig';

const { width, height } = Dimensions.get('window');

const UserTrackingScreen = () => {
  const { colors, isDarkMode } = useTheme();
  const [selectedTrain, setSelectedTrain] = useState(null);
  const [trainsList, setTrainsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [mapRegion, setMapRegion] = useState({
    latitude: 6.9336, // Centered on Colombo Fort (default location for Sri Lanka)
    longitude: 79.8500,
    latitudeDelta: 0.25,
    longitudeDelta: 0.25,
  });


  // Load train data from backend
  const loadTrains = useCallback(async () => {
    try {
      setError(null);
      const baseUrl = await getServerBaseUrl();
      const response = await axios.get(`${baseUrl}/api/trains/live`, { timeout: 5000 });
      const trainsData = response.data || [];
      
      // Filter out trains without valid location data for map display
      const validTrains = trainsData.map(train => ({
        ...train,
        _id: train._id || `train-${train.trainNumber}`,
        trainCode: train.trainNumber || 'N/A',
        trainName: train.trainName || 'Unknown Train',
        trainNumber: train.trainNumber || 'N/A',
        status: train.status || 'On Time',
        isMoving: train.isMoving || false,
        speed: train.speed || 0,
        currentLocation: train.currentLocation || {
          coordinates: { latitude: null, longitude: null },
          stationName: 'Location not set'
        }
      }));
      
      setTrainsList(validTrains);
      
      // If we have trains and no train is selected, select the first one with valid coordinates
      if (validTrains.length > 0 && !selectedTrain) {
        const trainWithLocation = validTrains.find(
          t => t.currentLocation?.coordinates?.latitude && t.currentLocation?.coordinates?.longitude
        );
        setSelectedTrain(trainWithLocation || validTrains[0]);
      }
    } catch (error) {
      console.error('Error loading trains:', error);
      setError('Failed to load trains from server');
      
      // Fallback to mock data when server is unavailable
      const mockTrains = [
        {
          _id: 'mock-train-1',
          trainCode: 'EXP101',
          trainName: 'Express 101',
          trainNumber: 'EXP101',
          status: 'On Time',
          isMoving: true,
          speed: 45,
          currentLocation: {
            coordinates: { latitude: 6.9271, longitude: 79.8612 },
            stationName: 'Central Station'
          },
          route: {
            from: 'Central Station',
            to: 'North Terminal'
          },
          nextStation: 'East Hub',
          estimatedArrival: '10 mins'
        },
        {
          _id: 'mock-train-2',
          trainCode: 'INT205',
          trainName: 'Intercity 205',
          trainNumber: 'INT205',
          status: 'Delayed',
          isMoving: false,
          speed: 0,
          currentLocation: {
            coordinates: { latitude: 6.9497, longitude: 79.8500 },
            stationName: 'East Hub'
          },
          route: {
            from: 'East Hub',
            to: 'West Junction'
          },
          nextStation: 'Central Station',
          estimatedArrival: '15 mins'
        },
        {
          _id: 'mock-train-3',
          trainCode: 'SLW312',
          trainName: 'Slow 312',
          trainNumber: 'SLW312',
          status: 'On Time',
          isMoving: true,
          speed: 30,
          currentLocation: {
            coordinates: { latitude: 6.9147, longitude: 79.8731 },
            stationName: 'South Point'
          },
          route: {
            from: 'South Point',
            to: 'Airport Link'
          },
          nextStation: 'Business District',
          estimatedArrival: '8 mins'
        }
      ];
      
      setTrainsList(mockTrains);
      
      // If we have trains and no train is selected, select the first one
      if (mockTrains.length > 0 && !selectedTrain) {
        setSelectedTrain(mockTrains[0]);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial load only - no auto-refresh
  useEffect(() => {
    setLoading(true);
    loadTrains().finally(() => setLoading(false));
  }, []);

  // Manual refresh handler
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadTrains();
    setRefreshing(false);
  }, [loadTrains]);


  // Update map region when train is selected (only if it has valid coordinates)
  useEffect(() => {
    if (selectedTrain?.currentLocation?.coordinates?.latitude && 
        selectedTrain?.currentLocation?.coordinates?.longitude) {
      setMapRegion({
        latitude: selectedTrain.currentLocation.coordinates.latitude,
        longitude: selectedTrain.currentLocation.coordinates.longitude,
        latitudeDelta: 0.15,
        longitudeDelta: 0.15,
      });
    }
  }, [selectedTrain]);

  const renderTrainList = () => {
    if (loading) {
      return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1E88E5" />
          <Text style={styles.loadingText}>Loading trains...</Text>
        </View>
      );
    }

    if (error) {
      return (
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={48} color="#FF5252" />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={onRefresh}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      );
    }

    if (trainsList.length === 0) {
      return (
        <View style={styles.emptyContainer}>
          <Ionicons name="train-outline" size={48} color="#BDBDBD" />
          <Text style={styles.emptyText}>No trains available</Text>
          <Text style={styles.emptySubtext}>Trains created by Super Admin will appear here</Text>
          <TouchableOpacity style={styles.refreshButton} onPress={onRefresh}>
            <Ionicons name="refresh" size={20} color="#FFF" />
            <Text style={styles.refreshButtonText}>Refresh</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <View style={styles.trainListContainer}>
        <View style={styles.listHeader}>
          <Text style={styles.listTitle}>Available Trains ({trainsList.length})</Text>
          <TouchableOpacity onPress={onRefresh} style={styles.refreshIconButton}>
            <Ionicons name="refresh" size={20} color={colors.primary} />
          </TouchableOpacity>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {trainsList.map((train) => {
            if (!train || !train._id) return null;
            
            const statusDisplay = train.status || 'Unknown';
            const isMoving = train.isMoving || false;
            const hasLocation = train.currentLocation?.coordinates?.latitude && 
                               train.currentLocation?.coordinates?.longitude;
              
            return (
              <TouchableOpacity
                key={train._id}
                style={[
                  styles.trainCard,
                  selectedTrain?._id === train._id && styles.selectedTrainCard,
                  !hasLocation && styles.noLocationCard,
                ]}
                onPress={() => setSelectedTrain(train)}
              >
                <View style={styles.trainCardHeader}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Ionicons 
                      name="train" 
                      size={20} 
                      color={isMoving ? '#4CAF50' : '#FF9500'} 
                    />
                    <Text style={styles.trainName}> {train.trainName}</Text>
                  </View>
                  <Text style={[
                    styles.trainStatus,
                    train.status === 'On Time' ? styles.onTimeStatus : styles.delayedStatus
                  ]}>
                    {statusDisplay}
                  </Text>
                </View>
                
                <Text style={styles.trainNumber}>#{train.trainNumber}</Text>
                
                <View style={styles.locationContainer}>
                  <Ionicons 
                    name={hasLocation ? "location" : "location-outline"} 
                    size={14} 
                    color={hasLocation ? colors.primary : '#BDBDBD'} 
                  />
                  <Text style={[styles.locationText, !hasLocation && styles.noLocationText]}>
                    {train.currentLocation?.stationName || 'Location not set'}
                  </Text>
                </View>
                
                {train.assignedDriver?.name && (
                  <View style={styles.driverContainer}>
                    <Ionicons name="person" size={12} color="#757575" />
                    <Text style={styles.driverText}>{train.assignedDriver.name}</Text>
                  </View>
                )}
                
                <View style={styles.movementStatus}>
                  <View style={[styles.statusDot, { backgroundColor: isMoving ? '#4CAF50' : '#FF9500' }]} />
                  <Text style={styles.movementText}>
                    {isMoving ? `Moving (${train.speed || 0} km/h)` : 'Stopped'}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>
    );
  };

  // Get appropriate stations to display based on selected train type
  const getStationsForSelectedTrain = () => {
    if (!selectedTrain) return [];
    
    // For now, return empty array since we're focusing on live train positions
    // In the future, this can be enhanced to show route stops from database
    return [];
  };
  
  const renderStationTimeline = () => {
    if (!selectedTrain) return null;

    const trainStations = getStationsForSelectedTrain();

    return (
      <View style={styles.timelineContainer}>
        <Text style={styles.timelineTitle}>Route Timeline</Text>
        <View style={styles.timeline}>
          {trainStations.map((station, index) => (
            <View key={index} style={styles.timelineItem}>
              <View style={[
                styles.timelineDot,
                station.status === 'Current' && styles.currentStationDot,
                station.status === 'Passed' && styles.passedStationDot,
                station.status === 'Upcoming' && styles.upcomingStationDot,
              ]} />
              
              {index < trainStations.length - 1 && (
                <View style={styles.timelineLine} />
              )}
              
              <View style={styles.stationDetails}>
                <Text style={styles.stationName}>{station.name}</Text>
                <Text style={styles.stationTime}>{station.time}</Text>
                <Text style={[
                  styles.stationStatus,
                  station.status === 'Current' && styles.currentStatusText,
                  station.status === 'Passed' && styles.passedStatusText,
                  station.status === 'Upcoming' && styles.upcomingStatusText,
                ]}>
                  {station.status}
                </Text>
              </View>
            </View>
          ))}
        </View>
      </View>
    );
  };

  const renderMap = () => {
    const trainStations = getStationsForSelectedTrain();
    
    // Filter trains with valid coordinates for map display
    const trainsWithLocation = trainsList.filter(
      train => train?.currentLocation?.coordinates?.latitude && 
               train?.currentLocation?.coordinates?.longitude
    );
    
    return (
      <MapView
        style={styles.map}
        initialRegion={mapRegion}
        region={mapRegion}
        provider={PROVIDER_GOOGLE}
      >
        {/* Train markers - only show trains with valid locations */}
        {trainsWithLocation.map((train) => {
          if (!train._id) return null;
          
          return (
            <Marker
              key={train._id}
              coordinate={{
                latitude: train.currentLocation.coordinates.latitude,
                longitude: train.currentLocation.coordinates.longitude
              }}
              title={train.trainName || 'Unknown Train'}
              description={`${train.currentLocation?.stationName || 'Unknown'} - ${train.status || 'Unknown'}`}
              onPress={() => setSelectedTrain(train)}
            >
              <View style={[
                styles.trainMarker,
                { backgroundColor: train.isMoving ? '#4CAF50' : '#FF9500' },
                selectedTrain?._id === train._id && styles.selectedTrainMarker,
              ]}>
                <Ionicons 
                  name="train" 
                  size={16} 
                  color="#FFF" 
                />
              </View>
            </Marker>
          );
        })}

        {/* Route polyline for selected train */}
        {selectedTrain && trainStations.length > 0 && (
          <Polyline
            coordinates={trainStations.map(station => ({
              latitude: station.coordinates.latitude,
              longitude: station.coordinates.longitude
            }))}
            strokeColor={selectedTrain.type === 'intercity' ? '#FF5722' : 
                         (selectedTrain.type === 'express' ? '#2196F3' : '#4CAF50')}
            strokeWidth={3}
          />
        )}
      </MapView>
    );
  };

  // Get dynamically created styles based on current theme
  const styles = React.useMemo(() => createStyles(colors, isDarkMode), [colors, isDarkMode]);
  
  return (
    <View style={[styles.container, { backgroundColor: isDarkMode ? colors.backgroundDark : colors.backgroundLight }]}>
      <View style={styles.mapContainer}>
        {renderMap()}
      </View>

      <ScrollView 
        style={styles.contentContainer}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
      >
        {renderTrainList()}
        {selectedTrain && renderStationTimeline()}
      </ScrollView>
    </View>
  );
};

// Create styles outside of StyleSheet.create to access theme variables
const createStyles = (colors, isDarkMode) => StyleSheet.create({
  container: {
    flex: 1,
  },
  mapContainer: {
    height: height * 0.45,
    borderBottomWidth: 1,
    borderBottomColor: isDarkMode ? colors.borderDark : '#ddd',
  },
  map: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  contentContainer: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
  },
  loadingText: {
    marginTop: 10,
    color: isDarkMode ? colors.textLightSecondary : '#777',
    fontSize: 16,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    marginTop: 15,
    color: '#FF5252',
    fontSize: 16,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 15,
    backgroundColor: colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#FFF',
    fontWeight: 'bold',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    marginTop: 15,
    fontSize: 18,
    fontWeight: 'bold',
    color: isDarkMode ? colors.textLight : colors.textDark,
  },
  emptySubtext: {
    marginTop: 5,
    fontSize: 14,
    color: isDarkMode ? '#999' : '#666',
    textAlign: 'center',
  },
  refreshButton: {
    marginTop: 20,
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  refreshButtonText: {
    color: '#FFF',
    fontWeight: 'bold',
    marginLeft: 8,
  },
  trainListContainer: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: isDarkMode ? colors.borderDark : '#ddd',
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  listTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: isDarkMode ? colors.textLight : colors.textDark,
  },
  refreshIconButton: {
    padding: 5,
  },
  trainCard: {
    backgroundColor: isDarkMode ? colors.cardDark : '#fff',
    borderRadius: 8,
    padding: 12,
    marginRight: 12,
    width: width * 0.75,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: isDarkMode ? 0.3 : 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  selectedTrainCard: {
    borderWidth: 2,
    borderColor: colors.primary,
  },
  intercityTrainCard: {
    borderLeftWidth: 5,
    borderLeftColor: '#FF5722',
  },
  expressTrainCard: {
    borderLeftWidth: 5,
    borderLeftColor: '#2196F3',
  },
  slowTrainCard: {
    borderLeftWidth: 5,
    borderLeftColor: '#4CAF50',
  },
  trainCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  trainName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: isDarkMode ? colors.textLight : colors.textDark,
  },
  trainTypeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  trainTypeText: {
    fontSize: 14,
    color: isDarkMode ? '#bbb' : '#555',
    marginLeft: 5,
  },
  trainStatus: {
    fontSize: 12,
    fontWeight: '600',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  onTimeStatus: {
    backgroundColor: isDarkMode ? '#1B3A29' : '#E8F5E9',
    color: isDarkMode ? '#4CAF50' : '#2E7D32',
  },
  delayedStatus: {
    backgroundColor: isDarkMode ? '#3E1B1E' : '#FFEBEE',
    color: isDarkMode ? '#FF5252' : '#C62828',
  },
  trainRoute: {
    fontSize: 14,
    color: isDarkMode ? '#aaa' : '#666',
    marginBottom: 10,
  },
  trainNumber: {
    fontSize: 12,
    color: isDarkMode ? '#888' : '#666',
    marginBottom: 8,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  locationText: {
    fontSize: 13,
    color: isDarkMode ? colors.textLight : colors.textDark,
    marginLeft: 4,
  },
  noLocationText: {
    color: isDarkMode ? '#666' : '#BDBDBD',
    fontStyle: 'italic',
  },
  noLocationCard: {
    opacity: 0.7,
    borderLeftWidth: 3,
    borderLeftColor: '#BDBDBD',
  },
  driverContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    marginBottom: 4,
  },
  driverText: {
    fontSize: 11,
    color: '#757575',
    marginLeft: 4,
  },
  movementStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  movementText: {
    fontSize: 12,
    color: isDarkMode ? '#aaa' : '#666',
    fontWeight: '600',
  },
  trainInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  infoItem: {
    alignItems: 'center',
  },
  infoLabel: {
    fontSize: 12,
    color: isDarkMode ? '#888' : '#999',
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 14,
    color: isDarkMode ? colors.textLight : colors.textDark,
    fontWeight: '500',
  },
  timelineContainer: {
    padding: 15,
    flex: 1,
  },
  timelineTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: isDarkMode ? colors.textLight : colors.textDark,
  },
  timeline: {
    flex: 1,
  },
  timelineItem: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  timelineDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: isDarkMode ? '#555' : '#ddd',
    marginRight: 10,
    marginTop: 3,
    zIndex: 1,
  },
  currentStationDot: {
    backgroundColor: colors.primary,
    width: 20,
    height: 20,
    borderRadius: 10,
    marginRight: 8,
    marginTop: 1,
  },
  passedStationDot: {
    backgroundColor: isDarkMode ? '#4CAF50' : '#66BB6A',
  },
  upcomingStationDot: {
    backgroundColor: isDarkMode ? '#444' : '#fff',
    borderColor: isDarkMode ? '#777' : '#bdc3c7',
    borderWidth: 1,
  },
  timelineLine: {
    position: 'absolute',
    left: 8,
    top: 20,
    bottom: -20,
    width: 2,
    backgroundColor: isDarkMode ? '#555' : '#ddd',
    zIndex: 0,
  },
  stationDetails: {
    flex: 1,
  },
  stationName: {
    fontSize: 16,
    fontWeight: '500',
    color: isDarkMode ? colors.textLight : colors.textDark,
  },
  stationTime: {
    fontSize: 14,
    color: isDarkMode ? '#aaa' : '#666',
    marginTop: 2,
  },
  stationStatus: {
    fontSize: 12,
    marginTop: 2,
  },
  currentStatusText: {
    color: colors.primary,
    fontWeight: 'bold',
  },
  passedStatusText: {
    color: isDarkMode ? '#4CAF50' : '#66BB6A',
  },
  upcomingStatusText: {
    color: isDarkMode ? '#BDBDBD' : '#9E9E9E',
  },
  trainMarker: {
    backgroundColor: colors.primary,
    padding: 6,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: isDarkMode ? '#333' : '#FFFFFF',
  },
  selectedTrainMarker: {
    backgroundColor: isDarkMode ? '#5472d3' : '#2962FF',
    padding: 8,
  },
  intercityTrainMarker: {
    backgroundColor: '#FF5722',
  },
  expressTrainMarker: {
    backgroundColor: '#2196F3',
  },
  slowTrainMarker: {
    backgroundColor: '#4CAF50',
  },
  stationMarker: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: isDarkMode ? '#757575' : '#BDBDBD',
    borderWidth: 2,
    borderColor: isDarkMode ? '#333' : '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  stationMarkerInner: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: isDarkMode ? '#333' : '#FFFFFF',
  },
  mainStationMarker: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: isDarkMode ? '#9575cd' : '#673AB7',
    borderWidth: 2,
    borderColor: isDarkMode ? '#333' : '#FFFFFF',
  },
  expressStationMarker: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: isDarkMode ? '#64b5f6' : '#2196F3',
    borderWidth: 2,
    borderColor: isDarkMode ? '#333' : '#FFFFFF',
  },
  regularStationMarker: {
    backgroundColor: isDarkMode ? '#90a4ae' : '#78909C',
  },
  highlightedStationMarker: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: isDarkMode ? '#ffb74d' : '#FF9800',
    borderWidth: 3,
    borderColor: isDarkMode ? '#333' : '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: isDarkMode ? 0.4 : 0.3,
    shadowRadius: 2,
    elevation: 3,
  },
  currentStationMarker: {
    borderColor: colors.primary,
    backgroundColor: isDarkMode ? '#333' : '#fff',
  },
  departedStationMarker: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  upcomingStationMarker: {
    borderColor: isDarkMode ? '#777' : '#bdc3c7',
    backgroundColor: isDarkMode ? '#333' : '#fff',
  },
  stationMarkerDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: isDarkMode ? '#eee' : '#2c3e50',
  },
});

export default UserTrackingScreen;
