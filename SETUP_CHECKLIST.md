# Google Cloud Setup - Quick Checklist

## ✅ Complete Setup Checklist

Follow this checklist to set up Gmail authentication for your LRT app.

---

## 📋 Pre-Setup

- [ ] Have a Gmail account ready
- [ ] Have VS Code or text editor open
- [ ] Have PowerShell/Terminal ready
- [ ] Have Notepad open to save client IDs

---

## 🌐 Part 1: Google Cloud Console

### Create Project

- [ ] Go to https://console.cloud.google.com/
- [ ] Sign in with Gmail
- [ ] Click "Select a project" → "NEW PROJECT"
- [ ] Name: `Intelligent-LRT-Management`
- [ ] Click "CREATE"
- [ ] Select the new project

### Enable API

- [ ] Go to "APIs & Services" → "Library"
- [ ] Search: "Google+ API"
- [ ] Click "ENABLE"

### OAuth Consent Screen

- [ ] Go to "OAuth consent screen"
- [ ] Select "External"
- [ ] Click "CREATE"

**App Information:**
- [ ] App name: `Intelligent LRT Management`
- [ ] User support email: [Your Gmail]
- [ ] Developer contact: [Your Gmail]
- [ ] Click "SAVE AND CONTINUE"

**Scopes:**
- [ ] Click "ADD OR REMOVE SCOPES"
- [ ] Check: `userinfo.email`
- [ ] Check: `userinfo.profile`
- [ ] Click "UPDATE"
- [ ] Click "SAVE AND CONTINUE"

**Test Users:**
- [ ] Click "+ ADD USERS"
- [ ] Add: `jayanmihisara8@gmail.com`
- [ ] Add: `jayanperera0609@gmail.com`
- [ ] Add any other Gmail accounts
- [ ] Click "ADD"
- [ ] Click "SAVE AND CONTINUE"

**Summary:**
- [ ] Click "BACK TO DASHBOARD"
- [ ] (Optional) Click "PUBLISH APP"

---

## 🔑 Part 2: Get SHA-1 Fingerprint

### Windows PowerShell

- [ ] Open PowerShell (Windows Key + X)
- [ ] Run: `cd $env:USERPROFILE\.android`
- [ ] Run: `keytool -list -v -keystore debug.keystore -alias androiddebugkey -storepass android -keypass android`
- [ ] Copy the SHA-1 fingerprint
- [ ] Save it in Notepad

**Your SHA-1:**
```
[Paste here: A1:B2:C3:...]
```

---

## 🔐 Part 3: Create OAuth Credentials

### Android Client

- [ ] Go to "APIs & Services" → "Credentials"
- [ ] Click "+ CREATE CREDENTIALS"
- [ ] Select "OAuth client ID"
- [ ] Type: "Android"
- [ ] Name: `Intelligent LRT Android`
- [ ] Package: `com.jp69.intelligentlrtmanagement`
- [ ] SHA-1: [Paste your SHA-1]
- [ ] Click "CREATE"
- [ ] **COPY the Android Client ID**
- [ ] Save it in Notepad

**Your Android Client ID:**
```
[Paste here: 1234567890-abc...apps.googleusercontent.com]
```

### Web Client

- [ ] Click "+ CREATE CREDENTIALS"
- [ ] Select "OAuth client ID"
- [ ] Type: "Web application"
- [ ] Name: `Intelligent LRT Web`
- [ ] Add redirect URI: `https://auth.expo.io/@anonymous/intelligent-lrt-management`
- [ ] Add redirect URI: `http://localhost:19006`
- [ ] Add redirect URI: `http://localhost:8081`
- [ ] Click "CREATE"
- [ ] **COPY the Web Client ID**
- [ ] Save it in Notepad

**Your Web Client ID:**
```
[Paste here: 9876543210-xyz...apps.googleusercontent.com]
```

---

## 💻 Part 4: Update Your Code

### Edit googleAuth.js

- [ ] Open VS Code
- [ ] Open file: `src/utils/googleAuth.js`
- [ ] Find line 11-13 (WEB_CLIENT_ID and ANDROID_CLIENT_ID)
- [ ] Replace WEB_CLIENT_ID with your Web Client ID
- [ ] Replace ANDROID_CLIENT_ID with your Android Client ID
- [ ] Press Ctrl + S to save

