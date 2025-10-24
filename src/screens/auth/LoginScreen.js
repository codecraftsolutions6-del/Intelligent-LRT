import React, { useCallback, useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  Image, 
  ActivityIndicator, 
  TextInput, 
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { googleSignIn } from '../../redux/slices/authSlice';
import { useGoogleAuth, getGoogleUserInfo } from '../../utils/googleAuth';
import { authenticateWithRole } from '../../utils/localAuth';

const LoginScreen = ({ navigation, route }) => {
  const dispatch = useDispatch();
  const { isLoading, error } = useSelector(state => state.auth);
  
  // State for username/password login
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showCredentialForm, setShowCredentialForm] = useState(false);
  const [loading, setLoading] = useState(false);
  
  // Use our custom Google auth hook - it returns an array, not an object
  const [request, response, promptAsync] = useGoogleAuth();
  
  // Handle credential login
  const handleCredentialLogin = () => {
    if (!username || !password) {
      Alert.alert(
        'Error', 
        'Please enter both username and password'
      );
      return;
    }
    
    // For demonstration purposes, we'll use a simple check
    // In a real app, you would validate credentials against a backend
    
    let userData = {
      id: 'credential-user-id',
      name: username.split('@')[0], // Use part before @ as name or username itself
      email: username.includes('@') ? username : `${username}@example.com`,
    };
    
    // Assign role based on username - similar to email check in Google auth
    if (username === 'jayanmihisara8@gmail.com' || username === 'jayanmihisara8') {
      userData.role = 'superadmin';
    } else if (username === 'jayanperera0609@gmail.com' || username === 'jayanperera0609') {
      userData.role = 'admin';
    } else {
      userData.role = 'user';
    }
    
    // Authentication handled by dispatch below
    dispatch(googleSignIn(userData)); // Reusing the same action for simplicity
  };
  
  // Handle Google sign-in prompt
  const handleGoogleSignIn = useCallback(async () => {
    try {
      if (!request) {
        console.log('Google Auth request not ready yet');
        Alert.alert('Authentication Error', 'Google Sign-In is not ready. Please try again in a moment.');
        return;
      }
      
      console.log('Starting Google Auth prompt...');
      // Launch the Google authentication flow - response will be handled in the useEffect
      await promptAsync();
    } catch (error) {
      console.error('Google authentication error:', error);
      Alert.alert('Authentication Error', 'There was a problem with Google Sign-In. Please try again.');
      setLoading(false);
    }
  }, [request, promptAsync]);
  
  // Process authentication response when available
  React.useEffect(() => {
    if (response) {
      console.log('Google auth response received:', response.type);
      
      if (response.type === 'success') {
        setLoading(true);
        getGoogleUserInfo(response)
          .then(userInfo => {
            console.log('Successfully processed user info:', userInfo.email);
            dispatch(googleSignIn(userInfo));
          })
          .catch(error => {
            console.error('Error processing Google auth response:', error);
            Alert.alert('Authentication Error', 'Could not complete Google Sign-In. Please try again.');
          })
          .finally(() => {
            setLoading(false);
          });
      } else if (response.type === 'error' || response.type === 'dismiss') {
        console.warn(`Google Sign-In ${response.type}ed`);
        if (response.type === 'error') {
          Alert.alert('Authentication Error', 'There was a problem with Google Sign-In. Please try again.');
        }
      }
    }
  }, [response, dispatch]);
  
  // Toggle between credential form and other login options
  const toggleCredentialForm = () => {
    setShowCredentialForm(!showCredentialForm);
  };
  
  // Demo functions for testing different roles
  const handleDemoLogin = (selectedRole) => {
    const demoUserData = {
      id: 'demo-user-id',
      name: 'Demo User',
      email: selectedRole === 'admin' ? 'demo@admin.com' : 
             selectedRole === 'superadmin' ? 'demo@super.com' : 'demo@user.com',
      role: selectedRole
    };
    
    dispatch(googleSignIn(demoUserData));
  };
  
  // Development mode fallback authentication when Google Auth is not working
  const handleDevLogin = (role) => {
    // Use the local auth helper to create user data with the specified role
    const userData = authenticateWithRole(role);
    dispatch(googleSignIn(userData));
    
    console.log(`Development login as ${role}`);
    // No need to show alert here as the useEffect for authentication will handle it
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.logoContainer}>
          <Text style={styles.appTitle}>Intelligent LRT</Text>
          <Text style={styles.appSubtitle}>Light Rail Transit Management System</Text>
          <Image 
            source={require('../../../assets/images/train-logo.png')} 
            style={styles.logo}
            resizeMode="contain"
          />
        </View>

        <View style={styles.formContainer}>
          {isLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#4285F4" />
              <Text style={styles.loadingText}>Signing in...</Text>
            </View>
          ) : (
            <>
              {showCredentialForm ? (
                <View style={styles.credentialForm}>
                  <TextInput
                    style={styles.input}
                    placeholder="Username or Email"
                    value={username}
                    onChangeText={setUsername}
                    autoCapitalize="none"
                    keyboardType="email-address"
                  />
                  
                  <TextInput
                    style={styles.input}
                    placeholder="Password"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                  />
                  
                  <TouchableOpacity 
                    style={styles.loginButton}
                    onPress={handleCredentialLogin}
                  >
                    <Text style={styles.buttonText}>Login</Text>
                  </TouchableOpacity>
                  
                  <View style={styles.optionsContainer}>
                    <TouchableOpacity 
                      style={styles.googleButton}
                      onPress={handleGoogleSignIn}
                      disabled={loading || !request}
                    >
                      <Text style={styles.googleButtonText}>
                        Sign in with Google
                      </Text>
                    </TouchableOpacity>
                    
                    <TouchableOpacity 
                      style={styles.alternateLoginButton} 
                      onPress={toggleCredentialForm}
                    >
                      <Text style={styles.alternateLoginText}>
                        {showCredentialForm ? "Return to Sign-In options" : "Use credentials instead"}
                      </Text>
                    </TouchableOpacity>

                    {/* Development Mode Section (remove in production) */}
                    <View style={styles.devModeSection}>
                      <Text style={styles.devModeTitle}>Development Mode Options</Text>
                      <Text style={styles.devModeSubtitle}>(For testing only - when Google Auth is not working)</Text>
                      
                      <View style={styles.devButtonsContainer}>
                        <TouchableOpacity 
                          style={[styles.devButton, { backgroundColor: '#4285F4' }]}
                          onPress={() => handleDevLogin('user')}
                        >
                          <Text style={styles.devButtonText}>Login as User</Text>
                        </TouchableOpacity>
                        
                        <TouchableOpacity 
                          style={[styles.devButton, { backgroundColor: '#34A853' }]}
                          onPress={() => handleDevLogin('admin')}
                        >
                          <Text style={styles.devButtonText}>Login as Admin</Text>
                        </TouchableOpacity>
                        
                        <TouchableOpacity 
                          style={[styles.devButton, { backgroundColor: '#EA4335' }]}
                          onPress={() => handleDevLogin('superadmin')}
                        >
                          <Text style={styles.devButtonText}>Login as SuperAdmin</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                </View>
              ) : (
                <View style={styles.googleContainer}>
                  <TouchableOpacity
                    style={styles.googleButton}
                    onPress={handleGoogleSignIn}
                    disabled={!request || loading}
                  >
                    <Text style={styles.buttonText}>Sign in with Google</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity onPress={toggleCredentialForm}>
                    <Text style={styles.switchText}>Use username and password instead</Text>
                  </TouchableOpacity>
                </View>
              )}
            </>
          )}
          
          {error && <Text style={styles.errorText}>{error}</Text>}

          {/* Demo login options for testing - would be removed in production */}
          <View style={styles.demoButtonsContainer}>
            <Text style={styles.demoText}>Demo Mode (For Testing)</Text>
            
            <TouchableOpacity 
              style={[styles.demoButton, styles.userButton]}
              onPress={() => handleDemoLogin('user')}
            >
              <Text style={styles.demoButtonText}>Login as User</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.demoButton, styles.adminButton]}
              onPress={() => handleDemoLogin('admin')}
            >
              <Text style={styles.demoButtonText}>Login as Admin</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.demoButton, styles.superAdminButton]}
              onPress={() => handleDemoLogin('superadmin')}
            >
              <Text style={styles.demoButtonText}>Login as Super Admin</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0f4f7',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  logo: {
    width: 120,
    height: 120,
    marginTop: 20,
  },
  appTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 10,
  },
  appSubtitle: {
    fontSize: 16,
    color: '#7f8c8d',
  },
  formContainer: {
    width: '100%',
    alignItems: 'center',
  },
  credentialForm: {
    width: '100%',
    marginBottom: 20,
  },
  input: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 5,
    marginVertical: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    width: '100%',
  },
  loginButton: {
    backgroundColor: '#3498db',
    padding: 15,
    borderRadius: 5,
    alignItems: 'center',
    marginVertical: 15,
  },
  googleContainer: {
    width: '100%',
    alignItems: 'center',
  },
  googleButton: {
    backgroundColor: '#4285F4',
    padding: 15,
    borderRadius: 5,
    alignItems: 'center',
    marginVertical: 20,
    width: '100%',
  },
  googleButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  switchText: {
    color: '#3498db',
    textAlign: 'center',
    marginVertical: 10,
  },
  loadingContainer: {
    alignItems: 'center',
    marginVertical: 20,
  },
  loadingText: {
    marginTop: 10,
    color: '#4285F4',
    fontSize: 14,
  },
  errorText: {
    color: '#e74c3c',
    textAlign: 'center',
    marginVertical: 10,
  },
  demoButtonsContainer: {
    width: '100%',
    marginTop: 10,
  },
  demoText: {
    textAlign: 'center',
    fontSize: 16,
    marginBottom: 15,
    color: '#7f8c8d',
  },
  demoSection: {
    marginTop: 30,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#e1e4e8',
    alignItems: 'center',
  },
  demoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  demoSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 15,
  },
  demoButton: {
    padding: 12,
    borderRadius: 8,
    marginVertical: 8,
    alignItems: 'center',
    elevation: 2,
    width: '100%',
  },
  demoButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  userButton: {
    backgroundColor: '#3498db',
  },
  adminButton: {
    backgroundColor: '#2ecc71',
  },
  superAdminButton: {
    backgroundColor: '#9b59b6',
  }
});

export default LoginScreen;
