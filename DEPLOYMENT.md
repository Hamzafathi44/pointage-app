# Deployment Guide

This document provides comprehensive deployment instructions for the Pointage App across different platforms.

## 📱 Quick Deployment Options

### 1. Replit (Recommended)
The simplest way to deploy:

1. **Import to Replit**:
   - Go to [Replit.com](https://replit.com)
   - Click "Create Repl"
   - Choose "Import from GitHub"
   - Enter your repository URL
   - Replit will automatically configure the environment

2. **Deploy**:
   - Click the "Deploy" button in Replit
   - Your app will be available at a `.replit.app` domain

### 2. Netlify (Perfect for PWA)
Best for frontend deployment with excellent PWA support:

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Build
npm run build

# Deploy
netlify deploy --prod --dir=dist
```

**Or use GitHub integration:**
1. Connect your GitHub repository
2. Netlify auto-deploys on every push
3. Perfect for PWA with free HTTPS

📖 **Complete Guide**: See `NETLIFY_DEPLOYMENT.md` for detailed instructions

### 3. Vercel (Web App)
For the web application:

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel

# Follow the prompts to configure your deployment
```

### 4. Railway
One-click deployment with Railway:

[![Deploy on Railway](https://railway.app/button.svg)](https://railway.app/new/template)

## 🌐 Web Application Deployment

### Environment Variables

Create a `.env` file with:

```env
# Database (optional - uses in-memory storage by default)
DATABASE_URL=postgresql://username:password@localhost:5432/pointage

# Session Secret (required for production)
SESSION_SECRET=your-super-secret-key-here

# Node Environment
NODE_ENV=production

# Port (optional, defaults to 5000)
PORT=5000
```

### Build Process

```bash
# Install dependencies
npm install

# Build the application
npm run build

# Start production server
npm start
```

### Docker Deployment

Create `Dockerfile`:

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

EXPOSE 5000

CMD ["npm", "start"]
```

Build and run:

```bash
docker build -t pointage-app .
docker run -p 5000:5000 pointage-app
```

## 📱 Mobile App Deployment

### iOS App Store

1. **Prerequisites**:
   - Apple Developer Account ($99/year)
   - Xcode installed on macOS
   - EAS CLI: `npm install -g @expo/eas-cli`

2. **Configure EAS**:
   ```bash
   cd mobile-app/PointageApp
   eas login
   eas build:configure
   ```

3. **Build for iOS**:
   ```bash
   eas build --platform ios
   ```

4. **Submit to App Store**:
   ```bash
   eas submit --platform ios
   ```

### Google Play Store

1. **Prerequisites**:
   - Google Play Developer Account ($25 one-time fee)
   - EAS CLI installed

2. **Build for Android**:
   ```bash
   cd mobile-app/PointageApp
   eas build --platform android
   ```

3. **Submit to Play Store**:
   ```bash
   eas submit --platform android
   ```

### Expo Go (Development)

For testing during development:

```bash
cd mobile-app/PointageApp
npx expo start
```

Scan the QR code with Expo Go app on your device.

## 🔧 PWA Deployment

The web app is already configured as a Progressive Web App (PWA).

### Installation on Mobile

**Android (Chrome)**:
1. Open the web app in Chrome
2. Tap the menu (three dots)
3. Select "Add to Home Screen"

**iPhone (Safari)**:
1. Open the web app in Safari
2. Tap the Share button
3. Select "Add to Home Screen"

### Converting to Native App

Use [PWABuilder](https://www.pwabuilder.com/) to convert to Windows Store app:

1. Go to PWABuilder.com
2. Enter your app URL
3. Download the generated packages
4. Follow the platform-specific submission guides

## 🗄️ Database Setup

### PostgreSQL (Production)

1. **Neon Database** (Recommended):
   - Sign up at [Neon.tech](https://neon.tech)
   - Create a new database
   - Copy the connection string to `DATABASE_URL`

2. **Other PostgreSQL providers**:
   - Railway PostgreSQL
   - Supabase
   - Heroku Postgres
   - AWS RDS

3. **Run migrations**:
   ```bash
   npm run db:push
   ```

### In-Memory Storage (Default)

The app works out of the box with in-memory storage - no database setup required.

## 🔒 Security Considerations

### Production Checklist

- [ ] Set strong `SESSION_SECRET`
- [ ] Enable HTTPS (automatic on most platforms)
- [ ] Configure environment variables securely
- [ ] Set up database backups
- [ ] Configure CORS if needed
- [ ] Set up monitoring and logging

### Environment Variables

Never commit sensitive data to Git. Use platform-specific environment variable management:

- **Vercel**: Use the dashboard or Vercel CLI
- **Railway**: Use the dashboard
- **Replit**: Use Secrets in the sidebar
- **Netlify**: Use environment variables in site settings

## 📊 Monitoring & Analytics

### Recommended Services

1. **Error Tracking**:
   - Sentry
   - LogRocket
   - Bugsnag

2. **Analytics**:
   - Google Analytics
   - Plausible Analytics
   - Mixpanel

3. **Performance**:
   - Vercel Analytics
   - Google PageSpeed Insights
   - Web Vitals

## 🚀 Platform-Specific Instructions

### Replit

1. Fork/import the repository
2. Click "Deploy"
3. Configure custom domain (optional)
4. Set up environment variables in Secrets

### Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel --prod
```

### Railway

1. Connect your GitHub repository
2. Railway will automatically detect Node.js
3. Add environment variables in the dashboard
4. Deploy automatically on push

## 📱 Mobile App Store Guidelines

### App Store Optimization

1. **Screenshots**: Include app screenshots showing key features
2. **Description**: Clear, feature-focused description
3. **Keywords**: "time tracking", "productivity", "work hours"
4. **Privacy Policy**: Required for app stores
5. **Support URL**: Link to your support documentation

### Required Assets

- App icons (various sizes)
- Screenshots (mobile and tablet)
- App description and keywords
- Privacy policy
- Support contact information

## 🔧 Troubleshooting

### Common Issues

1. **Build Failures**:
   - Check Node.js version (18+ required)
   - Clear node_modules and reinstall
   - Check for TypeScript errors

2. **Database Connection**:
   - Verify DATABASE_URL format
   - Check network connectivity
   - Ensure database exists

3. **Mobile Build Issues**:
   - Update Expo CLI: `npm install -g @expo/eas-cli`
   - Clear Expo cache: `npx expo start --clear`
   - Check app.json configuration

### Getting Help

1. Check the troubleshooting section in README.md
2. Review error logs carefully
3. Check platform-specific documentation
4. Create an issue in the GitHub repository

## 📈 Performance Optimization

### Web App
- Enable gzip compression
- Configure CDN for static assets
- Implement service worker caching
- Optimize images and assets

### Mobile App
- Enable Hermes JavaScript engine
- Optimize bundle size with tree shaking
- Use Flipper for debugging
- Profile with React DevTools

---

**Note**: This guide covers the most common deployment scenarios. For specific platform requirements, always refer to the official documentation of your chosen deployment platform.