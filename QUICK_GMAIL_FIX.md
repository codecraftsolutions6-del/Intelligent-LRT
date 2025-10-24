# Quick Gmail Authentication Fix

## The Problem

You can't sign in with Gmail because the Google OAuth credentials are not properly configured for your app.

## Quick Fix (5 Minutes)

### Option 1: Use Demo Login (Fastest - No Setup Required)

**Already working in your app!**

1. Open the app
2. Scroll down to **"Demo Mode (For Testing)"**
3. Click the role you want:
   - **Login as User**
   - **Login as Admin**  
   - **Login as Super Admin**
4. ✅ Instant login!

**Or use credential login:**
1. Tap **"Use username and password instead"**
2. Enter: `jayanmihisara8@gmail.com` (for superadmin)
3. Enter any password
4. ✅ Login successful!

### Option 2: Set Up Real Gmail Auth (15-20 Minutes)

Follow the detailed guide: **`GMAIL_AUTH_SETUP_GUIDE.md`**

## Why Gmail Sign-In Isn't Working

The current client IDs in your code are from a different Google Cloud project that you don't have access to. You need to create your own.

## What You Need to Do

### Step 1: Get SHA-1 Fingerprint (Windows)

Open PowerShell and run:

```powershell
cd $env:USERPROFILE\.android
keytool -list -v -keystore debug.keystore -alias androiddebugkey -storepass android -keypass android
```

**Copy the SHA-1 fingerprint** (looks like: `A1:B2:C3:D4:...`)

### Step 2: Create Google Cloud Project

1. Go to: https://console.cloud.google.com/
2. Create new project: "Intelligent LRT"
3. Enable "Google+ API"

### Step 3: OAuth Consent Screen

1. Go to: **APIs & Services → OAuth consent screen**
2. Select: **External**
3. Fill in:
   - App name: `Intelligent LRT Management`
   - User support email: Your Gmail
   - Developer contact: Your Gmail
4. Add scopes: `userinfo.email`, `userinfo.profile`
5. **Add test users:**
   - jayanmihisara8@gmail.com
   - jayanperera0609@gmail.com
   - [Any other Gmail you want to use]
6. Click **"Publish App"** (optional but recommended)

### Step 4: Create Credentials

#### Android Client:
1. **APIs & Services → Credentials**
2. **Create Credentials → OAuth client ID**
3. Type: **Android**
4. Package name: `com.jp69.intelligentlrtmanagement`
5. SHA-1: [Paste your SHA-1 from Step 1]
6. **Create** → Copy the Client ID

#### Web Client:
1. **Create Credentials → OAuth client ID**
2. Type: **Web application**
3. Add redirect URIs:
   ```
   https://auth.expo.io/@anonymous/intelligent-lrt-management
   http://localhost:19006
   ```
4. **Create** → Copy the Client ID

### Step 5: Update Your Code

Edit: `src/utils/googleAuth.js`

Replace these lines:

```javascript
// OLD (line 11-13):
const WEB_CLIENT_ID = '1012899577234-mkntpb2dq8b577rt66v0en9uea8a7ba8.apps.googleusercontent.com';
const ANDROID_CLIENT_ID = '1012899577234-lg1aebchvnsv36tqre6oqa69p473uj2r.apps.googleusercontent.com';

// NEW:
const WEB_CLIENT_ID = 'YOUR_WEB_CLIENT_ID_FROM_STEP_4.apps.googleusercontent.com';
const ANDROID_CLIENT_ID = 'YOUR_ANDROID_CLIENT_ID_FROM_STEP_4.apps.googleusercontent.com';
```

### Step 6: Test

1. Uninstall and reinstall the app
2. Tap "Sign in with Google"
3. Select your Gmail
4. ✅ Should work!

## Adding More Gmail Accounts

### Method 1: Add as Test User

1. Go to: **OAuth consent screen → Test users**
2. Click **"Add Users"**
3. Enter Gmail address
4. Click **"Save"**
5. That Gmail can now sign in!

### Method 2: Publish Your App

1. Go to: **OAuth consent screen**
2. Click **"Publish App"**
3. Now **ANY Gmail** can sign in!

## Assign Roles to Gmail Accounts

Edit: `src/utils/googleAuth.js` (around line 112)

```javascript
// Assign roles based on email
if (userData.email === 'jayanmihisara8@gmail.com') {
  userData.role = 'superadmin';
} else if (userData.email === 'jayanperera0609@gmail.com') {
  userData.role = 'admin';
} 
// ADD MORE EMAILS HERE:
else if (userData.email === 'newadmin@gmail.com') {
  userData.role = 'admin';
}
else {
  userData.role = 'user'; // Default for all other Gmail accounts
}
```

## Common Errors & Solutions

### Error: "Sign-in failed"

**Cause:** Gmail not added as test user

**Fix:**
1. Go to OAuth consent screen
2. Add Gmail to test users
3. Try again

### Error: "Invalid client ID"

**Cause:** Wrong client ID in code

**Fix:**
1. Double-check client IDs from Google Cloud Console
2. Make sure you copied the full ID
3. Update `googleAuth.js`

### Error: "This app isn't verified"

**Cause:** App not published

**Fix:**
1. Click "Advanced"
2. Click "Go to [App Name] (unsafe)"
3. Or publish your app

### Error: "Redirect URI mismatch"

**Cause:** Redirect URI not added to Google Cloud

**Fix:**
1. Check console logs for actual redirect URI
2. Add it to Web client in Google Cloud Console
3. Common URI: `https://auth.expo.io/@anonymous/intelligent-lrt-management`

## Current Workarounds (Already in Your App)

While you set up Gmail auth, you can use:

### 1. Demo Login
```
Scroll to bottom → "Demo Mode (For Testing)"
→ Click role → Instant login
```

### 2. Credential Login
```
Tap "Use username and password instead"
→ Enter: jayanmihisara8@gmail.com
→ Enter any password
→ Login
```

### 3. Development Login
```
In credential form → Scroll down
→ "Development Mode Options"
→ Click role → Instant login
```

## Files to Check

- ✅ `GMAIL_AUTH_SETUP_GUIDE.md` - Detailed setup instructions
- ✅ `src/utils/googleAuth.js` - Where to update client IDs
- ✅ `src/utils/googleAuth.INSTRUCTIONS.js` - Template with instructions
- ✅ `src/screens/auth/LoginScreen.js` - Login UI (has demo buttons)

## Summary

**Fastest Solution:** Use demo/credential login (already working!)

**Proper Solution:** 
1. Create Google Cloud project
2. Set up OAuth consent screen
3. Create Android + Web credentials
4. Update client IDs in code
5. Add Gmail accounts as test users

**Time Required:**
- Demo login: 0 minutes (already works)
- Gmail setup: 15-20 minutes (one-time setup)

---

**Need help?** Check `GMAIL_AUTH_SETUP_GUIDE.md` for detailed instructions!
