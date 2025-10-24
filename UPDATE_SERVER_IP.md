# Quick Guide: Update Server IP Address

## Your Current IP Address

Based on Metro bundler, your computer's IP is: **192.168.8.156**

This has been added to the app configuration.

## Steps to Connect

### 1. Start the Backend Server

```bash
# Open a NEW terminal (keep app running)
cd server
npm start
```

### 2. Verify Server is Running

You should see:
```
=== SERVER STARTED SUCCESSFULLY ===
Connected to MongoDB
Server is running on port 5001

AVAILABLE IP ADDRESSES:
- Interface WiFi: http://192.168.8.156:5001/test
```

### 3. Test Server Connection

Open your browser and visit:
```
http://192.168.8.156:5001/test
```

You should see a JSON response with server information.

### 4. Reload Your App

In the Metro bundler terminal, press:
- **`r`** to reload the app

Or in the app:
- Pull down to refresh on any screen

## If IP Address Changes

Your IP address might change if:
- You reconnect to WiFi
- Your router restarts
- You switch networks

### To Update IP:

1. **Check Metro bundler output** for the new IP address
2. **Edit this file:** `src/config/apiConfig.js`
3. **Find line 33** and update:
   ```javascript
   '192.168.8.156',   // Your current WiFi IP
   ```
4. **Reload the app**

### Or Use Server Configuration Screen:

1. Login as **Super Admin**
2. Go to **Dashboard** → **Server Configuration**
3. Enter your new IP in **Manual Configuration**
4. Tap **"Set Custom IP"**
5. Tap **"Test Connection"**

## Quick Troubleshooting

### Server Not Starting?

```bash
cd server
npm install  # Install dependencies first
npm start
```

### Still Getting Network Error?

1. **Check firewall** - Allow port 5001
2. **Same network** - Device and computer on same WiFi
3. **Server running** - See "SERVER STARTED SUCCESSFULLY"
4. **Correct IP** - Match the IP from Metro bundler

### Test in Browser First

```
http://192.168.8.156:5001/test
```

If this works in browser, the app should work too.

## Current Configuration

**File:** `src/config/apiConfig.js`

**Your IP is now first in the list:**
```javascript
const commonWifiIPs = [
  '192.168.8.156',   // Your current WiFi IP ← FIRST TO TEST
  '192.168.1.100',
  '192.168.0.100',
  '192.168.121.12',
  '192.168.43.1',
];
```

This means the app will test your IP **first** for fastest connection!

## Success Indicators

✅ Server console shows "Connected to MongoDB"  
✅ Browser shows JSON response at `/test` endpoint  
✅ App logs show "✓ Found working IP: 192.168.8.156"  
✅ No more "Network Error" messages  
✅ Real data loads instead of mock data  

---

**Last Updated:** October 24, 2025  
**Your IP:** 192.168.8.156  
**Server Port:** 5001
