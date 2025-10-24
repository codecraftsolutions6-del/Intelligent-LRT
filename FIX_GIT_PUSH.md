# Fix Git Push - Authentication Issue

## Problem
Git is using cached credentials for "Jayan-69" but you need to push as "codecraftsolutions6-del"

## Solution: Clear Cached Credentials and Push

### Step 1: Clear Git Credentials

Open PowerShell and run:

```powershell
# Clear Windows Credential Manager
cmdkey /list | Select-String "git" | ForEach-Object { cmdkey /delete:($_ -replace ".*Target: ","") }

# Or manually clear in Windows:
# 1. Press Windows Key
# 2. Type "Credential Manager"
# 3. Click "Windows Credentials"
# 4. Find any "git:" entries
# 5. Click "Remove"
```

### Step 2: Update Git Remote URL with Credentials

```powershell
cd C:\Users\PredatorX\Desktop\Project\LRT\intelligent-lrt

# Remove old remote
git remote remove origin

# Add new remote with your username in URL
git remote add origin https://codecraftsolutions6-del@github.com/codecraftsolutions6-del/Intelligent-LRT.git
```

### Step 3: Push to GitHub

```powershell
git push --set-upstream origin master
```

When prompted for password, enter: `codecraft99@`

---

## Alternative: Use Personal Access Token (Recommended)

GitHub now requires Personal Access Tokens instead of passwords.

### Create Token:

1. Go to: https://github.com/settings/tokens
2. Click "Generate new token (classic)"
3. Name: `LRT-Project`
4. Select scope: **repo** (full control)
5. Click "Generate token"
6. **COPY THE TOKEN** (you won't see it again!)

### Push with Token:

```powershell
git push --set-upstream origin master
```

When prompted:
- **Username:** `codecraftsolutions6-del`
- **Password:** [Paste your Personal Access Token]

---

## Quick Fix Commands (Copy All)

```powershell
cd C:\Users\PredatorX\Desktop\Project\LRT\intelligent-lrt

# Remove old remote
git remote remove origin

# Add new remote with username
git remote add origin https://codecraftsolutions6-del@github.com/codecraftsolutions6-del/Intelligent-LRT.git

# Push
git push --set-upstream origin master
```

---

## If Repository Doesn't Exist

Create it first:

1. Go to: https://github.com/new
2. Repository name: `Intelligent-LRT`
3. Make it Public or Private
4. **DO NOT** initialize with README
5. Click "Create repository"
6. Then run the push commands above

---

## Verify Success

After pushing, visit:
```
https://github.com/codecraftsolutions6-del/Intelligent-LRT
```

You should see all your files! ✅
