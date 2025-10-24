# Google Cloud Setup - Quick Reference Card

## 🎯 What You Need

1. Gmail account
2. 20 minutes
3. PowerShell (Windows)
4. VS Code

---

## 📍 Quick Links

| Resource | URL |
|----------|-----|
| Google Cloud Console | https://console.cloud.google.com/ |
| OAuth Consent Screen | https://console.cloud.google.com/apis/credentials/consent |
| Credentials | https://console.cloud.google.com/apis/credentials |
| API Library | https://console.cloud.google.com/apis/library |

---

## 🔢 5-Step Setup

### 1️⃣ Create Project
```
console.cloud.google.com → New Project
Name: Intelligent-LRT-Management
```

### 2️⃣ Enable API
```
APIs & Services → Library → Search "Google+ API" → Enable
```

### 3️⃣ OAuth Consent
```
OAuth consent screen → External → Create
Add scopes: userinfo.email, userinfo.profile
Add test users: your Gmail accounts
```

### 4️⃣ Get SHA-1
```powershell
cd $env:USERPROFILE\.android
keytool -list -v -keystore debug.keystore -alias androiddebugkey -storepass android -keypass android
```

### 5️⃣ Create Credentials
```
Android Client:
- Package: com.jp69.intelligentlrtmanagement
- SHA-1: [Your SHA-1]

Web Client:
- Redirect: https://auth.expo.io/@anonymous/intelligent-lrt-management
```

---

## 📝 Update Code

**File:** `src/utils/googleAuth.js`

**Lines 11-13:**
```javascript
const WEB_CLIENT_ID = 'YOUR_WEB_CLIENT_ID.apps.googleusercontent.com';
const ANDROID_CLIENT_ID = 'YOUR_ANDROID_CLIENT_ID.apps.googleusercontent.com';
```

---

## 🧪 Test

```bash
npm start
# Press 'r' to reload
# Tap "Sign in with Google"
# Select Gmail → Grant permissions → Success!
```

---

## 🔧 Common Commands

### Get SHA-1 (Windows)
```powershell
cd $env:USERPROFILE\.android
keytool -list -v -keystore debug.keystore -alias androiddebugkey -storepass android -keypass android
```

### Restart App
```bash
# In Metro bundler terminal
r  # Reload
```

### Clear Cache
```bash
npm start -- --reset-cache
```

---

## ❌ Quick Fixes

| Error | Solution |
|-------|----------|
| Sign-in failed | Add Gmail as test user |
| Invalid client ID | Check client IDs in code |
| Redirect URI mismatch | Add redirect URI in console |
| App not verified | Click "Advanced" → "Go to app" |

---

## 📋 Your Info Template

```
Android Client ID: ___________________________________
Web Client ID: ________________________________________
SHA-1: ________________________________________________
Package: com.jp69.intelligentlrtmanagement
```

---

## 🎯 Role Assignment

**File:** `src/utils/googleAuth.js` (line 112)

```javascript
if (userData.email === 'jayanmihisara8@gmail.com') {
  userData.role = 'superadmin';
} else if (userData.email === 'jayanperera0609@gmail.com') {
  userData.role = 'admin';
} else {
  userData.role = 'user';
}
```

---

## 📚 Full Guides

- `GOOGLE_CLOUD_SETUP_STEP_BY_STEP.md` - Detailed walkthrough
- `SETUP_CHECKLIST.md` - Interactive checklist
- `QUICK_GMAIL_FIX.md` - Quick solutions
- `GMAIL_AUTH_SETUP_GUIDE.md` - Complete guide

---

## ⚡ Super Quick Setup (Copy-Paste)

1. **Create project** at console.cloud.google.com
2. **Enable Google+ API**
3. **OAuth consent:** External, add test users
4. **Get SHA-1:**
   ```powershell
   cd $env:USERPROFILE\.android; keytool -list -v -keystore debug.keystore -alias androiddebugkey -storepass android -keypass android
   ```
5. **Create Android client** with SHA-1
6. **Create Web client** with redirect URI
7. **Update code** in `googleAuth.js`
8. **Test** sign-in

**Done!** ✅
