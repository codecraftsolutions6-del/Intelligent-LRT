import React, { useEffect } from 'react';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { Text, TouchableOpacity, View, Alert } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../redux/slices/authSlice';

// Import ThemeContext utility
import { useTheme } from '../context/ThemeContext';

// Auth Screens
import LoginScreen from '../screens/auth/LoginScreen';

// User Screens
import UserDashboardScreen from '../screens/user/UserDashboardScreen';
import UserTicketScreen from '../screens/user/UserTicketScreen';
import UserTrackingScreen from '../screens/user/UserTrackingScreen';
import DelayPredictionScreen from '../screens/user/DelayPredictionScreen';

// Admin Screens
import AdminDashboardScreen from '../screens/admin/AdminDashboardScreen';
import AdminLiveTrackingScreen from '../screens/admin/AdminLiveTrackingScreen';

// Super Admin Screens
import SuperAdminDashboardScreen from '../screens/superAdmin/SuperAdminDashboardScreen';
import TrainManagementScreen from '../screens/superAdmin/TrainManagementScreen';
import NoticeManagementScreen from '../screens/superAdmin/NoticeManagementScreen';

// Dev Screens
import CrashLogsScreen from '../screens/dev/CrashLogsScreen';
import ServerConfigScreen from '../screens/dev/ServerConfigScreen';

// Common Screens
import ChatbotScreen from '../screens/common/ChatbotScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Reusable HeaderTitle component
const HeaderTitle = ({ title, isDarkMode }) => (
  <Text style={{ fontSize: 20, fontWeight: 'bold', color: isDarkMode ? '#FFF' : '#000' }}>
    {title}
  </Text>
);

// Logout Button Component
const LogoutButton = () => {
  const dispatch = useDispatch();
  const { isDarkMode } = useTheme();
  const handleLogout = () => dispatch(logout());

  return (
    <TouchableOpacity onPress={handleLogout} style={{ marginRight: 15 }}>
      <Ionicons name="log-out-outline" size={24} color={isDarkMode ? '#FFF' : '#000'} />
    </TouchableOpacity>
  );
};

// Theme Toggle Button Component
const ThemeToggleButton = () => {
  const { isDarkMode, toggleTheme } = useTheme();
  return (
    <TouchableOpacity onPress={toggleTheme} style={{ marginRight: 15 }}>
      <Ionicons name={isDarkMode ? "sunny-outline" : "moon-outline"} size={24} color={isDarkMode ? '#FFF' : '#000'} />
    </TouchableOpacity>
  );
};

// Common Screen Options for Tab Navigators
const commonScreenOptions = (isDarkMode) => ({
  headerStyle: { backgroundColor: isDarkMode ? '#121212' : '#FFF' },
  headerTitleStyle: { color: isDarkMode ? '#FFF' : '#000' },
  headerRight: () => (
    <View style={{ flexDirection: 'row' }}>
      <ThemeToggleButton />
      <LogoutButton />
    </View>
  ),
});

// Role-based Tab Navigators
const UserTabNavigator = () => {
  const { isDarkMode } = useTheme();
  return (
    <Tab.Navigator 
      screenOptions={({ route }) => ({
        ...commonScreenOptions(isDarkMode),
        headerShown: true,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          
          if (route.name === 'Dashboard') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Tickets') {
            iconName = focused ? 'ticket' : 'ticket-outline';
          } else if (route.name === 'Live Tracking') {
            iconName = focused ? 'location' : 'location-outline';
          } else if (route.name === 'Notices') {
            iconName = focused ? 'notifications' : 'notifications-outline';
          } else if (route.name === 'Assistant') {
            iconName = focused ? 'chatbubble-ellipses' : 'chatbubble-ellipses-outline';
          }
          
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#007AFF',
        tabBarInactiveTintColor: isDarkMode ? '#8E8E93' : '#999',
        tabBarStyle: {
          backgroundColor: isDarkMode ? '#1C1C1E' : '#FFF',
          borderTopColor: isDarkMode ? '#38383A' : '#E5E5EA',
        },
      })}
    >
      <Tab.Screen name="Dashboard" component={UserDashboardScreen} options={{ headerTitle: () => <HeaderTitle title="Dashboard" isDarkMode={isDarkMode} /> }} />
      <Tab.Screen name="Tickets" component={UserTicketScreen} options={{ headerTitle: () => <HeaderTitle title="Your Tickets" isDarkMode={isDarkMode} /> }} />
      <Tab.Screen name="Live Tracking" component={UserTrackingScreen} options={{ headerTitle: () => <HeaderTitle title="Live Tracking" isDarkMode={isDarkMode} /> }} />
      <Tab.Screen name="Notices" component={DelayPredictionScreen} options={{ headerTitle: () => <HeaderTitle title="Notices & Delays" isDarkMode={isDarkMode} /> }} />
      <Tab.Screen name="Assistant" component={ChatbotScreen} options={{ headerTitle: () => <HeaderTitle title="LRT Assistant" isDarkMode={isDarkMode} /> }} />
    </Tab.Navigator>
  );
};

