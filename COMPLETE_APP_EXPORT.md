# Pointage Time Tracking App - Complete Export

## Project Structure
```
pointage-app/
├── client/                     # Frontend React app
│   ├── public/                 # Static assets
│   │   ├── icons/             # PWA icons
│   │   ├── manifest.json      # PWA manifest
│   │   └── sw.js             # Service worker
│   ├── src/
│   │   ├── components/        # React components
│   │   ├── hooks/            # Custom hooks
│   │   ├── lib/              # Utilities
│   │   ├── pages/            # Page components
│   │   ├── App.tsx           # Main app component
│   │   ├── main.tsx          # Entry point
│   │   └── index.css         # Global styles
│   └── index.html            # HTML template
├── server/                    # Backend Express app
│   ├── index.ts              # Server entry point
│   ├── routes.ts             # API routes
│   ├── storage.ts            # Data storage
│   └── vite.ts               # Vite integration
├── shared/                    # Shared types/schemas
│   └── schema.ts             # Database schemas
├── mobile-app/               # React Native app
│   └── PointageApp/          # Expo mobile app
├── package.json              # Dependencies
├── vite.config.ts            # Build configuration
├── tailwind.config.ts        # Styling configuration
└── drizzle.config.ts         # Database configuration
```

## Key Features
- ✅ Time tracking with check-in/check-out
- ✅ Multi-employee session management  
- ✅ Work center organization
- ✅ Employee scheduling/planning
- ✅ Hours summary with overtime calculation
- ✅ Session history with edit capabilities
- ✅ Admin code protection (code: "1234")
- ✅ Dark/Light theme toggle
- ✅ PWA installable on mobile devices
- ✅ Offline functionality
- ✅ React Native mobile app
- ✅ Windows app packaging ready

## Technology Stack
- **Frontend:** React 18 + TypeScript + Tailwind CSS
- **Backend:** Express.js + Node.js
- **Database:** PostgreSQL with Drizzle ORM (in-memory for now)
- **Mobile:** React Native + Expo
- **PWA:** Service Worker + Web App Manifest
- **Build:** Vite + PostCSS
- **UI:** Shadcn/ui components + Lucide icons

## Installation & Setup
1. `npm install` - Install dependencies
2. `npm run dev` - Start development server
3. Open browser to localhost:5000

## Mobile Installation
- **PWA:** Add to home screen from browser
- **Native:** Build with Expo EAS for app stores

## Admin Access
- Code: "1234" for protected operations
- 30-minute authorization window
- Protected: edit sessions, delete data, modify schedules

---

*Generated: August 2025 - Complete professional time tracking solution*