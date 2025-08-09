# Pointage App - Time Tracking Application

A comprehensive center-based time tracking application with both web and native mobile versions. Features include mobile-first design with time tracking, hours summary, and history management.

![Version](https://img.shields.io/badge/version-2.1.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)

## ✨ Features

- **Multi-Center Support**: Track time across different work centers
- **Employee Management**: Complete roster management for each center
- **Time Tracking**: Start/stop sessions with automatic duration calculation
- **Schedule Planning**: Weekly calendar view with work day scheduling
- **PWA Support**: Installable Progressive Web App for mobile devices
- **Native Mobile App**: React Native app for iOS and Android
- **Dark/Light Theme**: Toggle between themes with preference persistence
- **Administrative Controls**: Password-protected session modifications
- **Offline Support**: Local storage with sync capabilities

## 🚀 Quick Start

### Web Application

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Start development server**:
   ```bash
   npm run dev
   ```

3. **Access the application**:
   - Web app: `http://localhost:5000`
   - API: `http://localhost:5000/api`

### Mobile Application (React Native)

1. **Navigate to mobile app directory**:
   ```bash
   cd mobile-app/PointageApp
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start Expo development server**:
   ```bash
   npx expo start
   ```

## 📱 Installation

### As Progressive Web App (PWA)

**Android:**
1. Open the web app in Chrome
2. Tap the menu (three dots)
3. Select "Add to Home Screen"

**iPhone:**
1. Open the web app in Safari
2. Tap the Share button
3. Select "Add to Home Screen"

### Native Mobile App

Follow the deployment guides in:
- `MOBILE_APP_DEPLOYMENT.md` - Complete mobile app deployment guide
- `PWABUILDER_SETUP.md` - Convert PWA to Windows Store app

## 🛠️ Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for build tooling
- **Tailwind CSS** + Shadcn/ui components
- **Wouter** for routing
- **TanStack Query** for data fetching
- **Framer Motion** for animations

### Backend
- **Express.js** with TypeScript
- **Drizzle ORM** with PostgreSQL support
- **Zod** for data validation
- **In-memory storage** (development)

### Mobile
- **React Native** with Expo
- **Expo Router** for navigation
- **TypeScript** support
- **EAS Build** configuration

## 📊 API Endpoints

### Time Entries
- `GET /api/time-entries` - Get all time entries
- `GET /api/time-entries/active` - Get active entry
- `POST /api/time-entries` - Create new entry
- `PATCH /api/time-entries/:id` - Update entry
- `DELETE /api/time-entries/:id` - Delete entry

### Centers & Employees
- `GET /api/centers` - Get all centers
- `POST /api/centers` - Create center
- `GET /api/employees` - Get all employees
- `POST /api/employees` - Create employee

## 🗂️ Project Structure

```
pointage-app/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── pages/         # Application pages
│   │   └── lib/           # Utilities and hooks
│   └── public/            # Static assets & PWA files
├── server/                 # Express backend
│   ├── index.ts           # Server entry point
│   ├── routes.ts          # API routes
│   └── storage.ts         # Storage interface
├── mobile-app/            # React Native app
│   └── PointageApp/       # Expo project
├── shared/                # Shared TypeScript schemas
└── docs/                  # Documentation files
```

## 🔒 Administrative Features

The app includes password-protected administrative controls:

- **Admin Code**: `1234` (configurable)
- **Protected Actions**: Session editing, deletion, employee schedule modifications
- **Time-Limited Access**: 30-minute authorization tokens
- **Visual Indicators**: Access status shown in menu

## 🌙 Theme Support

Toggle between light and dark themes with automatic persistence. Theme preference is saved locally and applied across all sessions.

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the root directory:

```env
# Database (optional - uses in-memory storage by default)
DATABASE_URL=postgresql://username:password@localhost:5432/pointage

# Session Secret (for production)
SESSION_SECRET=your-secret-key-here

# Node Environment
NODE_ENV=development
```

### Database Setup (Optional)

The app works with in-memory storage by default. To use PostgreSQL:

1. Set up your database
2. Add `DATABASE_URL` to your environment
3. Run migrations: `npm run db:push`

## 📱 PWA Features

- **Offline Support**: Service worker with background sync
- **Installation**: Add to home screen on mobile devices
- **Security**: HTTPS enforcement and CSP headers
- **Background Sync**: Automatic data synchronization
- **Push Notifications**: Ready for notification support

## 🚀 Deployment

### Web Application
- **Replit**: Ready for one-click deployment
- **Vercel/Netlify**: Static frontend with serverless API
- **Docker**: Containerized deployment support

### Mobile Application
- **App Store**: Complete iOS deployment guide included
- **Google Play**: Android deployment configuration ready
- **Expo EAS**: Professional build and distribution

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 💬 Support

For support and questions:
- Check the FAQ section in the app menu
- Review the help documentation
- Create an issue in this repository

---

**Version**: 2.1.0  
**Last Updated**: August 2025