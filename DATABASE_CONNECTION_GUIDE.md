## Database Connection Guide - LRT Application

## Overview

This guide ensures that **any device** with your LRT application code can properly fetch data from the MongoDB Atlas database. The application now includes intelligent connection handling, automatic IP discovery, and comprehensive troubleshooting tools.

## 🎯 Key Features

### 1. **Automatic IP Discovery**
- Detects device type (Android Emulator, iOS Simulator, Physical Device)
- Tests multiple IP addresses in parallel
- Caches working IP for faster subsequent connections
- Falls back gracefully when server is unavailable

### 2. **Smart Connection Management**
- Platform-specific IP handling
- Persistent IP caching using AsyncStorage
- Parallel connection testing for speed
- Sequential fallback for reliability

### 3. **Server Configuration Screen**
- Visual connection testing
- Manual IP configuration
- Common IP presets
- Real-time server status
- Database connection verification

## 📱 Device-Specific Configuration

### Android Emulator
**Default IP:** `10.0.2.2`

The Android Emulator uses a special IP address to access the host machine's localhost.

```javascript
// Automatically detected and used
Platform.OS === 'android' → Uses 10.0.2.2
```

### iOS Simulator
**Default IP:** `localhost` or `127.0.0.1`

iOS Simulator can directly access localhost.

```javascript
// Automatically detected and used
Platform.OS === 'ios' → Uses localhost
```

### Physical Android/iOS Device
**Default IP:** Your computer's WiFi IP address

Physical devices need your computer's actual IP address on the local network.

**How to find your IP:**

**Windows:**
```bash
ipconfig
# Look for "IPv4 Address" under your WiFi adapter
# Example: 192.168.1.100
```

**Mac/Linux:**
```bash
ifconfig
# Look for "inet" under en0 or wlan0
# Example: 192.168.1.100
```

**Or check server console:**
When you start the server, it displays all available IP addresses:
```
=== SERVER STARTED SUCCESSFULLY ===
Server is running on port 5001
Listening on all network interfaces (0.0.0.0)

AVAILABLE IP ADDRESSES:
- Interface WiFi: http://192.168.121.12:5001/test
- Interface Ethernet: http://192.168.1.100:5001/test
```

## 🚀 Setup Instructions

### Step 1: Start the Backend Server

```bash
cd server
npm install
npm start
```

The server will:
- Connect to MongoDB Atlas
- Listen on port 5001
- Display all available IP addresses
- Show connection URLs for testing

### Step 2: Configure the App

#### Option A: Automatic (Recommended)

The app will automatically:
1. Detect your device type
2. Test appropriate IP addresses
3. Cache the working IP
4. Connect to the server

**No manual configuration needed!**

#### Option B: Manual Configuration

If automatic detection fails:

1. **Open the app as Super Admin**
2. **Navigate to:** Dashboard → Server Configuration
3. **Test Connection** to see current status
4. **Enter your server IP** in the Manual Configuration section
5. **Tap "Set Custom IP"**
6. **Test Connection** again to verify

### Step 3: Verify Connection

Use the Server Configuration screen to:
- ✅ Test connection status
- ✅ View server information
- ✅ Check database connection
- ✅ See current IP address

## 🔧 API Configuration Details

### File: `src/config/apiConfig.js`

This file handles all connection logic:

```javascript
// Key Functions:

getServerBaseUrl()
// Returns: http://[detected-ip]:5001
// Automatically finds and caches working IP

getApiBaseUrl()
// Returns: http://[detected-ip]:5001/api/trains
// For train-specific endpoints

testConnection()
// Tests current connection and returns status

clearCachedIp()
// Clears saved IP, forces new discovery

setServerIp(ip)
// Manually set server IP address
```

### How It Works

