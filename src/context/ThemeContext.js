import React, { createContext, useState, useContext, useEffect } from 'react';
import { useColorScheme } from 'react-native';

// Create Theme Context
export const ThemeContext = createContext();

// Light and dark theme colors
export const lightThemeColors = {
  primary: '#3498db',
  primaryDark: '#2980b9',
  background: '#f4f6f8',
  backgroundLight: '#f4f6f8',
  cardLight: '#ffffff',
  cardBackground: '#ffffff',
  text: '#2c3e50',
  textDark: '#2c3e50',
  textLight: '#ffffff',
  subtext: '#7f8c8d',
  tabBarActive: '#3498db',
  tabBarInactive: '#95a5a6',
  headerBackground: '#3498db',
  headerText: '#ffffff',
  border: '#dddddd',
  borderDark: '#dddddd',
  card: '#ffffff',
  shadow: 'rgba(0, 0, 0, 0.1)',
  statusBar: 'dark',
  buttonBackground: '#3498db',
  buttonText: '#ffffff',
};

export const darkThemeColors = {
  primary: '#3498db',  // Keep blue as primary color even in dark mode
  primaryDark: '#1a2530',
  background: '#121212',
  backgroundDark: '#121212',
  cardDark: '#1e1e1e',
  cardBackground: '#1e1e1e',
  text: '#ecf0f1',
  textDark: '#121212',
  textLight: '#ecf0f1',
  subtext: '#95a5a6',
  tabBarActive: '#3498db',
  tabBarInactive: '#7f8c8d',
  headerBackground: '#2c3e50',
  headerText: '#ecf0f1',
  border: '#333333',
  borderDark: '#333333',
  card: '#1e1e1e',
  shadow: 'rgba(0, 0, 0, 0.3)',
  statusBar: 'light',
  buttonBackground: '#2c3e50',
  buttonText: '#ecf0f1',
};

export const ThemeProvider = ({ children }) => {
  const deviceColorScheme = useColorScheme();
  const [isDarkMode, setIsDarkMode] = useState(deviceColorScheme === 'dark');
  
  useEffect(() => {
    setIsDarkMode(deviceColorScheme === 'dark');
  }, [deviceColorScheme]);
  
  const toggleTheme = () => {
    setIsDarkMode(prevMode => !prevMode);
  };

  const colors = isDarkMode ? darkThemeColors : lightThemeColors;
  
  return (
    <ThemeContext.Provider value={{ isDarkMode, toggleTheme, colors }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
