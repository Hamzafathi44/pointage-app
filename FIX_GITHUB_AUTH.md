# Fix GitHub Authentication Error

You're getting a 403 error because GitHub requires a Personal Access Token (PAT) instead of your password.

## Quick Fix Steps

### Step 1: Create Personal Access Token
1. Go to [github.com](https://github.com) and sign in
2. Click your profile picture (top right) → **Settings**
3. Scroll down and click **Developer settings** (left sidebar)
4. Click **Personal access tokens** → **Tokens (classic)**
5. Click **Generate new token** → **Generate new token (classic)**
6. Fill out the form:
   - **Note**: "Replit deployment token"
   - **Expiration**: 90 days (or longer)
   - **Scopes**: Check **repo** (this gives full repository access)
7. Click **Generate token**
8. **IMPORTANT**: Copy the token immediately (you won't see it again!)

### Step 2: Use Token Instead of Password
When you push to GitHub, use:
- **Username**: `Hamzafathi44`
- **Password**: Your token (not your GitHub password)

### Step 3: Test the Connection
In Replit Shell:
```bash
git push -u origin main
```

When prompted:
- Username: `Hamzafathi44`
- Password: [paste your token]

## Alternative: Use SSH (Advanced)
If you prefer SSH keys:

1. Generate SSH key in Replit Shell:
```bash
ssh-keygen -t ed25519 -C "your-email@example.com"
```

2. Add key to GitHub:
```bash
cat ~/.ssh/id_ed25519.pub
```
Copy the output and add it to GitHub Settings → SSH Keys

3. Change remote to SSH:
```bash
git remote set-url origin git@github.com:Hamzafathi44/pointage-app.git
```

## Quick Commands to Retry
After getting your token:

```bash
git add .
git commit -m "Deploy to GitHub"
git push -u origin main
```

Enter `Hamzafathi44` as username and your token as password.

---

**The token is like a special password just for your code - keep it safe!**