```
App Starts
    ↓
Load Cached IP from AsyncStorage
    ↓
Test Cached IP (2s timeout)
    ↓
Success? → Use Cached IP ✓
    ↓
Failed? → Test All Possible IPs in Parallel
    ↓
Found Working IP? → Cache It & Use It ✓
    ↓
All Failed? → Use Device-Specific Fallback
```

### IP Priority Order

1. **Cached IP** (from previous successful connection)
2. **Device-Specific IPs** (based on Platform.OS)
3. **Common WiFi IPs** (192.168.x.x ranges)
4. **Fallback IP** (device-specific default)

## 🌐 Network Requirements

### Same Network Requirement

For physical devices, ensure:
- ✅ Device and computer on **same WiFi network**
- ✅ No VPN interfering with local network
- ✅ Router allows device-to-device communication
- ✅ Firewall allows port 5001

### Firewall Configuration

**Windows:**
```powershell
# Run as Administrator
New-NetFirewallRule -DisplayName "LRT Server" -Direction Inbound -LocalPort 5001 -Protocol TCP -Action Allow
```

**Mac:**
```bash
# System Preferences → Security & Privacy → Firewall → Firewall Options
# Add Node.js and allow incoming connections
```

**Or use the provided script:**
```bash
cd server
# Windows PowerShell (as Administrator)
.\allow-firewall.ps1
```

## 📊 MongoDB Atlas Connection

### Database Configuration

The server connects to MongoDB Atlas (cloud database):

```javascript
// server/.env
MONGODB_URI=mongodb+srv://lrt-admin:Sj0k80NUWfvhFFPl@cluster0.ubpov8g.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0
PORT=5001
```

### Benefits of Cloud Database

✅ **Accessible from anywhere** - No local database setup needed  
✅ **Persistent data** - Data survives server restarts  
✅ **Scalable** - Handles multiple connections  
✅ **Reliable** - Automatic backups and redundancy  
✅ **Secure** - Encrypted connections  

### Connection Verification

The `/test` endpoint verifies:
- Server is running
- Database is connected
- Network is accessible

Response example:
```json
{
  "status": "success",
  "message": "Server is running",
  "server": {
    "hostname": "YOUR-COMPUTER",
    "platform": "win32",
    "nodeVersion": "v18.x.x"
  },
  "database": {
    "connected": true,
    "name": "test"
  }
}
```

## 🛠️ Troubleshooting

### Problem: "Network Error" on App

**Solutions:**

1. **Check Server is Running**
   ```bash
   # Should see "SERVER STARTED SUCCESSFULLY"
   cd server
   npm start
   ```

2. **Verify IP Address**
   - Check server console for available IPs
   - Use Server Configuration screen to test
   - Try manual IP configuration

3. **Check Network**
   - Same WiFi network?
   - VPN disabled?
   - Firewall allowing port 5001?

4. **Test Connection**
   - Open browser: `http://[your-ip]:5001/test`
   - Should see JSON response
   - If works in browser, app should work too

5. **Clear Cache**
   - Server Configuration → Clear Cached IP
   - Force new IP discovery

### Problem: "Cannot Connect to Database"

**Solutions:**

1. **Check MongoDB URI**
   ```bash
   # Verify server/.env has correct MONGODB_URI
   cat server/.env
   ```

2. **Test Database Connection**
   ```bash
   cd server
   node testConnection.js
   ```

3. **Check Internet Connection**
   - MongoDB Atlas requires internet
   - Verify your internet is working

### Problem: Works on Emulator, Not on Physical Device

**Solutions:**

1. **Use Correct IP**
   - Emulator: `10.0.2.2`
   - Physical Device: Your computer's WiFi IP (e.g., `192.168.1.100`)

2. **Same Network**
   - Connect device to same WiFi as computer
   - Disable mobile data temporarily

3. **Firewall**
   - Allow port 5001 through firewall
   - Try disabling firewall temporarily to test

### Problem: Slow Connection

**Solutions:**

1. **Check Network Speed**
   - Slow WiFi can cause delays
   - Try moving closer to router

