# Google Cloud Console Setup - Step by Step Guide

## Complete Setup for Gmail Authentication

Follow these steps **exactly** to set up your LRT app in Google Cloud Console.

---

## Part 1: Create Google Cloud Project (5 minutes)

### Step 1: Go to Google Cloud Console

1. Open your browser
2. Go to: **https://console.cloud.google.com/**
3. Sign in with your Gmail account (jayanmihisara8@gmail.com or any Gmail)

### Step 2: Create New Project

1. At the top of the page, click **"Select a project"** dropdown
2. Click **"NEW PROJECT"** button (top right)
3. Fill in the form:
   ```
   Project name: Intelligent-LRT-Management
   Organization: No organization
   Location: No organization
   ```
4. Click **"CREATE"**
5. Wait 10-20 seconds for project creation
6. You'll see a notification: "Project created"

### Step 3: Select Your Project

1. Click **"Select a project"** dropdown again
2. Find and click **"Intelligent-LRT-Management"**
3. You should now see your project name at the top

---

## Part 2: Enable Required APIs (2 minutes)

### Step 4: Enable Google+ API

1. In the left sidebar, click **"APIs & Services"**
2. Click **"Library"**
3. In the search box, type: **"Google+ API"**
4. Click on **"Google+ API"** from results
5. Click the blue **"ENABLE"** button
6. Wait for it to enable (5-10 seconds)
7. You should see "API enabled" message

---

## Part 3: Configure OAuth Consent Screen (5 minutes)

### Step 5: Set Up OAuth Consent Screen

1. In left sidebar, click **"APIs & Services"** → **"OAuth consent screen"**
2. You'll see two options: **Internal** and **External**
3. Select **"External"** (allows any Gmail user)
4. Click **"CREATE"**

### Step 6: Fill App Information

**Page 1 - App information:**

```
App name: Intelligent LRT Management
User support email: [Select your Gmail from dropdown]
App logo: [Skip for now - optional]
```

**App domain (optional - can skip):**
```
Application home page: [Leave empty]
Application privacy policy link: [Leave empty]
Application terms of service link: [Leave empty]
```

**Authorized domains:**
```
[Leave empty for now]
```

**Developer contact information:**
```
Email addresses: [Your Gmail - e.g., jayanmihisara8@gmail.com]
```

Click **"SAVE AND CONTINUE"**

### Step 7: Add Scopes

**Page 2 - Scopes:**

1. Click **"ADD OR REMOVE SCOPES"**
2. In the filter box, type: **"userinfo"**
3. Check these two boxes:
   - ✅ `.../auth/userinfo.email` - See your primary Google Account email address
   - ✅ `.../auth/userinfo.profile` - See your personal info
4. Click **"UPDATE"** at the bottom
5. Click **"SAVE AND CONTINUE"**

### Step 8: Add Test Users

**Page 3 - Test users:**

This is **IMPORTANT** - only these Gmail accounts can sign in!

1. Click **"+ ADD USERS"**
2. Enter your Gmail addresses (one per line):
   ```
   jayanmihisara8@gmail.com
   jayanperera0609@gmail.com
   ```
3. Add any other Gmail accounts you want to test with
4. Click **"ADD"**
5. Click **"SAVE AND CONTINUE"**

### Step 9: Review and Finish

**Page 4 - Summary:**

1. Review your settings
2. Click **"BACK TO DASHBOARD"**

### Step 10: Publish App (Optional but Recommended)

1. You should see a yellow banner: "Testing" status
2. Click **"PUBLISH APP"** button
3. Click **"CONFIRM"**
4. Now **ANY Gmail user** can sign in (not just test users)

---

## Part 4: Get SHA-1 Fingerprint (Windows) (3 minutes)

### Step 11: Open PowerShell

1. Press **Windows Key + X**
2. Click **"Windows PowerShell"** or **"Terminal"**

### Step 12: Get SHA-1 Certificate

Copy and paste this command:

```powershell
cd $env:USERPROFILE\.android
```

Press Enter, then run:

