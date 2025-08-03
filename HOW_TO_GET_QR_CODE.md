# How to Get the QR Code for Your Mobile App

## Step-by-Step Instructions

### Step 1: Open Terminal in Replit
1. In your Replit workspace, click on the **Shell** tab (bottom panel)
2. You'll see a black terminal window

### Step 2: Navigate to Mobile App Directory
Type this command in the terminal:
```bash
cd mobile-app/PointageApp
```

### Step 3: Start Expo Development Server
Type this command:
```bash
npx expo start
```

### Step 4: You'll See This Output
The terminal will show something like:
```
Starting project at /home/runner/workspace/mobile-app/PointageApp
Starting Metro Bundler

› Metro waiting on exp://192.168.1.100:8081
› Scan the QR code above with Expo Go (Android) or the Camera app (iOS)

████ ▄▄▄▄▄▄▄ █▀█ █▄█ ▄▄▄▄▄▄▄ ████
████ █ ▄▄▄ █ ██▀ ▀█▄ █ ▄▄▄ █ ████
████ █ ███ █ █▀▀  ▀██ █ ███ █ ████
████ ▀▀▀▀▀▀▀ █▄▀ ▀▄█ ▀▀▀▀▀▀▀ ████
████▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄████

👆 THIS IS THE QR CODE TO SCAN
```

### Step 5: What to Do Next

**For Android phones:**
1. Download "Expo Go" app from Google Play Store
2. Open Expo Go app
3. Tap "Scan QR Code"
4. Point your camera at the QR code in the terminal
5. Your app will open!

**For iPhone:**
1. Download "Expo Go" app from App Store
2. Open your Camera app (not Expo Go)
3. Point camera at the QR code
4. Tap the notification that appears
5. Your app will open in Expo Go!

## Alternative Method (If QR Code Doesn't Work)

If you're having trouble with the QR code, you can:

1. Start the server with tunnel:
```bash
npx expo start --tunnel
```

2. This creates a public URL that works from anywhere
3. The QR code will work even if you're on different networks

## Troubleshooting

**"Package required" message?**
- Type `y` and press Enter to install required packages

**QR code not showing?**
- Make sure you're in the `mobile-app/PointageApp` directory
- Try running `npm install` first
- Then run `npx expo start` again

**Phone can't scan QR code?**
- Make sure your phone and computer are on the same WiFi network
- Or use `npx expo start --tunnel` for a public connection

## What Happens After Scanning

1. Expo Go app opens on your phone
2. Your time tracking app loads (takes 30-60 seconds first time)
3. You can use the app exactly like a native app
4. Any changes you make to the code will automatically update on your phone

That's it! The QR code is the bridge that connects your development environment to your phone for instant testing.