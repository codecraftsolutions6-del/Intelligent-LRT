# Gmail Authentication Setup Guide

## Current Issue

You're experiencing problems with Gmail sign-in because the Google OAuth credentials need to be properly configured for your app. This guide will help you set up Gmail authentication to work with multiple Google accounts.

## The Problem

Your current setup has:
- Hardcoded client IDs that may not match your Google Cloud project
- Redirect URI that's using `@anonymous` which limits functionality
- Missing proper OAuth consent screen configuration

## Solution: Complete Google OAuth Setup

### Step 1: Create Google Cloud Project

1. **Go to Google Cloud Console**
   - Visit: https://console.cloud.google.com/
   - Sign in with your Gmail account

2. **Create New Project**
   - Click "Select a project" → "New Project"
   - Project name: `Intelligent LRT Management`
   - Click "Create"

3. **Enable Google+ API**
   - Go to "APIs & Services" → "Library"
   - Search for "Google+ API"
   - Click "Enable"

### Step 2: Configure OAuth Consent Screen

1. **Go to OAuth Consent Screen**
   - Navigate to: APIs & Services → OAuth consent screen
   - Select "External" (allows any Gmail user)
   - Click "Create"

2. **Fill App Information**
   ```
   App name: Intelligent LRT Management
   User support email: [Your Gmail]
   Developer contact: [Your Gmail]
   ```

3. **Add Scopes**
   - Click "Add or Remove Scopes"
   - Add these scopes:
     - `userinfo.email`
     - `userinfo.profile`
   - Click "Update"

4. **Add Test Users** (Important!)
   - Click "Add Users"
   - Add all Gmail accounts you want to test with:
     - jayanmihisara8@gmail.com
     - jayanperera0609@gmail.com
     - [Any other Gmail accounts]
   - Click "Save and Continue"

5. **Publish App** (Optional but recommended)
   - Go back to OAuth consent screen
   - Click "Publish App"
   - This allows any Gmail user to sign in

### Step 3: Create OAuth Credentials

#### For Android (Development Build)

1. **Get SHA-1 Certificate Fingerprint**

   **Windows (PowerShell):**
   ```powershell
   cd C:\Users\[YourUsername]\.android
   keytool -list -v -keystore debug.keystore -alias androiddebugkey -storepass android -keypass android
   ```

   **Copy the SHA-1 fingerprint** (looks like: `A1:B2:C3:...`)

2. **Create Android OAuth Client**
   - Go to: APIs & Services → Credentials
   - Click "Create Credentials" → "OAuth client ID"
   - Application type: "Android"
   - Name: `Intelligent LRT Android`
   - Package name: `com.jp69.intelligentlrtmanagement`
   - SHA-1 certificate fingerprint: [Paste your SHA-1]
   - Click "Create"
   - **Copy the Client ID** (save it!)

#### For Web (Expo Go & Web)

1. **Create Web OAuth Client**
   - Click "Create Credentials" → "OAuth client ID"
   - Application type: "Web application"
   - Name: `Intelligent LRT Web`
   
2. **Add Authorized Redirect URIs**
   - Click "Add URI" and add these:
   ```
   https://auth.expo.io/@anonymous/intelligent-lrt-management
   http://localhost:19006
   http://localhost:8081
   ```
   
3. **Click "Create"**
   - **Copy the Client ID** (save it!)

### Step 4: Update Your App Configuration

1. **Update `src/utils/googleAuth.js`**

Replace the client IDs with your new ones:

```javascript
// Replace these with YOUR client IDs from Google Cloud Console
const WEB_CLIENT_ID = 'YOUR_WEB_CLIENT_ID_HERE.apps.googleusercontent.com';
const ANDROID_CLIENT_ID = 'YOUR_ANDROID_CLIENT_ID_HERE.apps.googleusercontent.com';
```

2. **Update Redirect URI** (if needed)

If you're using a different Expo account:
```javascript
const redirectUri = 'https://auth.expo.io/@YOUR_EXPO_USERNAME/intelligent-lrt-management';
```

### Step 5: Test the Setup

1. **Clear App Data**
   - Uninstall and reinstall the app
   - Or clear app data in device settings

2. **Test Sign-In**
   - Open the app
   - Tap "Sign in with Google"
   - Select your Gmail account
   - Grant permissions
   - Should successfully sign in!

## How to Add Multiple Gmail Accounts