```powershell
keytool -list -v -keystore debug.keystore -alias androiddebugkey -storepass android -keypass android
```

### Step 13: Copy SHA-1

You'll see output like this:

```
Certificate fingerprints:
     SHA1: A1:B2:C3:D4:E5:F6:G7:H8:I9:J0:K1:L2:M3:N4:O5:P6:Q7:R8:S9:T0
     SHA256: ...
```

**Copy the SHA-1 line** (the part after "SHA1: ")

Example: `A1:B2:C3:D4:E5:F6:G7:H8:I9:J0:K1:L2:M3:N4:O5:P6:Q7:R8:S9:T0`

**Save this somewhere** - you'll need it in the next step!

---

## Part 5: Create OAuth Credentials (5 minutes)

### Step 14: Create Android OAuth Client

1. Go back to Google Cloud Console
2. Click **"APIs & Services"** → **"Credentials"**
3. Click **"+ CREATE CREDENTIALS"** (top of page)
4. Select **"OAuth client ID"**

**Configure Android client:**

```
Application type: Android

Name: Intelligent LRT Android

Package name: com.jp69.intelligentlrtmanagement

SHA-1 certificate fingerprint: [Paste your SHA-1 from Step 13]
```

5. Click **"CREATE"**
6. You'll see a popup with your client ID
7. **COPY THIS CLIENT ID** - save it in Notepad!
   - It looks like: `1234567890-abcdefghijklmnop.apps.googleusercontent.com`
8. Click **"OK"**

### Step 15: Create Web OAuth Client

1. Click **"+ CREATE CREDENTIALS"** again
2. Select **"OAuth client ID"**

**Configure Web client:**

```
Application type: Web application

Name: Intelligent LRT Web
```

**Authorized JavaScript origins:**
```
[Leave empty]
```

**Authorized redirect URIs:**

Click **"+ ADD URI"** and add these (one at a time):

```
https://auth.expo.io/@anonymous/intelligent-lrt-management
http://localhost:19006
http://localhost:8081
```

3. Click **"CREATE"**
4. You'll see a popup with your client ID
5. **COPY THIS CLIENT ID** - save it in Notepad!
   - It looks like: `9876543210-zyxwvutsrqponmlk.apps.googleusercontent.com`
6. Click **"OK"**

---

## Part 6: Update Your App Code (2 minutes)

### Step 16: Open Your Project in VS Code

1. Open VS Code
2. Navigate to your project folder
3. Open file: **`src/utils/googleAuth.js`**

### Step 17: Replace Client IDs

Find these lines (around line 11-13):

```javascript
// OLD CODE:
const WEB_CLIENT_ID = '1012899577234-mkntpb2dq8b577rt66v0en9uea8a7ba8.apps.googleusercontent.com';
const ANDROID_CLIENT_ID = '1012899577234-lg1aebchvnsv36tqre6oqa69p473uj2r.apps.googleusercontent.com';
```

Replace with YOUR client IDs from Step 14 and 15:

```javascript
// NEW CODE:
const WEB_CLIENT_ID = 'YOUR_WEB_CLIENT_ID_FROM_STEP_15.apps.googleusercontent.com';
const ANDROID_CLIENT_ID = 'YOUR_ANDROID_CLIENT_ID_FROM_STEP_14.apps.googleusercontent.com';
```

**Example:**
```javascript
const WEB_CLIENT_ID = '9876543210-zyxwvutsrqponmlk.apps.googleusercontent.com';
const ANDROID_CLIENT_ID = '1234567890-abcdefghijklmnop.apps.googleusercontent.com';
```

### Step 18: Save the File

1. Press **Ctrl + S** to save
2. Close the file

---

## Part 7: Test Gmail Sign-In (2 minutes)

### Step 19: Restart Your App

**Option A - If app is running:**
1. In Metro bundler terminal, press **`r`** to reload
2. Or shake device and tap "Reload"

**Option B - Fresh start:**
1. Stop the app (Ctrl + C in terminal)
2. Run: `npm start`
3. Scan QR code or press `a` for Android

### Step 20: Test Sign-In

