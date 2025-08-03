# Pointage Mobile App

This is a native mobile app version of the Pointage time tracking application built with React Native and Expo.

## Features

- ✅ Native mobile app experience
- ✅ Time tracking with start/stop functionality
- ✅ Employee selection and management
- ✅ Work center organization
- ✅ Real-time duration calculation
- ✅ Session history tracking
- ✅ Offline capability (local storage)
- ✅ Cross-platform (iOS and Android)

## Installation & Setup

### Prerequisites
- Node.js 18+ installed
- Expo CLI installed globally: `npm install -g @expo/cli`
- Expo Go app installed on your phone (for testing)

### Development Setup

1. Navigate to the mobile app directory:
```bash
cd mobile-app/PointageApp
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npx expo start
```

4. Scan the QR code with:
   - **iOS**: Camera app or Expo Go app
   - **Android**: Expo Go app

## Testing on Your Phone

### Option 1: Expo Go (Recommended for Testing)
1. Install Expo Go from your app store
2. Run `npx expo start` in the project directory
3. Scan the QR code that appears
4. The app will load directly on your phone

### Option 2: Development Build
```bash
# For Android
npx expo run:android

# For iOS (requires macOS and Xcode)
npx expo run:ios
```

## Building for Production

### Creating APK/AAB for Android
```bash
# Install EAS CLI
npm install -g eas-cli

# Login to Expo
eas login

# Build for Android
eas build --platform android
```

### Creating IPA for iOS
```bash
# Build for iOS (requires Apple Developer Account)
eas build --platform ios
```

## Publishing to App Stores

### Google Play Store
1. Build AAB: `eas build --platform android --profile production`
2. Download the AAB file
3. Upload to Google Play Console
4. Follow Google's review process

### Apple App Store
1. Build IPA: `eas build --platform ios --profile production`
2. Download the IPA file
3. Upload via App Store Connect
4. Follow Apple's review process

## App Configuration

Edit `app.json` to customize:
- App name and description
- Icons and splash screen
- App store metadata
- Platform-specific settings

## Connecting to Your Backend

The app is currently set up with mock data. To connect to your existing backend:

1. Update the API endpoints in `src/services/api.ts`
2. Replace mock data with actual API calls
3. Add authentication if required
4. Configure network security settings

## Project Structure

```
mobile-app/PointageApp/
├── App.tsx                 # Main app entry point
├── src/
│   ├── TimeTrackingApp.tsx # Main time tracking component
│   ├── components/         # Reusable UI components
│   ├── screens/           # Screen components
│   ├── services/          # API and data services
│   ├── utils/             # Utility functions
│   └── types/             # TypeScript type definitions
├── assets/                # Images, icons, fonts
├── app.json              # Expo configuration
└── package.json          # Dependencies and scripts
```

## Current Status

✅ **Complete**: Basic time tracking functionality with native mobile interface
✅ **Complete**: Employee and center management
✅ **Complete**: Session tracking and history
⚠️ **Needs Configuration**: Backend API integration
⚠️ **Needs Configuration**: User authentication
⚠️ **Needs Setup**: App store deployment

## Next Steps

1. **Test the app**: Use Expo Go to test on your phone
2. **Customize branding**: Update app icon, name, and colors
3. **Connect backend**: Integrate with your existing time tracking API
4. **Add authentication**: Implement user login/logout
5. **Deploy**: Build and publish to app stores

## Support

For issues or questions about the mobile app:
1. Check the Expo documentation: https://docs.expo.dev/
2. Review React Native guides: https://reactnative.dev/
3. Test with Expo Go before building production versions