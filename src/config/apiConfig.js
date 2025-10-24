// API Configuration for Intelligent LRT

// Centralized API configuration for the Intelligent LRT app
import axios from 'axios';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Server port - this should match the port your backend is running on
const SERVER_PORT = 5001;

// Storage key for caching the working IP
const CACHED_IP_KEY = '@lrt_cached_server_ip';

// Detect device type and return appropriate default IPs
const getDeviceSpecificIPs = () => {
  const ips = [];
  
  // Android Emulator IPs
  if (Platform.OS === 'android') {
    ips.push('10.0.2.2');  // Standard Android Emulator
    ips.push('10.0.3.2');  // Genymotion Emulator
  }
  
  // iOS Simulator
  if (Platform.OS === 'ios') {
    ips.push('localhost');
    ips.push('127.0.0.1');
  }
  
  // Common WiFi IPs for physical devices
  // Add your computer's WiFi IP addresses here
  const commonWifiIPs = [
    '192.168.8.156',   // Your current WiFi IP (from Metro bundler)
    '192.168.1.100',   // Common router range
    '192.168.0.100',   // Common router range
    '192.168.121.12',  // Alternative WiFi IP
    '192.168.43.1',    // Mobile hotspot
  ];
  
  ips.push(...commonWifiIPs);
  
  // Web fallback
  if (Platform.OS === 'web') {
    ips.push('localhost');
    ips.push('127.0.0.1');
  }
  
  return ips;
};

// Get all possible IPs to try
const getAllPossibleIPs = () => {
  return getDeviceSpecificIPs();
};

// Track the last working IP in memory
let cachedWorkingIp = null;

// Load cached IP from storage
const loadCachedIp = async () => {
  try {
    const cached = await AsyncStorage.getItem(CACHED_IP_KEY);
    if (cached) {
      cachedWorkingIp = cached;
      console.log('Loaded cached server IP:', cached);
    }
  } catch (error) {
    console.log('Could not load cached IP:', error);
  }
};

// Save working IP to storage
const saveCachedIp = async (ip) => {
  try {
    await AsyncStorage.setItem(CACHED_IP_KEY, ip);
    cachedWorkingIp = ip;
    console.log('Cached server IP:', ip);
  } catch (error) {
    console.log('Could not cache IP:', error);
  }
};

// Test if an IP is reachable
const testIpConnection = async (ip, timeout = 3000) => {
  try {
    const response = await axios.get(`http://${ip}:${SERVER_PORT}/test`, { 
      timeout,
      validateStatus: (status) => status === 200
    });
    return response.status === 200 && response.data?.status === 'success';
  } catch (error) {
    return false;
  }
};

// Find working IP with intelligent retry logic
const findWorkingIp = async () => {
  // Load cached IP if not already loaded
  if (!cachedWorkingIp) {
    await loadCachedIp();
  }
  
  // 1. Try cached IP first (fastest)
  if (cachedWorkingIp) {
    console.log('Testing cached IP:', cachedWorkingIp);
    const works = await testIpConnection(cachedWorkingIp, 2000);
    if (works) {
      console.log('✓ Cached IP works:', cachedWorkingIp);
      return cachedWorkingIp;
    }
    console.log('✗ Cached IP failed, trying alternatives...');
  }
  
  // 2. Try all possible IPs in parallel for speed
  const possibleIPs = getAllPossibleIPs();
  console.log(`Testing ${possibleIPs.length} possible IP addresses...`);
  
  // Test all IPs in parallel with a shorter timeout
  const testPromises = possibleIPs.map(async (ip) => {
    const works = await testIpConnection(ip, 2000);
    return { ip, works };
  });
  
  try {
    const results = await Promise.all(testPromises);
    const workingIp = results.find(r => r.works);
    
    if (workingIp) {
      console.log('✓ Found working IP:', workingIp.ip);
      await saveCachedIp(workingIp.ip);
      return workingIp.ip;
    }
  } catch (error) {
    console.log('Error testing IPs in parallel:', error);
  }
  
  // 3. If parallel testing fails, try sequentially
  console.log('Parallel test failed, trying sequentially...');
  for (const ip of possibleIPs) {
    console.log('Testing IP:', ip);
    const works = await testIpConnection(ip, 3000);
    if (works) {
      console.log('✓ Found working IP:', ip);
      await saveCachedIp(ip);
      return ip;
    }
  }
  
  // 4. If all fail, return the first device-specific IP as fallback
  const fallbackIp = getDeviceSpecificIPs()[0];
  console.log('⚠ All IPs failed, using fallback:', fallbackIp);
  return fallbackIp;
};

// Base URL for API calls
export const getServerBaseUrl = async () => {
  try {
    const ip = await findWorkingIp();
    const baseUrl = `http://${ip}:${SERVER_PORT}`;
    console.log('Using server base URL:', baseUrl);
    return baseUrl;
  } catch (error) {
    console.error('Error getting server base URL:', error);
    // Return fallback URL
    const fallbackIp = getDeviceSpecificIPs()[0];
    return `http://${fallbackIp}:${SERVER_PORT}`;
  }
};

// Base URL for the train-related API endpoints
export const getApiBaseUrl = async () => {
  try {
    const ip = await findWorkingIp();
    const apiUrl = `http://${ip}:${SERVER_PORT}/api/trains`;
    console.log('Using API base URL:', apiUrl);
    return apiUrl;
  } catch (error) {
    console.error('Error getting API base URL:', error);
    // Return fallback URL
    const fallbackIp = getDeviceSpecificIPs()[0];
    return `http://${fallbackIp}:${SERVER_PORT}/api/trains`;
  }
};

// Clear cached IP (useful for troubleshooting)
export const clearCachedIp = async () => {
  try {
    await AsyncStorage.removeItem(CACHED_IP_KEY);
    cachedWorkingIp = null;
    console.log('Cleared cached IP');
  } catch (error) {
    console.error('Error clearing cached IP:', error);
  }
};

// Get current cached IP
export const getCachedIp = () => cachedWorkingIp;

// Manually set server IP (for advanced users)
export const setServerIp = async (ip) => {
  await saveCachedIp(ip);
  console.log('Manually set server IP to:', ip);
};

// Test current connection
export const testConnection = async () => {
  try {
    const baseUrl = await getServerBaseUrl();
    const response = await axios.get(`${baseUrl}/test`, { timeout: 5000 });
    return {
      success: true,
      data: response.data,
      url: baseUrl
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
      url: null
    };
  }
};
