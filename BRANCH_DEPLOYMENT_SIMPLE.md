# Simple Branch Deployment Guide

## What is a Branch?
Think of a branch like a version of your app. The "main" branch is your official version.

## Easy Deployment Steps

### Step 1: Make Sure You're on Main Branch
In Replit Shell, type:
```bash
git branch
```
You should see `* main` (the star means you're on main branch)

If not, switch to main:
```bash
git checkout main
```

### Step 2: Save Your Current Work
```bash
git add .
git commit -m "Ready for deployment"
git push origin main
```

### Step 3: Deploy on Netlify

#### Option A: Automatic from Main Branch (Recommended)
1. Go to [netlify.com](https://netlify.com)
2. Sign in with GitHub
3. Click "New site from Git"
4. Choose GitHub
5. Select your `pointage-app` repository
6. **Important settings**:
   - Branch to deploy: `main`
   - Build command: `npm run build`
   - Publish directory: `dist`
7. Click "Deploy site"

**That's it!** Netlify will automatically deploy whenever you push to main branch.

#### Option B: Manual Deploy
If you want to deploy manually:

1. In Replit Shell:
```bash
npm run build
```

2. Install Netlify CLI:
```bash
npm install -g netlify-cli
```

3. Deploy:
```bash
netlify deploy --prod --dir=dist
```

## How It Works
- **Main branch** = Your live website
- Every time you push changes to main, Netlify automatically updates your website
- No need to worry about other branches unless you want to test things

## Quick Deploy Checklist
- [ ] Your code is on GitHub
- [ ] You're on the main branch
- [ ] You've pushed your latest changes
- [ ] Netlify is connected to your GitHub repository
- [ ] Your app builds successfully (`npm run build` works)

## Your App Will Be Live At:
After deployment, you'll get a URL like:
`https://your-app-name.netlify.app`

And your PWA will work perfectly - users can install it on their phones!

---

**Need help with any step?** Just tell me which part is confusing!