**Before:**
```javascript
const WEB_CLIENT_ID = '1012899577234-mkntpb2dq8b577rt66v0en9uea8a7ba8.apps.googleusercontent.com';
const ANDROID_CLIENT_ID = '1012899577234-lg1aebchvnsv36tqre6oqa69p473uj2r.apps.googleusercontent.com';
```

**After:**
```javascript
const WEB_CLIENT_ID = '[YOUR_WEB_CLIENT_ID]';
const ANDROID_CLIENT_ID = '[YOUR_ANDROID_CLIENT_ID]';
```

---

## 🧪 Part 5: Test

### Restart App

- [ ] Stop app (Ctrl + C)
- [ ] Run: `npm start`
- [ ] Or press `r` in Metro bundler

### Test Sign-In

- [ ] Open app
- [ ] Tap "Sign in with Google"
- [ ] Select Gmail account
- [ ] Grant permissions
- [ ] ✅ Successfully signed in!

---

## 🎯 Verification

### Check These Work:

- [ ] Can tap "Sign in with Google" button
- [ ] Google sign-in popup appears
- [ ] Can select Gmail account
- [ ] App receives user info
- [ ] User is logged in with correct role
- [ ] Can see user name/email in app
- [ ] Can log out and log back in

### Test Multiple Accounts:

- [ ] Sign in with jayanmihisara8@gmail.com (superadmin)
- [ ] Sign out
- [ ] Sign in with jayanperera0609@gmail.com (admin)
- [ ] Sign out
- [ ] Sign in with another Gmail (user)

---

## 📝 Save Your Credentials

**Important - Save this information:**

```
═══════════════════════════════════════════════════════
PROJECT CREDENTIALS
═══════════════════════════════════════════════════════

Google Cloud Project: Intelligent-LRT-Management
Project ID: [Auto-generated]

Android Client ID:
[Your Android client ID]

Web Client ID:
[Your Web client ID]

Package Name: com.jp69.intelligentlrtmanagement

SHA-1 Fingerprint:
[Your SHA-1]

Test Users:
- jayanmihisara8@gmail.com (superadmin)
- jayanperera0609@gmail.com (admin)

Redirect URIs:
- https://auth.expo.io/@anonymous/intelligent-lrt-management
- http://localhost:19006
- http://localhost:8081

═══════════════════════════════════════════════════════
```

---

## ❌ Troubleshooting

### If sign-in fails:

- [ ] Check Gmail is added as test user
- [ ] Verify client IDs are correct
- [ ] Check redirect URIs are added
- [ ] Try clearing app cache
- [ ] Uninstall and reinstall app

### If "Invalid client ID" error:

- [ ] Double-check client IDs in `googleAuth.js`
- [ ] Make sure no extra spaces
- [ ] Verify you saved the file

### If "Redirect URI mismatch":

- [ ] Check redirect URIs in Google Cloud Console
- [ ] Make sure you added: `https://auth.expo.io/@anonymous/intelligent-lrt-management`
- [ ] Check console logs for actual redirect URI

---

## 🚀 Next Steps

After successful setup:

- [ ] Add more Gmail accounts as test users
- [ ] Assign roles to different emails
- [ ] Customize OAuth consent screen
- [ ] Add app logo
- [ ] Add privacy policy (for production)
- [ ] Test on physical device
- [ ] Test on different Android versions

---

## 📚 Reference Documents

- **Detailed Guide:** `GOOGLE_CLOUD_SETUP_STEP_BY_STEP.md`
- **Quick Fix:** `QUICK_GMAIL_FIX.md`
- **Full Setup:** `GMAIL_AUTH_SETUP_GUIDE.md`
- **Code Template:** `src/utils/googleAuth.INSTRUCTIONS.js`

---

## ⏱️ Time Estimate

- Google Cloud setup: 15 minutes
- Code update: 2 minutes
- Testing: 3 minutes
- **Total: ~20 minutes**

---

## ✅ Success Criteria

You're done when:

✅ Google Cloud project created  
✅ OAuth consent screen configured  
✅ Test users added  
✅ Android and Web clients created  
✅ Client IDs copied and saved  
✅ Code updated with new client IDs  
✅ App restarted  
✅ Gmail sign-in works  
✅ Multiple accounts can sign in  
✅ Roles assigned correctly  

---

**🎉 Congratulations!**

Your LRT app now has working Gmail authentication!

All Gmail accounts you added as test users can sign in with their Google accounts and get the appropriate role (superadmin, admin, or user).