### Method 1: OAuth Consent Screen (Recommended)

If your app is **Published**:
- Any Gmail user can sign in
- No need to add test users

If your app is **In Testing**:
- Add users in OAuth consent screen → Test users
- Each Gmail must be added individually

### Method 2: Role-Based Access

Current implementation assigns roles based on email:

```javascript
// In googleAuth.js
if (userData.email === 'jayanmihisara8@gmail.com') {
  userData.role = 'superadmin';
} else if (userData.email === 'jayanperera0609@gmail.com') {
  userData.role = 'admin';
} else {
  userData.role = 'user'; // All other Gmail accounts
}
```

**To add more accounts:**
1. Add them as test users in Google Cloud Console
2. They'll automatically get 'user' role
3. To give admin/superadmin role, add their email to the code above

## Troubleshooting

### Issue: "Sign-in failed" or "Authentication Error"

**Solution:**
1. Check if Gmail is added as test user
2. Verify client IDs are correct
3. Check redirect URI matches exactly
4. Clear app cache and try again

### Issue: "This app isn't verified"

**Solution:**
1. Click "Advanced" → "Go to [App Name] (unsafe)"
2. Or publish your app in OAuth consent screen

### Issue: "Invalid client ID"

**Solution:**
1. Double-check client IDs in `googleAuth.js`
2. Make sure you're using the correct client ID for the platform
3. Verify package name matches: `com.jp69.intelligentlrtmanagement`

### Issue: "Redirect URI mismatch"

**Solution:**
1. Check console logs for actual redirect URI being used
2. Add that exact URI to Google Cloud Console
3. Common URIs to add:
   - `https://auth.expo.io/@anonymous/intelligent-lrt-management`
   - `https://auth.expo.io/@YOUR_USERNAME/intelligent-lrt-management`

## Quick Setup Checklist

- [ ] Created Google Cloud project
- [ ] Enabled Google+ API
- [ ] Configured OAuth consent screen
- [ ] Added test users (all Gmail accounts)
- [ ] Created Android OAuth client (with SHA-1)
- [ ] Created Web OAuth client
- [ ] Added redirect URIs
- [ ] Updated client IDs in `googleAuth.js`
- [ ] Tested sign-in with each Gmail account
- [ ] Verified role assignment works

## Alternative: Use Expo's Built-in Auth

If Google OAuth is too complex, you can use the existing demo/dev login:

**Current workaround in the app:**
1. Open login screen
2. Scroll down to "Demo Mode (For Testing)"
3. Click role you want to test
4. Instant login without Gmail

**Or use credential login:**
1. Tap "Use username and password instead"
2. Enter any email (e.g., test@gmail.com)
3. Enter any password
4. Role assigned based on email

## Production Recommendations

### For Production Release:

1. **Remove Demo/Dev Login**
   - Delete demo buttons from LoginScreen.js
   - Remove development mode section

2. **Implement Backend Authentication**
   - Create user registration system
   - Store users in MongoDB
   - Validate credentials server-side
   - Use JWT tokens for session management

3. **Publish OAuth App**
   - Complete verification process
   - Add privacy policy
   - Add terms of service
   - Submit for Google review

4. **Add More Auth Methods**
   - Email/password registration
   - Phone number authentication
   - Social login (Facebook, Apple)

## Current Client IDs in Your Code

```
WEB_CLIENT_ID: 1012899577234-mkntpb2dq8b577rt66v0en9uea8a7ba8.apps.googleusercontent.com
ANDROID_CLIENT_ID: 1012899577234-lg1aebchvnsv36tqre6oqa69p473uj2r.apps.googleusercontent.com
```

**These may not work for you because:**
- They're from a different Google Cloud project
- You don't have access to that project
- Test users aren't configured for your Gmail

**You need to create YOUR OWN client IDs following the steps above!**

## Summary

To fix Gmail authentication:

1. **Create your own Google Cloud project**
2. **Set up OAuth consent screen with your Gmail as test user**
3. **Create Android and Web OAuth clients**
4. **Update the client IDs in `googleAuth.js`**
5. **Test with your Gmail accounts**

This will allow you to sign in with any Gmail account you add as a test user!

---

**Need Help?**
- Google Cloud Console: https://console.cloud.google.com/
- Expo Auth Docs: https://docs.expo.dev/guides/authentication/
- OAuth 2.0 Guide: https://developers.google.com/identity/protocols/oauth2
