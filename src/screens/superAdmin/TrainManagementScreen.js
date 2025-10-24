import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, FlatList, Alert, ActivityIndicator, RefreshControl, Modal } from 'react-native';
import axios from 'axios';
import { useTheme } from '../../context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import { getServerBaseUrl } from '../../config/apiConfig';

const TrainManagementScreen = () => {
  const { colors: theme } = useTheme();
  const [trains, setTrains] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedTrain, setSelectedTrain] = useState(null);

  // Form state
  const [trainName, setTrainName] = useState('');
  const [trainNumber, setTrainNumber] = useState('');
  const [capacity, setCapacity] = useState('');

  const fetchTrains = useCallback(async () => {
    try {
      setError(null);
      const baseUrl = await getServerBaseUrl();
      const response = await axios.get(`${baseUrl}/api/trains`);
      setTrains(response.data);
    } catch (e) {
      setError('Failed to fetch trains. Please check your connection.');
      console.error('Fetch trains error:', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchTrains();
  }, [fetchTrains]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchTrains();
  };

  const handleAddTrain = async () => {
    if (!trainName.trim() || !trainNumber.trim() || !capacity.trim()) {
      Alert.alert('Error', 'Please fill out all fields.');
      return;
    }

    try {
      const baseUrl = await getServerBaseUrl();
      const newTrain = {
        trainName,
        trainNumber,
        capacity: parseInt(capacity, 10),
      };
      const response = await axios.post(`${baseUrl}/api/trains`, newTrain);
      setTrains(prevTrains => [...prevTrains, response.data]);
      closeModal();
      Alert.alert('Success', 'Train added successfully!');
    } catch (e) {
      Alert.alert('Error', e.response?.data?.message || 'Failed to add train.');
      console.error('Add train error:', e);
    }
  };

  const handleUpdateTrain = async () => {
    if (!trainName.trim() || !trainNumber.trim() || !capacity.trim()) {
      Alert.alert('Error', 'Please fill out all fields.');
      return;
    }

    try {
      const baseUrl = await getServerBaseUrl();
      const updatedTrain = {
        trainName,
        trainNumber,
        capacity: parseInt(capacity, 10),
      };
      const response = await axios.put(`${baseUrl}/api/trains/${selectedTrain._id}`, updatedTrain);
      setTrains(prevTrains => prevTrains.map(t => t._id === selectedTrain._id ? response.data : t));
      closeModal();
      Alert.alert('Success', 'Train updated successfully!');
    } catch (e) {
      Alert.alert('Error', e.response?.data?.message || 'Failed to update train.');
      console.error('Update train error:', e);
    }
  };

  const handleDeleteTrain = (train) => {
    Alert.alert(
      'Delete Train',
      `Are you sure you want to delete "${train.trainName}" (${train.trainNumber})?\n\nThis action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const baseUrl = await getServerBaseUrl();
              await axios.delete(`${baseUrl}/api/trains/${train._id}`);
              setTrains(prevTrains => prevTrains.filter(t => t._id !== train._id));
              Alert.alert('Success', 'Train deleted successfully!');
            } catch (e) {
              Alert.alert('Error', e.response?.data?.message || 'Failed to delete train.');
              console.error('Delete train error:', e);
            }
          },
        },
      ]
    );
  };

  const openEditModal = (train) => {
    setSelectedTrain(train);
    setTrainName(train.trainName);
    setTrainNumber(train.trainNumber);
    setCapacity(train.capacity.toString());
    setEditMode(true);
    setModalVisible(true);
  };

  const openAddModal = () => {
    setSelectedTrain(null);
    setTrainName('');
    setTrainNumber('');
    setCapacity('');
    setEditMode(false);
    setModalVisible(true);
  };

  const closeModal = () => {
    setModalVisible(false);
    setEditMode(false);
    setSelectedTrain(null);
    setTrainName('');
    setTrainNumber('');
    setCapacity('');
  };

  const renderTrainItem = ({ item }) => (
    <View style={[styles.card, { backgroundColor: theme.cardBackground }]}>
      <View style={styles.cardContent}>
        <View style={styles.cardHeader}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.trainName, { color: theme.text }]}>{item.trainName}</Text>
            <Text style={[styles.trainNumber, { color: theme.subtext }]}>#{item.trainNumber}</Text>
          </View>
          <View style={styles.actionButtons}>
            <TouchableOpacity 
              style={[styles.iconButton, { backgroundColor: '#3498db' }]} 
              onPress={() => openEditModal(item)}
            >
              <Ionicons name="pencil" size={18} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.iconButton, { backgroundColor: '#e74c3c' }]} 
              onPress={() => handleDeleteTrain(item)}
            >
              <Ionicons name="trash" size={18} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>
        <View style={styles.detailsRow}>
          <View style={styles.detailItem}>
            <Ionicons name="people" size={16} color={theme.subtext} />
            <Text style={[styles.detailText, { color: theme.subtext }]}> {item.capacity} seats</Text>
          </View>
          <View style={styles.detailItem}>
            <Ionicons name="checkmark-circle" size={16} color={item.status === 'On Time' ? '#27ae60' : '#e74c3c'} />
            <Text style={[styles.detailText, { color: theme.subtext }]}> {item.status}</Text>
          </View>
        </View>
        {item.assignedDriver && (
          <View style={styles.driverInfo}>
            <Ionicons name="person" size={14} color={theme.subtext} />
            <Text style={[styles.detailText, { color: theme.subtext }]}> Driver: {item.assignedDriver.name}</Text>
          </View>
        )}
        {item.currentLocation?.stationName && (
          <View style={styles.locationInfo}>
            <Ionicons name="location" size={14} color={theme.primary} />
            <Text style={[styles.detailText, { color: theme.subtext }]}> {item.currentLocation.stationName}</Text>
          </View>
        )}
      </View>
    </View>
  );

  if (loading && !refreshing) {
    return (
      <View style={[styles.container, styles.center, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.container, styles.center, { backgroundColor: theme.background }]}>
        <Text style={{ color: theme.text }}>{error}</Text>
        <TouchableOpacity onPress={fetchTrains} style={styles.retryButton}>
            <Text style={styles.retryButtonText}>Try Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <FlatList
        data={trains}
        renderItem={renderTrainItem}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={() => (
            <View style={styles.center}>
                <Text style={{color: theme.text}}>No trains found.</Text>
            </View>
        )}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.primary} />}
      />
      <TouchableOpacity style={[styles.fab, { backgroundColor: theme.primary }]} onPress={openAddModal}>
        <Ionicons name="add" size={30} color="#fff" />
      </TouchableOpacity>

      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={[styles.modalView, { backgroundColor: theme.cardBackground }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.text }]}>
                {editMode ? 'Edit Train' : 'Add New Train'}
              </Text>
              <TouchableOpacity onPress={closeModal}>
                <Ionicons name="close" size={24} color={theme.text} />
              </TouchableOpacity>
            </View>
            <TextInput
              style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.background }]}
              placeholder="Train Name (e.g., Udarata Menike)"
              placeholderTextColor={theme.subtext}
              value={trainName}
              onChangeText={setTrainName}
            />
            <TextInput
              style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.background }]}
              placeholder="Train Number (e.g., 1015)"
              placeholderTextColor={theme.subtext}
              value={trainNumber}
              onChangeText={setTrainNumber}
            />
            <TextInput
              style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.background }]}
              placeholder="Capacity"
              placeholderTextColor={theme.subtext}
              value={capacity}
              onChangeText={setCapacity}
              keyboardType="numeric"
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity style={[styles.button, { backgroundColor: '#95a5a6' }]} onPress={closeModal}>
                <Text style={[styles.buttonText, { color: '#fff' }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.button, { backgroundColor: theme.primary }]} 
                onPress={editMode ? handleUpdateTrain : handleAddTrain}
              >
                <Text style={[styles.buttonText, { color: '#fff' }]}>
                  {editMode ? 'Update' : 'Save'}
                </Text>
              </TouchableOpacity>
            </View>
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
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContainer: {
    padding: 10,
  },
  card: {
    padding: 15,
    marginVertical: 8,
    borderRadius: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 1 },
  },
  cardContent: {
    flex: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  trainName: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  trainNumber: {
    fontSize: 14,
    fontWeight: '600',
  },
  detailsRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 8,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailText: {
    fontSize: 13,
  },
  driverInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  locationInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  assignButton: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#3498db',
  },
  assignButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  fab: {
    position: 'absolute',
    right: 30,
    bottom: 30,
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalView: {
    width: '85%',
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    elevation: 5,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  input: {
    width: '100%',
    height: 50,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 15,
    marginBottom: 15,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 10,
  },
  button: {
    flex: 1,
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
    marginHorizontal: 5,
  },
  buttonText: {
    fontWeight: 'bold',
  },
  retryButton: {
    marginTop: 20,
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#3498db',
    borderRadius: 5,
  },
  retryButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  }
});

export default TrainManagementScreen;
