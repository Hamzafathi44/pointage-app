# Changelog

All notable changes to the Pointage App project will be documented in this file.

## [2.1.0] - 2025-08-03

### Added
- **PWABuilder Compatibility**: Fixed image processing errors for Windows app package generation
- **Enhanced PWA Security**: HTTPS enforcement, CSP headers, security headers (HSTS, X-Content-Type-Options, etc.)
- **Background Sync**: Enhanced service worker with periodic sync and push notification support
- **Native Mobile App**: Complete React Native app with Expo for iOS and Android
- **PWA Manifest Optimization**: Perfect 30/30 score for PWABuilder conversion
- **Administrative Controls**: Password protection system for session modifications
- **Schedule Management**: Weekly calendar view with employee work day scheduling
- **Menu System**: Comprehensive settings panel with theme toggle and help sections

### Fixed
- PWABuilder image generation errors with proper PNG format files
- Mixed content issues with comprehensive CSP configuration
- Service worker registration with proper error handling
- Overlapping elements in planning screen layout
- Duplicate components causing layout conflicts

### Security
- HTTPS enforcement in production environment
- Comprehensive Content Security Policy implementation
- Security headers for enhanced protection
- Time-limited access tokens for administrative actions

## [2.0.0] - 2025-01-03

### Added
- **Multi-Center Support**: Work centers with individual employee rosters
- **Employee Management**: Full CRUD operations for employees per center
- **Time Tracking**: Start/stop sessions with duration calculation
- **Session History**: Complete history with edit/delete capabilities
- **Dark/Light Theme**: Theme toggle with localStorage persistence
- **Progressive Web App**: PWA support with offline functionality
- **Mobile-First Design**: Responsive design optimized for mobile devices

### Technical
- React with TypeScript frontend
- Express.js backend with RESTful API
- Drizzle ORM with PostgreSQL support
- In-memory storage for development
- Shadcn/ui component library
- TanStack Query for data management

## [1.0.0] - 2025-01-01

### Added
- Initial release with basic time tracking functionality
- Simple check-in/check-out system
- Local storage persistence
- Basic mobile-responsive design

---

## Version Numbering

This project follows [Semantic Versioning](https://semver.org/):
- **MAJOR** version for incompatible API changes
- **MINOR** version for backward-compatible functionality additions  
- **PATCH** version for backward-compatible bug fixes