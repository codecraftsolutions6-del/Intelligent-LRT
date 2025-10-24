import React, { useState, useEffect, useMemo } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { stations, routes, trains, stationTypes } from '../../data/sriLankaRailway';

const AdminTrackingScreen = () => {
  const { colors, isDarkMode } = useTheme();
  
  // Generate dynamic styles based on theme
  const styles = useMemo(() => createStyles(colors, isDarkMode), [colors, isDarkMode]);
  const [errorMsg, setErrorMsg] = useState(null);
  const [selectedTrain, setSelectedTrain] = useState(null);
  const [isTracking, setIsTracking] = useState(false);
  const [mapRegion, setMapRegion] = useState({
    latitude: 6.9271, // Centered on Colombo, Sri Lanka
    longitude: 79.8612,
    latitudeDelta: 0.25,
    longitudeDelta: 0.25,
  });

  // Using Sri Lanka Railway data from our data file - with null checks
  const mainRoute = routes && routes.length > 0 ? routes[0] : null; // The single route from Ragama to Kirulapone
  const availableTrains = useMemo(() => trains || [], []); // Memoize to prevent re-computation

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setErrorMsg('Permission to access location was denied');
        return;
      }

      // No need to get current location as we're centering on Sri Lanka railway network
      // Update map region to center on Sri Lanka railway network rather than user location
      setMapRegion({
        latitude: 6.9271, // Centered on Colombo, Sri Lanka
        longitude: 79.8612,
        latitudeDelta: 0.25,
        longitudeDelta: 0.25,
      });
    })();
  }, []);

  useEffect(() => {
    // Set up location tracking
    if (isTracking && selectedTrain) {
      const locationInterval = setInterval(async () => {
        let location = await Location.getCurrentPositionAsync({});
        console.log(`Sending ${selectedTrain.name} location:`, location.coords);
        
        // In a real app, this would send the location to an API
        // Example: api.updateTrainLocation(selectedTrain.id, location.coords);
      }, 10000); // Every 10 seconds
      
      return () => clearInterval(locationInterval);
    }
  }, [isTracking, selectedTrain]);

  // Handle train selection for tracking
  const handleTrainSelect = (train) => {
    setSelectedTrain(train);
    setIsTracking(false);
    
    // Center map on selected train
    setMapRegion({
      latitude: train.currentLocation.coordinates.latitude,
      longitude: train.currentLocation.coordinates.longitude,
      latitudeDelta: 0.15,
      longitudeDelta: 0.15,
    });
  };

  const toggleTracking = () => {
    if (!selectedTrain) {
      Alert.alert('Select a Train', 'Please select a train before starting tracking.');
      return;
    }
    
    if (!isTracking) {
      Alert.alert(
        'Start Tracking',
        `Are you sure you want to start sharing location for ${selectedTrain.name}?`,
        [
          {
            text: 'Cancel',
            style: 'cancel'
          },
          { 
            text: 'Start', 
            onPress: () => {
              setIsTracking(true);
              Alert.alert('Tracking Started', `You are now sharing the location for ${selectedTrain.name}`);
            }
          }
        ]
      );
    } else {
      Alert.alert(
        'Stop Tracking',
        `Are you sure you want to stop sharing location for ${selectedTrain.name}?`,
        [
          {
            text: 'Cancel',
            style: 'cancel'
          },
          { 
            text: 'Stop', 
            onPress: () => {
              setIsTracking(false);
              Alert.alert('Tracking Stopped', `You are no longer sharing the location for ${selectedTrain.name}`);
            }
          }
        ]
      );
    }
  };

  // Handle station arrival reporting
  const handleStationArrival = (station) => {
    if (!selectedTrain) {
      Alert.alert('No Train Selected', 'Please select a train first');
      return;
    }
    
    Alert.alert(
      'Report Train Arrival',
      `Report that ${selectedTrain.name} has arrived at ${station.name}?`,
      [
        {
          text: 'Cancel',
          style: 'cancel'
        },
        { 
          text: 'Report Arrival', 
          onPress: () => reportTrainArrival(station)
        }
      ]
    );
  };

  const reportTrainArrival = (station) => {
    // In a real app, this would call an API to update the train's position
    Alert.alert('Success', `${selectedTrain.name} marked as arrived at ${station.name}`);
  };

  return (
    <View style={[styles.container, { backgroundColor: isDarkMode ? colors.backgroundDark : colors.backgroundLight }]}>
      {/* Display error message when location permissions are denied */}
      {errorMsg ? (
        <View style={[styles.errorContainer, { backgroundColor: isDarkMode ? colors.cardDark : '#f8d7da' }]}>
          <Text style={[styles.errorText, { color: isDarkMode ? '#ff6b6b' : '#721c24' }]}>{errorMsg}</Text>
        </View>
      ) : null}
      
      <MapView
        style={styles.map}
        region={mapRegion}
        showsUserLocation={true}
        showsMyLocationButton={true}
      >
        {/* Draw main route polyline connecting all stations with a border for better visibility */}
        {mainRoute && mainRoute.stations && mainRoute.stations.length > 0 && (
          <>
            {/* Draw line background (shadow) for visibility */}
            <Polyline
              coordinates={mainRoute.stations.map(stationStop => {
                const station = stations.find(s => s.id === stationStop.id);
                if (!station || !station.coordinates) return null;
                return {
                  latitude: station.coordinates.latitude,
                  longitude: station.coordinates.longitude
                };
              }).filter(coord => coord !== null)}
              strokeWidth={6}
              strokeColor="rgba(0, 0, 0, 0.3)"
              lineCap="round"
              lineJoin="round"
            />
            
            {/* Draw main blue line on top */}
            <Polyline
              coordinates={mainRoute.stations.map(stationStop => {
                const station = stations.find(s => s.id === stationStop.id);
                if (!station || !station.coordinates) return null;
                return {
                  latitude: station.coordinates.latitude,
                  longitude: station.coordinates.longitude
                };
              }).filter(coord => coord !== null)}
              strokeWidth={4}
              strokeColor="#3498db"
              lineCap="round"
              lineJoin="round"
            />
          </>
        )}
        
        {/* Draw all station markers with different styles based on station type */}
        {stations && stations.length > 0 ? stations.map((station) => {
          if (!station || !station.coordinates || !station.id) return null;
          
          // Special highlight for the intercity stations
          const isHighlightedStation = stationTypes && stationTypes.intercity && Array.isArray(stationTypes.intercity) && stationTypes.intercity.includes(station.name);
          const isExpressStation = stationTypes && stationTypes.express && stationTypes.express.includes(station.name);
          
          return (
            <Marker
              key={`station-${station.id}`}
              coordinate={{
                latitude: station.coordinates.latitude,
                longitude: station.coordinates.longitude
              }}
              title={station.name}
              description={`${station.stationType || 'regular'} station`}
              onPress={() => handleStationArrival(station)}
              tracksViewChanges={false}
            >
              <View style={[
                styles.stationMarker,
                station.stationType === 'intercity' && styles.mainStationMarker,
                station.stationType === 'express' && styles.expressStationMarker,
                station.stationType === 'slow' && styles.regularStationMarker,
                isHighlightedStation && styles.highlightedStationMarker,
                isExpressStation && styles.expressHighlightedStationMarker
              ]}>
                <View style={[
                  styles.stationMarkerInner,
                  isHighlightedStation && styles.highlightedStationMarkerInner,
                  isExpressStation && styles.expressStationMarkerInner
                ]} />
                {/* Station label for major stations */}
                {(isHighlightedStation || isExpressStation) && station.code && (
                  <Text style={styles.stationLabel}>{station.code}</Text>
                )}
              </View>
            </Marker>
          );
        }).filter(marker => marker !== null) : null}
        
        {/* Draw train markers */}
        
        {/* Highlight selected train */}
        {selectedTrain && (
          <Marker
            coordinate={{
              latitude: selectedTrain.currentLocation.coordinates.latitude,
              longitude: selectedTrain.currentLocation.coordinates.longitude
            }}
            title={selectedTrain.name}
            description={`Selected: ${selectedTrain.status}`}
          >
            <View style={styles.selectedTrainMarker}>
              <Ionicons name="train" size={20} color="#fff" />
            </View>
          </Marker>
        )}
        
        {/* Draw train markers */}
        {availableTrains.map((train) => (
          <Marker
            key={`train-${train.id}`}
            coordinate={{
              latitude: train.currentLocation.coordinates.latitude,
              longitude: train.currentLocation.coordinates.longitude
            }}
            title={train.name}
            description={`${train.type} train on route ${train.route}`}
            onPress={() => handleTrainSelect(train)}
          >
            <View style={[
              styles.trainMarker,
              selectedTrain?.id === train.id && styles.selectedTrainMarker,
              train.type === 'intercity' && styles.intercityTrainMarker,
              train.type === 'express' && styles.expressTrainMarker,
              train.type === 'slow' && styles.slowTrainMarker
            ]}>
              <Ionicons name={train.type === 'intercity' ? 'train' : 'train-outline'} size={16} color="#fff" />
            </View>
          </Marker>
        ))}
      </MapView>
      
      <View style={[styles.controlPanel, { backgroundColor: isDarkMode ? colors.cardDark : '#fff', borderTopColor: isDarkMode ? colors.borderDark : '#ddd' }]}>
        <View style={styles.trainSelector}>
          <Text style={[styles.sectionTitle, { color: isDarkMode ? colors.textLight : '#2c3e50' }]}>Select Train to Track:</Text>
          <View style={styles.trainButtons}>
            {availableTrains && availableTrains.map((train) => (
              <TouchableOpacity
                key={train.id} // Use train.id for a unique key
                style={[
                  styles.trainButton,
                  { backgroundColor: isDarkMode ? colors.cardDark : '#bdc3c7' },
                  selectedTrain?.id === train.id && { backgroundColor: colors.primary },
                ]}
                onPress={() => handleTrainSelect(train)}
              >
                <Text style={styles.trainButtonText}>
                  {train.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
        
        {selectedTrain ? (
          <>
            <Text style={[styles.sectionTitle, { color: isDarkMode ? colors.textLight : '#2c3e50' }]}>Currently Tracking:</Text>
            <Text style={[styles.trainInfo, { color: isDarkMode ? colors.textLight : '#34495e' }]}>
              {`${selectedTrain.name} (${selectedTrain.trainId}) - ${selectedTrain.type}`}
            </Text>
            <Text style={styles.trainRoute}>{selectedTrain.route}</Text>
          </>
        ) : null}
        
        {selectedTrain && (
          <View style={styles.stationList}>
            <Text style={styles.sectionTitle}>Stations on Route:</Text>
            {selectedTrain.stations.map((station, index) => (
              <TouchableOpacity 
                key={index}
                style={styles.stationItem}
                onPress={() => handleStationArrival(station)}
              >
                <View style={styles.stationDot} />
                <Text style={styles.stationName}>{station.name}</Text>
                <TouchableOpacity 
                  style={styles.arrivalButton}
                  onPress={() => handleStationArrival(station)}
                >
                  <Text style={[styles.trainButtonText, { color: isDarkMode ? '#fff' : '#fff' }]}>Mark Arrival</Text>
                </TouchableOpacity>
              </TouchableOpacity>
            ))}
          </View>
        )}
        
        <TouchableOpacity
          style={[
            styles.actionButton, 
            isTracking 
            ? [styles.stopButton, { backgroundColor: isDarkMode ? '#e74c3c' : '#e74c3c' }] 
            : [styles.startButton, { backgroundColor: isDarkMode ? '#2ecc71' : '#2ecc71' }]
          ]}
          onPress={toggleTracking}
        >
          <Ionicons name={isTracking ? "stop-circle" : "location"} size={20} color="#fff" />
          <Text style={styles.trackingButtonText}>
            {isTracking ? "Stop Location Sharing" : "Start Location Sharing"}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

// Create dynamic styles that use theme colors
const createStyles = (colors, isDarkMode) => StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    width: '100%',
    height: '60%',
  },
  controlPanel: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 15,
    borderTopWidth: 1,
    borderTopColor: isDarkMode ? colors.borderDark : '#e0e0e0',
    backgroundColor: isDarkMode ? colors.backgroundDark : '#fff',
    maxHeight: '50%',
  },
  trainSelector: {
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
    color: isDarkMode ? colors.textLight : colors.textDark,
  },
  trainButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  trainButton: {
    backgroundColor: isDarkMode ? '#555' : '#bdc3c7',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 5,
    marginRight: 8,
    marginBottom: 8,
  },
  selectedTrainButton: {
    backgroundColor: colors.primary,
  },
  expressTrainType: {
    backgroundColor: '#3498db', // Blue for express
  },
  slowTrainType: {
    backgroundColor: '#2ecc71', // Green for slow
  },
  trainName: {
    flex: 1,
    fontSize: 14,
    fontWeight: 'bold',
    color: isDarkMode ? colors.textLight : colors.textDark,
  },
  trainStatus: {
    fontSize: 12,
    color: isDarkMode ? '#aaa' : '#666',
  },
  trainDelayed: {
    color: '#e74c3c',
  },
  buttonContainer: {
    position: 'absolute',
    bottom: 30,
    alignSelf: 'center',
    flexDirection: 'row',
  },
  button: {
    backgroundColor: colors.primary,
    borderRadius: 25,
    paddingVertical: 12,
    paddingHorizontal: 20,
    margin: 5,
    elevation: 3,
    shadowColor: isDarkMode ? '#000' : '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: isDarkMode ? 0.3 : 0.2,
    shadowRadius: 3,
    flexDirection: 'row',
    alignItems: 'center',
  },
  trackingButton: {
    backgroundColor: '#2ecc71',
  },
  trackingActiveButton: {
    backgroundColor: '#e74c3c',
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    marginLeft: 5,
  },
  // Enhanced station markers
  stationMarker: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: isDarkMode ? '#444' : '#ffffff',
    borderWidth: 2,
    borderColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
  },
  mainStationMarker: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderColor: isDarkMode ? '#ff6b5b' : '#e74c3c',
    borderWidth: 3,
    backgroundColor: isDarkMode ? '#444' : '#fff',
    zIndex: 5,
    elevation: 5,
  },
  expressStationMarker: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderColor: colors.primary,
    borderWidth: 2,
    backgroundColor: isDarkMode ? '#444' : '#fff',
    zIndex: 4,
    elevation: 4,
  },
  regularStationMarker: {
    width: 10,
    height: 10,
    borderRadius: 5,
    borderColor: isDarkMode ? '#4adf8f' : '#2ecc71',
    borderWidth: 1,
    backgroundColor: isDarkMode ? '#444' : '#fff',
  },
  highlightedStationMarker: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderColor: isDarkMode ? '#ff6b5b' : '#e74c3c',
    borderWidth: 3,
    backgroundColor: isDarkMode ? '#444' : '#fff',
    zIndex: 6,
    elevation: 6,
  },
  expressHighlightedStationMarker: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderColor: colors.primary,
    borderWidth: 3,
    backgroundColor: isDarkMode ? '#444' : '#fff',
    zIndex: 5,
    elevation: 5,
  },
  stationMarkerInner: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.primary,
  },
  highlightedStationMarkerInner: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: isDarkMode ? '#ff6b5b' : '#e74c3c',
  },
  expressStationMarkerInner: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: colors.primary,
  },
  stationLabel: {
    position: 'absolute',
    bottom: -18,
    fontSize: 10,
    fontWeight: 'bold',
    backgroundColor: isDarkMode ? 'rgba(50,50,50,0.85)' : 'rgba(255,255,255,0.7)',
    paddingHorizontal: 4,
    borderRadius: 3,
    color: isDarkMode ? '#eee' : '#333',
    textAlign: 'center',
  },
  trainMarker: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: isDarkMode ? '#4adf8f' : '#2ecc71',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: isDarkMode ? '#333' : '#fff',
    elevation: 4,
  },
  selectedTrainMarker: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: isDarkMode ? '#ffb142' : '#f39c12',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: isDarkMode ? '#333' : '#fff',
    elevation: 6,
    zIndex: 10,
  },
  trainsSectionHeader: {
    fontSize: 16,
    fontWeight: 'bold',
    padding: 10,
    backgroundColor: isDarkMode ? '#333' : '#f0f0f0',
    color: isDarkMode ? colors.textLight : colors.textDark,
  },
  noTrainsText: {
    padding: 15,
    textAlign: 'center',
    color: isDarkMode ? '#aaa' : '#666',
  },
  selectionText: {
    position: 'absolute',
    top: 10,
    alignSelf: 'center',
    backgroundColor: 'rgba(255,255,255,0.8)',
    padding: 8,
    borderRadius: 20,
    fontSize: 14,
    color: '#333',
    fontWeight: 'bold',
  }
});

export default AdminTrackingScreen;
