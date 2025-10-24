# OAuth Authorized Domain & App Links Setup

## For Your Different Gmail Account

Since you're using a different Gmail account than the hardcoded ones, here's what you need to configure.

---

## 🌐 Authorized Domain Configuration

### What is an Authorized Domain?

An authorized domain is where your app is hosted. For development/testing with Expo, you can **leave this empty** or add these:

### Option 1: Leave Empty (Recommended for Development)

**In OAuth Consent Screen:**
- **Authorized domains:** Leave blank
- This works fine for testing with Expo Go

### Option 2: Add Expo Domains (Optional)

If Google asks for authorized domains, add:

```
expo.io
expo.dev
```

**How to add:**
1. Go to: https://console.cloud.google.com/apis/credentials/consent
2. Click "EDIT APP"
3. Scroll to "Authorized domains"
4. Click "+ ADD DOMAIN"
5. Enter: `expo.io`
6. Click "+ ADD DOMAIN" again
7. Enter: `expo.dev`
8. Click "SAVE AND CONTINUE"

---

## 🏠 Application Home Page

### What to Enter

For development/testing, you have several options:

### Option 1: Leave Empty (Easiest)

**In OAuth Consent Screen:**
- **Application home page:** Leave blank
- This is fine for testing

### Option 2: Use GitHub Repository (If you have one)

```
https://github.com/YOUR_USERNAME/intelligent-lrt-management
```

### Option 3: Use Localhost (For testing)

```
http://localhost:19006
```

### Option 4: Use Expo Project Page

```
https://expo.dev/@anonymous/intelligent-lrt-management
```

**How to add:**
1. Go to: https://console.cloud.google.com/apis/credentials/consent
2. Click "EDIT APP"
3. Find "Application home page"
4. Enter one of the URLs above (or leave blank)
5. Click "SAVE AND CONTINUE"

---

## 📧 Using a Different Gmail Account

### Important: Add Your Gmail as Test User

Since you're using a different Gmail account (not jayanmihisara8@gmail.com), you MUST add it as a test user:

### Step 1: Add Your Gmail to Test Users

1. Go to: https://console.cloud.google.com/apis/credentials/consent
2. Scroll down to "Test users"
3. Click "+ ADD USERS"
4. Enter your Gmail address
5. Click "ADD"
6. Click "SAVE"

### Step 2: Assign Role to Your Gmail

Edit: `src/utils/googleAuth.js` (around line 112)

Add your Gmail to the role assignment:

```javascript
// Assign specific roles for known emails
if (userData.email === 'jayanmihisara8@gmail.com') {
  userData.role = 'superadmin';
} else if (userData.email === 'jayanperera0609@gmail.com') {
  userData.role = 'admin';
} 
// ADD YOUR GMAIL HERE:
else if (userData.email === 'YOUR_GMAIL@gmail.com') {
  userData.role = 'superadmin';  // or 'admin' or 'user'
}
else {
  userData.role = 'user'; // Default for all other Gmail accounts
}
```

**Example:**
```javascript
else if (userData.email === 'john.doe@gmail.com') {
  userData.role = 'superadmin';
}
```

---

## 🔧 Complete OAuth Consent Screen Configuration

Here's what to fill in for each field:

### Page 1: App Information

```
App name: Intelligent LRT Management

User support email: [Your Gmail - select from dropdown]

App logo: [Optional - leave empty for now]

Application home page: [Leave empty or use http://localhost:19006]

Application privacy policy link: [Leave empty for testing]

Application terms of service link: [Leave empty for testing]

Authorized domains:
  [Leave empty or add: expo.io and expo.dev]

Developer contact information:
  Email addresses: [Your Gmail]
```

### Page 2: Scopes

```
Required scopes:
  ✓ .../auth/userinfo.email
  ✓ .../auth/userinfo.profile
```

### Page 3: Test Users

```
Test users:
  - YOUR_GMAIL@gmail.com (your account)
  - jayanmihisara8@gmail.com (if needed)
  - jayanperera0609@gmail.com (if needed)
  - [Any other Gmail accounts you want to test]
```

### Page 4: Summary

```
Review and click "BACK TO DASHBOARD"
```

---

## 🎯 Quick Setup for Your Gmail

### 1. Add Your Gmail as Test User

