# Setup for Your Different Gmail Account

## Quick Guide - Using Your Own Gmail

Since you're using a different Gmail account, follow these specific steps.

---

## 🎯 What You Need to Fill In

### OAuth Consent Screen Configuration

When setting up OAuth consent screen, here's exactly what to enter:

```
═══════════════════════════════════════════════════════
OAUTH CONSENT SCREEN - WHAT TO ENTER
═══════════════════════════════════════════════════════

App Information:
├── App name: Intelligent LRT Management
├── User support email: YOUR_GMAIL@gmail.com
├── App logo: [Skip - leave empty]
│
App Domain (Optional):
├── Application home page: [LEAVE EMPTY]
│   OR use: http://localhost:19006
│
├── Application privacy policy link: [LEAVE EMPTY]
├── Application terms of service link: [LEAVE EMPTY]
│
Authorized Domains:
├── [LEAVE EMPTY for testing]
│   OR add: expo.io
│   OR add: expo.dev
│
Developer Contact:
└── Email addresses: YOUR_GMAIL@gmail.com

═══════════════════════════════════════════════════════
```

---

## 📧 Add Your Gmail Account

### Step 1: Add as Test User

1. Go to: https://console.cloud.google.com/apis/credentials/consent
2. Scroll to **"Test users"** section
3. Click **"+ ADD USERS"**
4. Enter: **YOUR_GMAIL@gmail.com**
5. Click **"ADD"**
6. Click **"SAVE"**

### Step 2: Assign Role in Code

Open: `src/utils/googleAuth.js`

Find this section (around line 112):

```javascript
// Assign specific roles for known emails
if (userData.email === 'jayanmihisara8@gmail.com') {
  userData.role = 'superadmin';
} else if (userData.email === 'jayanperera0609@gmail.com') {
  userData.role = 'admin';
}
```

Add your Gmail:

```javascript
// Assign specific roles for known emails
if (userData.email === 'jayanmihisara8@gmail.com') {
  userData.role = 'superadmin';
} else if (userData.email === 'jayanperera0609@gmail.com') {
  userData.role = 'admin';
} else if (userData.email === 'YOUR_GMAIL@gmail.com') {
  userData.role = 'superadmin';  // ← Change to 'admin' or 'user' if needed
}
```

**Replace `YOUR_GMAIL@gmail.com` with your actual Gmail address!**

---

## 🏠 Home Page & Authorized Domain Options

### Option 1: Leave Everything Empty (Recommended)

**Best for testing:**
```
Application home page: [Leave empty]
Authorized domains: [Leave empty]
```

This works perfectly fine for development!

### Option 2: Use Localhost

**If Google requires something:**
```
Application home page: http://localhost:19006
Authorized domains: [Leave empty]
```

### Option 3: Use Expo Domain

**If you want to be thorough:**
```
Application home page: https://expo.dev/@anonymous/intelligent-lrt-management
Authorized domains: 
  - expo.io
  - expo.dev
```

---

## ✅ Complete Setup Checklist

### In Google Cloud Console:

- [ ] Created project: "Intelligent-LRT-Management"
- [ ] Enabled Google+ API
- [ ] OAuth consent screen configured:
  - [ ] App name: Intelligent LRT Management
  - [ ] User support email: YOUR Gmail
  - [ ] Home page: Empty (or localhost:19006)
  - [ ] Authorized domains: Empty (or expo.io)
  - [ ] Scopes: userinfo.email, userinfo.profile
  - [ ] Test users: YOUR Gmail added
  - [ ] Developer contact: YOUR Gmail
- [ ] Created Android OAuth client (with SHA-1)
- [ ] Created Web OAuth client (with redirect URI)
- [ ] Copied both client IDs

### In Your Code:

- [ ] Updated `src/utils/googleAuth.js`:
  - [ ] Replaced WEB_CLIENT_ID
  - [ ] Replaced ANDROID_CLIENT_ID
  - [ ] Added YOUR Gmail to role assignment
- [ ] Saved the file (Ctrl + S)

### Testing:

- [ ] Restarted app (npm start or press 'r')
- [ ] Tapped "Sign in with Google"
- [ ] Selected YOUR Gmail account
- [ ] Granted permissions
- [ ] Successfully signed in
- [ ] Verified correct role (superadmin/admin/user)

---

## 🎨 Visual Example

### What Your OAuth Consent Screen Should Look Like:

