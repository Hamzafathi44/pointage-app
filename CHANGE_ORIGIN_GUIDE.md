# How to Change Git Origin

## What is Origin?
Origin is the GitHub repository where your code gets saved. You might want to change it if you created a new repository or want to connect to a different one.

## Simple Steps to Change Origin

### Step 1: Check Current Origin
In Replit Shell, type:
```bash
git remote -v
```
This shows your current GitHub repository.

### Step 2: Remove Old Origin
```bash
git remote remove origin
```

### Step 3: Add New Origin
```bash
git remote add origin https://github.com/YOUR_USERNAME/YOUR_NEW_REPO.git
```

**Replace**:
- `YOUR_USERNAME` with your GitHub username
- `YOUR_NEW_REPO` with your repository name

### Step 4: Push to New Repository
```bash
git push -u origin main
```

## Example
If your GitHub username is `johnsmith` and your repository is called `my-time-app`:

```bash
git remote remove origin
git remote add origin https://github.com/johnsmith/my-time-app.git
git push -u origin main
```

## Quick Fix Commands
Copy and paste these (replace with your info):

```bash
git remote remove origin
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
git push -u origin main
```

## Verify It Worked
```bash
git remote -v
```
Should show your new repository URL.

---

**Need the exact commands for your repository?** Tell me your GitHub username and repository name!