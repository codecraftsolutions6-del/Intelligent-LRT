/**
 * GOOGLE AUTHENTICATION SETUP INSTRUCTIONS
 * =========================================
 * 
 * IMPORTANT: You need to set up your own Google OAuth credentials!
 * 
 * Follow these steps:
 * 
 * 1. Go to Google Cloud Console: https://console.cloud.google.com/
 * 2. Create a new project (or select existing)
 * 3. Enable Google+ API
 * 4. Configure OAuth consent screen:
 *    - Add your Gmail as test user
 *    - Add all Gmail accounts you want to allow
 * 5. Create credentials:
 *    - Create "OAuth client ID" for Android
 *    - Create "OAuth client ID" for Web
 * 6. Copy your client IDs and paste them below
 * 
 * See GMAIL_AUTH_SETUP_GUIDE.md for detailed instructions!
 */

import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import { useEffect } from 'react';
import { Platform } from 'react-native';

// Important: This tells Expo to handle the redirect
WebBrowser.maybeCompleteAuthSession();

// ============================================================================
// REPLACE THESE WITH YOUR OWN CLIENT IDs FROM GOOGLE CLOUD CONSOLE
// ============================================================================

// TODO: Get this from Google Cloud Console → Credentials → Web client
const WEB_CLIENT_ID = 'YOUR_WEB_CLIENT_ID_HERE.apps.googleusercontent.com';

// TODO: Get this from Google Cloud Console → Credentials → Android client
const ANDROID_CLIENT_ID = 'YOUR_ANDROID_CLIENT_ID_HERE.apps.googleusercontent.com';

// TODO: If you're using your own Expo account, update this:
// Format: https://auth.expo.io/@YOUR_EXPO_USERNAME/intelligent-lrt-management
const REDIRECT_URI = 'https://auth.expo.io/@anonymous/intelligent-lrt-management';

// ============================================================================
// CONFIGURATION VALIDATION
// ============================================================================

const isConfigured = 
  WEB_CLIENT_ID !== 'YOUR_WEB_CLIENT_ID_HERE.apps.googleusercontent.com' &&
  ANDROID_CLIENT_ID !== 'YOUR_ANDROID_CLIENT_ID_HERE.apps.googleusercontent.com';

if (!isConfigured) {
  console.warn('⚠️  GOOGLE AUTH NOT CONFIGURED!');
  console.warn('📖 Please read GMAIL_AUTH_SETUP_GUIDE.md for setup instructions');
  console.warn('🔑 You need to add your own Google OAuth client IDs');
}

// Log environment details - helpful for debugging
console.log('Google Auth Environment:', { 
  platform: Platform.OS,
  configured: isConfigured,
  redirectUri: REDIRECT_URI,
});

/**
 * Hook for Google authentication with expo-auth-session
 * @returns {Array} Array containing request, response, and promptAsync function
 */
export const useGoogleAuth = () => {
  // Log all auth configuration - helpful for debugging
  console.log('Google Auth Configuration:', { 
    webClientId: WEB_CLIENT_ID.substring(0, 20) + '...',
    androidClientId: ANDROID_CLIENT_ID.substring(0, 20) + '...',
    redirectUri: REDIRECT_URI,
    platform: Platform.OS,
    useProxy: true,
  });

  const [request, response, promptAsync] = Google.useAuthRequest({
    clientId: WEB_CLIENT_ID,          // For web and Expo Go
    androidClientId: ANDROID_CLIENT_ID, // For Android standalone builds
    scopes: ['profile', 'email'],
    redirectUri: REDIRECT_URI,
    useProxy: true,                   // Critical for Expo Go
    responseType: 'token',            // We will receive access_token
  });
  
  useEffect(() => {
    if (response?.type === 'success') {
      console.log('✅ Google auth successful, received token');
    } else if (response?.type === 'error') {
      console.error('❌ Google auth error:', response.error);
    } else if (response?.type === 'dismiss') {
      console.log('ℹ️  Google auth dismissed by user');
    }
  }, [response]);

  return [request, response, promptAsync];
};

/**
 * Get user information from Google using the provided authentication response
 * @param {Object} response - The authentication response from Google
 * @returns {Promise<Object>} User data with determined role
 */
export const getGoogleUserInfo = async (response) => {
  try {
    // Log response for debugging (but mask sensitive information)
    console.log('Processing Google auth response:', {
      type: response?.type,
      hasParams: !!response?.params,
      hasToken: !!response?.params?.access_token,
    });

    if (!response || response.type !== 'success') {
      throw new Error(`Authentication failed: ${response?.type || 'No response'}`);
    }

    // Get the access token from the response params
    const { access_token } = response.params;
    if (!access_token) {
      throw new Error('No access token returned by Google');
    }

    console.log(`Access token received (length: ${access_token.length})`);

    // Fetch user profile using the token
    console.log('Fetching user profile from Google API...');
    const res = await fetch('https://www.googleapis.com/userinfo/v2/me', {
      headers: { Authorization: `Bearer ${access_token}` },
    });
    
    // Handle potential API errors
    if (!res.ok) {
      const errorText = await res.text();
      console.error('Google API error:', { status: res.status, body: errorText });
      throw new Error(`Failed to fetch user info: ${res.status}`);
    }
    
    const googleData = await res.json();
    console.log('✅ Google user info received:', googleData.email);

    // Build user object
    const userData = {
      id: googleData.id,
      email: googleData.email,
      name: googleData.name || googleData.email.split('@')[0],
      picture: googleData.picture,
      role: 'user', // Default role
    };
    
    // ========================================================================
    // ROLE ASSIGNMENT - Customize this based on your requirements
    // ========================================================================
    
    // Assign specific roles for known emails
    if (userData.email === 'jayanmihisara8@gmail.com') {
      userData.role = 'superadmin';
    } else if (userData.email === 'jayanperera0609@gmail.com') {
      userData.role = 'admin';
    }
    
    // TODO: Add more email-to-role mappings here:
    // else if (userData.email === 'another@gmail.com') {
    //   userData.role = 'admin';
    // }
    
    // All other Gmail accounts get 'user' role by default
    
    console.log(`✅ Authentication successful: ${userData.email} (${userData.role})`);
    return userData;
  } catch (error) {
    console.error('❌ Error processing Google authentication:', error.message);
    throw error;
  }
};

/**
 * Add a new Gmail account with a specific role
 * 
 * To add a new Gmail account:
 * 1. Add the email as a test user in Google Cloud Console
 * 2. Add the email-to-role mapping in getGoogleUserInfo() above
 * 3. Test sign-in with that Gmail account
 * 
 * Example:
 * if (userData.email === 'newuser@gmail.com') {
 *   userData.role = 'admin';
 * }
 */

// Export configuration status for debugging
export const isGoogleAuthConfigured = isConfigured;