const AdminTabNavigator = () => {
  const { isDarkMode } = useTheme();
  return (
    <Tab.Navigator 
      screenOptions={({ route }) => ({
        ...commonScreenOptions(isDarkMode),
        headerShown: true,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          
          if (route.name === 'AdminDashboard') {
            iconName = focused ? 'speedometer' : 'speedometer-outline';
          } else if (route.name === 'Tracking') {
            iconName = focused ? 'train' : 'train-outline';
          } else if (route.name === 'Notices') {
            iconName = focused ? 'notifications' : 'notifications-outline';
          } else if (route.name === 'Assistant') {
            iconName = focused ? 'chatbubble-ellipses' : 'chatbubble-ellipses-outline';
          }
          
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#FF9500',
        tabBarInactiveTintColor: isDarkMode ? '#8E8E93' : '#999',
        tabBarStyle: {
          backgroundColor: isDarkMode ? '#1C1C1E' : '#FFF',
          borderTopColor: isDarkMode ? '#38383A' : '#E5E5EA',
        },
      })}
    >
      <Tab.Screen name="AdminDashboard" component={AdminDashboardScreen} options={{ headerTitle: () => <HeaderTitle title="Admin Dashboard" isDarkMode={isDarkMode} /> }} />
      <Tab.Screen name="Tracking" component={AdminLiveTrackingScreen} options={{ headerTitle: () => <HeaderTitle title="Live Train Tracking" isDarkMode={isDarkMode} /> }} />
      <Tab.Screen name="Notices" component={DelayPredictionScreen} options={{ headerTitle: () => <HeaderTitle title="Notices & Alerts" isDarkMode={isDarkMode} /> }} />
      <Tab.Screen name="Assistant" component={ChatbotScreen} options={{ headerTitle: () => <HeaderTitle title="LRT Assistant" isDarkMode={isDarkMode} /> }} />
    </Tab.Navigator>
  );
};

const SuperAdminTabNavigator = () => {
  const { isDarkMode } = useTheme();
  return (
    <Tab.Navigator 
      screenOptions={({ route }) => ({
        ...commonScreenOptions(isDarkMode),
        headerShown: true,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          
          if (route.name === 'Dashboard') {
            iconName = focused ? 'grid' : 'grid-outline';
          } else if (route.name === 'Train Management') {
            iconName = focused ? 'train' : 'train-outline';
          } else if (route.name === 'Notice Management') {
            iconName = focused ? 'notifications' : 'notifications-outline';
          } else if (route.name === 'Assistant') {
            iconName = focused ? 'chatbubble-ellipses' : 'chatbubble-ellipses-outline';
          }
          
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#34C759',
        tabBarInactiveTintColor: isDarkMode ? '#8E8E93' : '#999',
        tabBarStyle: {
          backgroundColor: isDarkMode ? '#1C1C1E' : '#FFF',
          borderTopColor: isDarkMode ? '#38383A' : '#E5E5EA',
        },
      })}
    >
      <Tab.Screen name="Dashboard" component={SuperAdminDashboardScreen} options={{ headerTitle: () => <HeaderTitle title="Dashboard" isDarkMode={isDarkMode} /> }} />
      <Tab.Screen name="Train Management" component={TrainManagementScreen} options={{ headerTitle: () => <HeaderTitle title="Train Management" isDarkMode={isDarkMode} /> }} />
      <Tab.Screen name="Notice Management" component={NoticeManagementScreen} options={{ headerTitle: () => <HeaderTitle title="Notice Management" isDarkMode={isDarkMode} /> }} />
      <Tab.Screen name="Assistant" component={ChatbotScreen} options={{ headerTitle: () => <HeaderTitle title="LRT Assistant" isDarkMode={isDarkMode} /> }} />
    </Tab.Navigator>
  );
};

const SuperAdminStackNavigator = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="SuperAdminTabs" component={SuperAdminTabNavigator} />
    <Stack.Screen name="CrashLogs" component={CrashLogsScreen} options={{ headerShown: false }} />
    <Stack.Screen name="ServerConfig" component={ServerConfigScreen} options={{ headerShown: false }} />
  </Stack.Navigator>
);

// Main App Stack (Authenticated Users)
const MainStack = () => {
  const { role } = useSelector((state) => state.auth);
  switch (role) {
    case 'user': return <UserTabNavigator />;
    case 'admin': return <AdminTabNavigator />;
    case 'superadmin': return <SuperAdminStackNavigator />;
    default: return null; // Or a fallback screen
  }
};

// Auth Stack (Unauthenticated Users)
const AuthStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Login" component={LoginScreen} />
  </Stack.Navigator>
);

// Hook to track previous state
function usePrevious(value) {
  const ref = React.useRef();
  useEffect(() => { ref.current = value; }, [value]);
  return ref.current;
}

// Root component to decide which stack to show
const RootNavigator = () => {
  const { isAuthenticated, user, role } = useSelector((state) => state.auth);
  const prevIsAuthenticated = usePrevious(isAuthenticated);
  const { isDarkMode } = useTheme();
  const navigationTheme = isDarkMode ? DarkTheme : DefaultTheme;

  useEffect(() => {
    if (isAuthenticated && !prevIsAuthenticated && user) {
      const roleName = role.charAt(0).toUpperCase() + role.slice(1);
      Alert.alert('Welcome!', `Logged in as ${user.name} (${roleName})`);
    }
  }, [isAuthenticated, prevIsAuthenticated, user, role]);

  return (
    <NavigationContainer theme={navigationTheme}>
      {isAuthenticated ? <MainStack /> : <AuthStack />}
    </NavigationContainer>
  );
};

// Main App Component
const AppNavigator = () => (
  <RootNavigator />
);

export default AppNavigator;