```
OAuth consent screen → Test users → + ADD USERS
→ Enter: YOUR_GMAIL@gmail.com
→ Click ADD
```

### 2. Assign Superadmin Role

Edit `src/utils/googleAuth.js`:

```javascript
// Around line 112, add:
else if (userData.email === 'YOUR_GMAIL@gmail.com') {
  userData.role = 'superadmin';
}
```

### 3. Save and Restart

```bash
# Save the file (Ctrl + S)
# Restart app
npm start
# Press 'r' to reload
```

### 4. Test Sign-In

```
1. Open app
2. Tap "Sign in with Google"
3. Select YOUR Gmail account
4. Grant permissions
5. ✅ You should be logged in as superadmin!
```

---

## 📝 Recommended Configuration for Testing

### Minimal Setup (Fastest)

```
OAuth Consent Screen:
├── App name: Intelligent LRT Management
├── User support email: YOUR_GMAIL@gmail.com
├── Application home page: [LEAVE EMPTY]
├── Authorized domains: [LEAVE EMPTY]
├── Scopes: userinfo.email, userinfo.profile
├── Test users: YOUR_GMAIL@gmail.com
└── Developer contact: YOUR_GMAIL@gmail.com
```

### Production Setup (Later)

```
OAuth Consent Screen:
├── App name: Intelligent LRT Management
├── User support email: YOUR_GMAIL@gmail.com
├── App logo: [Upload logo]
├── Application home page: https://your-domain.com
├── Privacy policy: https://your-domain.com/privacy
├── Terms of service: https://your-domain.com/terms
├── Authorized domains: your-domain.com
├── Scopes: userinfo.email, userinfo.profile
├── Status: PUBLISHED (allows any Gmail)
└── Developer contact: YOUR_GMAIL@gmail.com
```

---

## ❌ Common Issues with Different Gmail

### Issue: "Access blocked: This app's request is invalid"

**Cause:** Your Gmail is not added as test user

**Solution:**
1. Go to OAuth consent screen
2. Add your Gmail to test users
3. Try signing in again

### Issue: "Sign-in failed"

**Cause:** App not configured for your Gmail

**Solution:**
1. Add Gmail as test user
2. Or publish the app (allows any Gmail)

### Issue: "Wrong role assigned"

**Cause:** Your Gmail not in role assignment code

**Solution:**
1. Edit `googleAuth.js`
2. Add your Gmail with desired role
3. Save and restart app

---

## 🔐 Security Note

### For Testing (Current Setup)

- App status: "Testing"
- Only test users can sign in
- No verification needed
- Perfect for development

### For Production (Future)

- Publish the app
- Add privacy policy
- Add terms of service
- Submit for Google verification
- Any Gmail can sign in

---

## 📋 Checklist for Your Gmail

- [ ] Created Google Cloud project
- [ ] Configured OAuth consent screen
- [ ] Added YOUR Gmail as test user
- [ ] Created Android OAuth client
- [ ] Created Web OAuth client
- [ ] Updated client IDs in `googleAuth.js`
- [ ] Added YOUR Gmail to role assignment in `googleAuth.js`
- [ ] Saved the file
- [ ] Restarted the app
- [ ] Tested sign-in with YOUR Gmail
- [ ] Verified correct role assigned

---

## 🎯 Summary for Your Different Gmail

**What you need to do:**

1. **In Google Cloud Console:**
   - Add your Gmail as test user
   - Leave authorized domains empty (or add expo.io)
   - Leave home page empty (or use localhost:19006)

2. **In your code (`googleAuth.js`):**
   - Add your Gmail to role assignment
   - Assign it 'superadmin', 'admin', or 'user' role

3. **Test:**
   - Sign in with your Gmail
   - Verify you get the correct role
   - Check all features work

**That's it!** Your different Gmail account will now work with the app.

---

## 💡 Pro Tip

If you want **ANY Gmail** to be able to sign in (not just test users):

1. Go to OAuth consent screen
2. Click "PUBLISH APP"
3. Click "CONFIRM"
4. Now any Gmail can sign in (they'll get 'user' role by default)

---

## 📞 Need Help?

Check these guides:
- `GOOGLE_CLOUD_SETUP_STEP_BY_STEP.md` - Complete setup
- `SETUP_CHECKLIST.md` - Interactive checklist
- `QUICK_REFERENCE.md` - Quick commands