2. **Reduce Timeout**
   ```javascript
   // In apiConfig.js, reduce timeout
   { timeout: 2000 } // Instead of 5000
   ```

3. **Use Cached IP**
   - After first successful connection, subsequent connections are faster
   - Cached IP is tested first

## 📱 Using Server Configuration Screen

### Access

1. Login as **Super Admin**
2. Go to **Dashboard**
3. Tap **"Server Configuration"**

### Features

#### Connection Status
- Current IP address
- Server hostname
- Database status
- Platform information

#### Test Connection
- One-tap connection testing
- Visual success/failure indicators
- Detailed error messages

#### Manual Configuration
- Enter custom IP address
- Quick-set common IPs
- Save and test immediately

#### Common IP Presets
- Android Emulator: `10.0.2.2`
- iOS Simulator: `localhost`
- Genymotion: `10.0.3.2`
- Mobile Hotspot: `192.168.43.1`

#### Actions
- Clear cached IP
- Force new discovery
- Reset configuration

## 🔐 Security Considerations

### Current Setup
- ✅ CORS enabled for all origins (development)
- ✅ MongoDB connection encrypted
- ✅ No sensitive data in client code
- ✅ Environment variables for credentials

### Production Recommendations
- 🔒 Restrict CORS to specific origins
- 🔒 Use HTTPS for API calls
- 🔒 Implement authentication tokens
- 🔒 Rate limiting on API endpoints
- 🔒 Input validation and sanitization

## 📝 Configuration Files

### `src/config/apiConfig.js`
- Client-side API configuration
- IP discovery and caching
- Connection testing utilities

### `server/.env`
- MongoDB connection string
- Server port configuration
- Environment-specific settings

### `server/server.js`
- Express server setup
- CORS configuration
- Route definitions
- Database connection

## 🎓 Best Practices

### For Developers

1. **Always start server first**
   ```bash
   cd server && npm start
   ```

2. **Check server console for IPs**
   - Note the displayed IP addresses
   - Use appropriate IP for your device

3. **Use Server Configuration screen**
   - Test connection before debugging
   - Verify server and database status

4. **Clear cache when changing networks**
   - Different WiFi = different IP
   - Clear cached IP to force rediscovery

### For Users

1. **Ensure same WiFi network**
2. **Check server is running**
3. **Use Server Configuration to test**
4. **Contact admin if issues persist**

## 🚀 Quick Start Checklist

- [ ] MongoDB Atlas credentials in `server/.env`
- [ ] Server dependencies installed (`npm install`)
- [ ] Server running (`npm start`)
- [ ] Firewall allows port 5001
- [ ] Device on same WiFi (for physical devices)
- [ ] App installed and running
- [ ] Test connection via Server Configuration screen
- [ ] Verify database connection status

## 📞 Support

### Common Commands

```bash
# Start server
cd server && npm start

# Test database connection
cd server && node testConnection.js

# Check your IP (Windows)
ipconfig

# Check your IP (Mac/Linux)
ifconfig

# Test server from browser
# Open: http://[your-ip]:5001/test
```

### Logs to Check

1. **Server Console**
   - Connection status
   - Available IPs
   - Database status
   - API requests

2. **App Console**
   - IP discovery process
   - Connection attempts
   - Cached IP usage
   - Error messages

3. **Server Configuration Screen**
   - Visual connection status
   - Server information
   - Database status

## 🎉 Success Indicators

You know everything is working when:

✅ Server console shows "Connected to MongoDB"  
✅ Server displays available IP addresses  
✅ App connects automatically on first launch  
✅ Server Configuration shows green checkmark  
✅ Database status shows "Connected"  
✅ App loads data successfully  
✅ No network errors in console  

---

**Version:** 2.0  
**Last Updated:** October 24, 2025  
**Status:** ✅ Production Ready with Enhanced Connection Management
