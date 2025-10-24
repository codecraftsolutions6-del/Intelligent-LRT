import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Modal, TextInput, Button, Alert, ActivityIndicator, RefreshControl } from 'react-native';
import axios from 'axios';
import { useTheme } from '../../context/ThemeContext';
import { Picker } from '@react-native-picker/picker';
import { getServerBaseUrl } from '../../config/apiConfig';
import { useSelector } from 'react-redux';

const NoticeManagementScreen = () => {
  const { colors: theme } = useTheme();
  const { user } = useSelector((state) => state.auth);
  const [notices, setNotices] = useState([]);
  const [trains, setTrains] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [newNotice, setNewNotice] = useState({ title: '', content: '', type: 'Special', relatedTrainId: null });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchNotices = useCallback(async () => {
    try {
      const baseUrl = await getServerBaseUrl();
      const response = await axios.get(`${baseUrl}/api/notices`);
      setNotices(response.data);
    } catch (error) {
      Alert.alert('Error', 'Failed to fetch notices.');
      console.error('Fetch notices error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  const fetchTrains = async () => {
    try {
      const baseUrl = await getServerBaseUrl();
      const response = await axios.get(`${baseUrl}/api/trains`);
      setTrains(response.data);
    } catch (error) {
      Alert.alert('Error', 'Failed to fetch trains for notice creation.');
      console.error('Fetch trains error:', error);
    }
  };

  useEffect(() => {
    fetchNotices();
    fetchTrains();
  }, [fetchNotices]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchNotices();
  };

  const handleAddNotice = async () => {
    if (!newNotice.title || !newNotice.content) {
      Alert.alert('Validation Error', 'Please fill in all fields.');
      return;
    }
    try {
      const baseUrl = await getServerBaseUrl();
      // Only include createdBy if we have a valid ObjectId-like user ID
      const noticeData = { ...newNotice };
      
      // Remove createdBy for now since we don't have real user ObjectIds
      // In production, you would use: createdBy: user?._id
      delete noticeData.createdBy;
      
      await axios.post(`${baseUrl}/api/notices`, noticeData);
      setModalVisible(false);
      setNewNotice({ title: '', content: '', type: 'Special', relatedTrainId: null });
      Alert.alert('Success', 'Notice added successfully!');
      fetchNotices(); // Refresh the list
    } catch (error) {
      Alert.alert('Error', 'Could not add notice.');
      console.error('Add notice error:', error);
      console.error('Error response:', error.response?.data);
    }
  };

  const handleDeleteNotice = async (id) => {
    try {
      const baseUrl = await getServerBaseUrl();
      await axios.delete(`${baseUrl}/api/notices/${id}`);
      Alert.alert('Success', 'Notice deleted successfully!');
      fetchNotices(); // Refresh the list
    } catch (error) {
      Alert.alert('Error', 'Could not delete notice.');
      console.error('Delete notice error:', error);
    }
  };

  const renderNotice = ({ item }) => (
    <View style={[styles.noticeCard, { backgroundColor: theme.cardBackground }]}>
      <View style={styles.noticeHeader}>
        <Text style={[styles.noticeTitle, { color: theme.text }]}>{item.title}</Text>
        <Text style={[styles.noticeType, { color: theme.primary }]}>{item.type}</Text>
      </View>
      <Text style={[styles.noticeContent, { color: theme.text }]}>{item.content}</Text>
      {item.relatedTrain && (
        <Text style={[styles.noticeMeta, { color: theme.secondaryText }]}>
          Related Train: {item.relatedTrain.trainName} ({item.relatedTrain.trainNumber})
        </Text>
      )}
      <TouchableOpacity style={styles.deleteButton} onPress={() => handleDeleteNotice(item._id)}>
        <Text style={styles.deleteButtonText}>Delete</Text>
      </TouchableOpacity>
    </View>
  );

  if (loading) {
    return <ActivityIndicator size="large" color={theme.primary} style={{ flex: 1 }} />;
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <FlatList
        data={notices}
        renderItem={renderNotice}
        keyExtractor={(item) => item._id}
        ListEmptyComponent={<Text style={{ color: theme.text, textAlign: 'center', marginTop: 20 }}>No notices found.</Text>}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[theme.primary]} tintColor={theme.primary} />}
      />
      <TouchableOpacity style={[styles.fab, { backgroundColor: theme.primary }]} onPress={() => setModalVisible(true)}>
        <Text style={styles.fabIcon}>+</Text>
      </TouchableOpacity>

      <Modal animationType="slide" transparent={true} visible={modalVisible}>
        <View style={styles.modalContainer}>
          <View style={[styles.modalView, { backgroundColor: theme.cardBackground }]}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>Add New Notice</Text>
            <TextInput
              style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.inputBackground }]}
              placeholder="Title"
              placeholderTextColor={theme.secondaryText}
              value={newNotice.title}
              onChangeText={(text) => setNewNotice({ ...newNotice, title: text })}
            />
            <TextInput
              style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.inputBackground, height: 100 }]}
              placeholder="Content"
              placeholderTextColor={theme.secondaryText}
              value={newNotice.content}
              onChangeText={(text) => setNewNotice({ ...newNotice, content: text })}
              multiline
            />
            <Picker
              selectedValue={newNotice.type}
              style={{ width: '100%', color: theme.text, backgroundColor: theme.inputBackground, marginBottom: 15 }}
              onValueChange={(itemValue) => setNewNotice({ ...newNotice, type: itemValue, relatedTrainId: null })}
            >
              <Picker.Item label="Special" value="Special" />
              <Picker.Item label="Delay" value="Delay" />
              <Picker.Item label="Cancellation" value="Cancellation" />
            </Picker>

            {(newNotice.type === 'Delay' || newNotice.type === 'Cancellation') && (
              <Picker
                selectedValue={newNotice.relatedTrainId}
                style={{ width: '100%', color: theme.text, backgroundColor: theme.inputBackground, marginBottom: 15 }}
                onValueChange={(itemValue) => setNewNotice({ ...newNotice, relatedTrainId: itemValue })}
              >
                <Picker.Item label="Select a train..." value={null} />
                {trains.map(train => (
                  <Picker.Item key={train._id} label={`${train.trainName} (${train.trainNumber})`} value={train._id} />
                ))}
              </Picker>
            )}

            <View style={styles.buttonContainer}>
              <Button title="Cancel" onPress={() => setModalVisible(false)} color={theme.secondaryText} />
              <Button title="Add Notice" onPress={handleAddNotice} color={theme.primary} />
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
    padding: 10,
  },
  fab: {
    position: 'absolute',
    bottom: 30,
    right: 30,
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
  },
  fabIcon: {
    fontSize: 30,
    color: 'white',
  },
  noticeCard: {
    padding: 15,
    borderRadius: 8,
    marginVertical: 8,
    elevation: 3,
  },
  noticeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  noticeTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  noticeType: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  noticeContent: {
    fontSize: 16,
    marginBottom: 10,
  },
  noticeMeta: {
    fontSize: 12,
    fontStyle: 'italic',
  },
  deleteButton: {
    alignSelf: 'flex-end',
    marginTop: 10,
    padding: 8,
    backgroundColor: '#ff4444',
    borderRadius: 5,
  },
  deleteButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalView: {
    width: '90%',
    padding: 20,
    borderRadius: 10,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    width: '100%',
    padding: 10,
    borderWidth: 1,
    borderRadius: 5,
    marginBottom: 15,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 10,
  },
});

export default NoticeManagementScreen;