1. Open the app
2. You should see the login screen
3. Tap **"Sign in with Google"**
4. Select your Gmail account
5. Grant permissions
6. ✅ **You should be signed in!**

---

## Part 8: Add More Gmail Accounts (1 minute)

### Step 21: Add More Test Users

To allow more Gmail accounts to sign in:

1. Go to Google Cloud Console
2. Click **"APIs & Services"** → **"OAuth consent screen"**
3. Scroll down to **"Test users"**
4. Click **"+ ADD USERS"**
5. Enter Gmail addresses (one per line)
6. Click **"ADD"**
7. Those Gmail accounts can now sign in!

---

## Troubleshooting

### Issue: "Sign-in failed"

**Solution:**
1. Make sure Gmail is added as test user (Step 8)
2. Or publish your app (Step 10)
3. Try again

### Issue: "Invalid client ID"

**Solution:**
1. Double-check you copied the full client ID
2. Make sure you didn't include extra spaces
3. Verify you updated `googleAuth.js` correctly

### Issue: "Redirect URI mismatch"

**Solution:**
1. Check you added all redirect URIs in Step 15
2. Make sure you included: `https://auth.expo.io/@anonymous/intelligent-lrt-management`

### Issue: SHA-1 command not found

**Solution:**
1. Make sure Java is installed
2. Try running: `java -version`
3. If not installed, download Java JDK
4. Or use Android Studio to get SHA-1

### Issue: "This app isn't verified"

**Solution:**
1. Click **"Advanced"**
2. Click **"Go to Intelligent LRT Management (unsafe)"**
3. This is normal for testing - your app is safe!

---

## Summary Checklist

Use this to verify you completed all steps:

- [ ] Created Google Cloud project
- [ ] Enabled Google+ API
- [ ] Configured OAuth consent screen
- [ ] Added scopes (email, profile)
- [ ] Added test users (your Gmail accounts)
- [ ] Published app (optional)
- [ ] Got SHA-1 fingerprint
- [ ] Created Android OAuth client
- [ ] Created Web OAuth client
- [ ] Copied both client IDs
- [ ] Updated `googleAuth.js` with new client IDs
- [ ] Saved the file
- [ ] Restarted the app
- [ ] Tested Gmail sign-in
- [ ] Successfully signed in!

---

## Your Credentials Summary

**Save this information:**

```
Google Cloud Project: Intelligent-LRT-Management
Project ID: [Auto-generated by Google]

Android Client ID: [Your Android client ID from Step 14]
Web Client ID: [Your Web client ID from Step 15]

Package Name: com.jp69.intelligentlrtmanagement
SHA-1 Fingerprint: [Your SHA-1 from Step 13]

Test Users:
- jayanmihisara8@gmail.com (superadmin)
- jayanperera0609@gmail.com (admin)
- [Add more as needed]

Redirect URIs:
- https://auth.expo.io/@anonymous/intelligent-lrt-management
- http://localhost:19006
- http://localhost:8081
```

---

## Next Steps

### To Add More Features:

1. **Add more Gmail accounts:**
   - OAuth consent screen → Test users → Add users

2. **Assign different roles:**
   - Edit `src/utils/googleAuth.js`
   - Add email-to-role mappings in `getGoogleUserInfo()`

3. **Customize app info:**
   - OAuth consent screen → Edit app
   - Add logo, privacy policy, etc.

4. **Verify your app (for production):**
   - OAuth consent screen → Prepare for verification
   - Submit for Google review

---

## Need Help?

**Google Cloud Console:** https://console.cloud.google.com/

**Documentation:**
- Google OAuth: https://developers.google.com/identity/protocols/oauth2
- Expo Auth: https://docs.expo.dev/guides/authentication/

**Common Issues:**
- Check `GMAIL_AUTH_SETUP_GUIDE.md` for detailed troubleshooting
- Check `QUICK_GMAIL_FIX.md` for quick solutions

---

**Congratulations!** 🎉

You've successfully set up Gmail authentication for your LRT app!

All Gmail accounts you added as test users can now sign in with their Google accounts.