```
┌─────────────────────────────────────────────────────┐
│ OAuth consent screen                                │
├─────────────────────────────────────────────────────┤
│                                                     │
│ App name *                                          │
│ ┌─────────────────────────────────────────────┐   │
│ │ Intelligent LRT Management                  │   │
│ └─────────────────────────────────────────────┘   │
│                                                     │
│ User support email *                                │
│ ┌─────────────────────────────────────────────┐   │
│ │ your.email@gmail.com                        │   │
│ └─────────────────────────────────────────────┘   │
│                                                     │
│ App logo (optional)                                 │
│ ┌─────────────────────────────────────────────┐   │
│ │ [Skip this]                                 │   │
│ └─────────────────────────────────────────────┘   │
│                                                     │
│ App domain (optional)                               │
│                                                     │
│ Application home page                               │
│ ┌─────────────────────────────────────────────┐   │
│ │ [Leave empty or: http://localhost:19006]    │   │
│ └─────────────────────────────────────────────┘   │
│                                                     │
│ Authorized domains                                  │
│ ┌─────────────────────────────────────────────┐   │
│ │ [Leave empty or add: expo.io]               │   │
│ └─────────────────────────────────────────────┘   │
│                                                     │
│ Developer contact information *                     │
│ ┌─────────────────────────────────────────────┐   │
│ │ your.email@gmail.com                        │   │
│ └─────────────────────────────────────────────┘   │
│                                                     │
│         [SAVE AND CONTINUE]                         │
└─────────────────────────────────────────────────────┘
```

---

## 🔑 Your Credentials Template

Fill this out as you go:

```
═══════════════════════════════════════════════════════
MY GOOGLE CLOUD CREDENTIALS
═══════════════════════════════════════════════════════

Your Gmail: _____________________________________________

Google Cloud Project: Intelligent-LRT-Management

Android Client ID:
_________________________________________________________

Web Client ID:
_________________________________________________________

SHA-1 Fingerprint:
_________________________________________________________

Package Name: com.jp69.intelligentlrtmanagement

Redirect URI: https://auth.expo.io/@anonymous/intelligent-lrt-management

Role Assigned: [ ] superadmin  [ ] admin  [ ] user

═══════════════════════════════════════════════════════
```

---

## 💻 Code Changes Required

### File: `src/utils/googleAuth.js`

**Change 1: Update Client IDs (lines 11-13)**

```javascript
// BEFORE:
const WEB_CLIENT_ID = '1012899577234-mkntpb2dq8b577rt66v0en9uea8a7ba8.apps.googleusercontent.com';
const ANDROID_CLIENT_ID = '1012899577234-lg1aebchvnsv36tqre6oqa69p473uj2r.apps.googleusercontent.com';

// AFTER:
const WEB_CLIENT_ID = 'YOUR_WEB_CLIENT_ID.apps.googleusercontent.com';
const ANDROID_CLIENT_ID = 'YOUR_ANDROID_CLIENT_ID.apps.googleusercontent.com';
```

**Change 2: Add Your Gmail (around line 112)**

```javascript
// BEFORE:
if (userData.email === 'jayanmihisara8@gmail.com') {
  userData.role = 'superadmin';
} else if (userData.email === 'jayanperera0609@gmail.com') {
  userData.role = 'admin';
}

// AFTER:
if (userData.email === 'jayanmihisara8@gmail.com') {
  userData.role = 'superadmin';
} else if (userData.email === 'jayanperera0609@gmail.com') {
  userData.role = 'admin';
} else if (userData.email === 'YOUR_GMAIL@gmail.com') {
  userData.role = 'superadmin';
}
```

---

## 🚀 Quick Test

After setup, test with these steps:

```bash
# 1. Restart app
npm start

# 2. In Metro bundler, press 'r' to reload

# 3. In app:
#    - Tap "Sign in with Google"
#    - Select YOUR Gmail
#    - Grant permissions
#    - Should see: "Signed in as YOUR_GMAIL@gmail.com"
#    - Should have superadmin/admin/user access
```

---

## ❌ Troubleshooting Your Gmail

### Problem: "Access blocked: This app's request is invalid"

**Solution:**
```
1. Go to OAuth consent screen
2. Check "Test users" section
3. Make sure YOUR Gmail is listed
4. If not, click "+ ADD USERS" and add it
5. Try signing in again
```

### Problem: "Sign-in failed"

**Solution:**
```
1. Check YOUR Gmail is added as test user
2. Or click "PUBLISH APP" to allow any Gmail
3. Verify client IDs are correct in googleAuth.js
4. Restart the app
```

### Problem: "Wrong role (shows 'user' instead of 'superadmin')"

**Solution:**
```
1. Open src/utils/googleAuth.js
2. Find the role assignment section (line ~112)
3. Add: else if (userData.email === 'YOUR_GMAIL@gmail.com') {
         userData.role = 'superadmin';
       }
4. Save file (Ctrl + S)
5. Restart app (press 'r')
6. Sign in again
```

---

## 🎯 Summary

**For your different Gmail account:**

1. **Authorized domain:** Leave empty (or add expo.io)
2. **Home page:** Leave empty (or use http://localhost:19006)
3. **Test users:** Add YOUR Gmail
4. **Code:** Add YOUR Gmail to role assignment
5. **Test:** Sign in with YOUR Gmail

**That's it!** Your Gmail will work perfectly with the app.

---

## 📞 Still Need Help?

Check these files:
- `GOOGLE_CLOUD_SETUP_STEP_BY_STEP.md` - Detailed walkthrough
- `OAUTH_DOMAIN_SETUP.md` - Domain configuration details
- `SETUP_CHECKLIST.md` - Interactive checklist
- `QUICK_REFERENCE.md` - Quick commands
