# Git Push Commands - Copy and Paste These

## Your Git Credentials
- **Username:** codecraftsolutions6-del
- **Password:** codecraft99@

---

## Step-by-Step Commands

### 1. Close the commit message file in VS Code
Just close the `.git\COMMIT_EDITMSG` tab

### 2. Open a NEW PowerShell terminal
Press `Ctrl + Shift + `` (backtick) in VS Code

### 3. Run these commands one by one:

```powershell
# Navigate to project folder
cd C:\Users\PredatorX\Desktop\Project\LRT\intelligent-lrt

# Check current status
git status

# If files are staged, commit them
git commit -m "Initial commit"

# Add your GitHub repository as remote
git remote add origin https://github.com/codecraftsolutions6-del/Intelligent-LRT.git

# Push to GitHub
git push -u origin main
```

### If "main" doesn't work, try:
```powershell
git push -u origin master
```

---

## When Prompted for Credentials:

**Username:** `codecraftsolutions6-del`  
**Password:** `codecraft99@`

---

## Alternative: Use GitHub Personal Access Token

GitHub may require a Personal Access Token instead of password.

### Create a Token:
1. Go to: https://github.com/settings/tokens
2. Click "Generate new token (classic)"
3. Select scopes: `repo` (full control)
4. Click "Generate token"
5. **COPY THE TOKEN** (you won't see it again!)

### Use Token as Password:
When git asks for password, paste the token instead of `codecraft99@`

---

## Quick Commands (All in One)

Copy and paste this entire block:

```powershell
cd C:\Users\PredatorX\Desktop\Project\LRT\intelligent-lrt
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/codecraftsolutions6-del/Intelligent-LRT.git
git push -u origin main
```

---

## If You Get Errors:

### Error: "remote origin already exists"
```powershell
git remote remove origin
git remote add origin https://github.com/codecraftsolutions6-del/Intelligent-LRT.git
```

### Error: "failed to push"
```powershell
git pull origin main --allow-unrelated-histories
git push -u origin main
```

### Error: "repository not found"
Make sure the repository exists on GitHub:
1. Go to: https://github.com/codecraftsolutions6-del/Intelligent-LRT
2. If it doesn't exist, create it first

---

## Create Repository on GitHub First

If the repository doesn't exist:

1. Go to: https://github.com/new
2. Repository name: `Intelligent-LRT`
3. Description: `Intelligent Light Rail Transit Management System`
4. Public or Private: Choose one
5. **DO NOT** initialize with README, .gitignore, or license
6. Click "Create repository"
7. Then run the push commands above

---

## Verify Success

After pushing, go to:
```
https://github.com/codecraftsolutions6-del/Intelligent-LRT
```

You should see all your files there! ✅
