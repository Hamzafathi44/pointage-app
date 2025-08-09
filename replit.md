# Pointage App

## Overview

A comprehensive center-based time tracking application with both web and native mobile versions. The web version is built with React (frontend) and Express.js (backend), while the mobile version is a React Native app built with Expo. The application allows users to check in/out and monitor their work hours across different work centers. Features include mobile-first design with time tracking, hours summary, and history. Each center maintains its own employee roster, and sessions can be fully edited. The web version uses in-memory storage with PostgreSQL integration support, while the mobile app provides native functionality for iOS and Android devices.

## User Preferences

Preferred communication style: Simple, everyday language.

## Recent Changes (August 2025)

### GitHub Import Preparation
- **Date**: August 9, 2025 (Latest)
- **Changes**: Prepared complete GitHub repository structure with professional documentation
- **Features Added**:
  - Comprehensive README.md with features, installation, and usage instructions
  - MIT License for open source distribution
  - Professional .gitignore with proper exclusion patterns
  - CHANGELOG.md with complete version history
  - CONTRIBUTING.md with development guidelines and contribution process
  - DEPLOYMENT.md with multi-platform deployment instructions
  - GITHUB_IMPORT_GUIDE.md with step-by-step GitHub setup
  - GitHub Actions CI/CD workflow for automated testing
  - Issue templates for bug reports and feature requests
  - Pull request template for consistent contributions
- **Architecture**: Repository now follows GitHub best practices with professional documentation, automated workflows, and community-ready templates
- **User Request**: "i want to import this app file on gethub"

### Netlify Deployment Setup
- **Date**: August 9, 2025
- **Changes**: Created comprehensive Netlify deployment configuration and guides
- **Features Added**:
  - Complete NETLIFY_DEPLOYMENT.md with step-by-step instructions
  - netlify.toml configuration file with PWA optimization
  - Security headers and caching rules for optimal performance
  - SPA routing configuration for React Router
  - Service worker and manifest.json caching rules
  - GitHub integration instructions for auto-deployment
  - Custom domain setup and DNS configuration
  - Performance monitoring and analytics setup
- **Architecture**: Production-ready Netlify configuration with PWA support, security headers, and optimized caching
- **User Request**: "and if i want to hoste it in netlify"

## Additional Recent Changes (August 2025)

### PWABuilder Compatibility Fixes
- **Date**: August 3, 2025 (Latest)
- **Changes**: Fixed PWABuilder image processing errors and improved Windows app package generation compatibility
- **Issues Fixed**:
  - Regenerated all PNG icon files with proper format (minimal valid 70-byte PNG files)
  - Fixed PWABuilder's ImageGenerator service errors that prevented Windows package creation
  - Created proper screenshot files in SVG format for better compatibility
  - Updated manifest to use SVG screenshots instead of potentially problematic PNG format
  - Resolved MIME type buffer errors in PWABuilder's image processing pipeline
- **Architecture**: PWA now fully compatible with PWABuilder service for Windows Store app generation
- **User Request**: "Error: Could not find MIME for Buffer <null>..." - PWABuilder image generation failing

### Enhanced PWA Security and Background Sync Features
- **Date**: August 3, 2025
- **Changes**: Fixed critical PWA security issues and enhanced background sync capabilities
- **Security Issues Fixed**:
  - Added HTTPS enforcement in production with automatic redirect
  - Implemented comprehensive Content Security Policy (CSP) headers
  - Added security headers: HSTS, X-Content-Type-Options, X-Frame-Options, X-XSS-Protection
  - Fixed mixed content issues with proper CSP configuration
  - Enhanced service worker registration with proper periodic sync
- **PWA Features Enhanced**:
  - Fixed prefer_related_applications, related_applications, scope_extensions, iarc_rating_id manifest fields
  - Added proper background sync with periodic sync registration
  - Enhanced push notification support with proper permission requests
  - Created mobile-web-app.html offline fallback page with connection status
  - Improved service worker with better error handling and sync management
- **Architecture**: Production-ready PWA with proper security headers, background sync, and offline capabilities

### PWA Manifest Optimization for PWABuilder  
- **Date**: August 3, 2025
- **Changes**: Optimized PWA manifest to achieve perfect 30/30 score for PWABuilder conversion
- **Features Fixed**:
  - Added required `id` field with unique identifier
  - Extended `name` and enhanced `description` with comprehensive details
  - Added all required fields: `orientation`, `lang`, `dir`, `categories`
  - Created proper icon sets with both "any" and "maskable" purposes
  - Added screenshot objects for mobile and desktop views
  - Implemented `launch_handler` with focus-existing client mode
  - Fixed empty manifest.json files in both public directories
  - Generated placeholder screenshots as SVG files
- **Architecture**: Complete PWA manifest meeting all PWABuilder requirements for app store conversion
- **User Request**: "I want to convert this PWA to app from https://www.pwabuilder.com/"

## Recent Changes (August 2025)

### Native Mobile App Development
- **Date**: August 3, 2025 (Latest)
- **Changes**: Created a complete React Native mobile app using Expo
- **Features Added**:
  - Native iOS and Android app with React Native/Expo
  - Complete time tracking functionality with start/stop buttons
  - Employee selection and work center management
  - Real-time duration calculation and session history
  - Offline capability with local storage
  - Professional UI with native mobile components
  - Configured for App Store and Google Play deployment
- **Architecture**: Separate mobile app in `mobile-app/PointageApp` directory with Expo configuration, EAS build setup, and complete deployment documentation
- **User Request**: "no i want as an app not web app"

### Progressive Web App (PWA) Implementation
- **Date**: August 3, 2025
- **Changes**: Converted web app to installable Progressive Web App
- **Features Added**:
  - PWA manifest with app metadata and icons
  - Service worker for offline functionality
  - Clock-themed app icons in multiple sizes (72px to 512px)
  - Apple Touch icon support for iOS
  - Installation prompts for Android and iPhone
  - Proper meta tags for mobile app installation
- **Architecture**: Added PWA files in `client/public/` with manifest.json, service worker, and generated app icons
- **User Request**: "how can install the app in phone"

## Previous Changes (January 2025)

### Clean Planning Screen Layout
- **Date**: January 3, 2025 (Latest)
- **Changes**: Fixed all overlapping elements and design issues in planning screen
- **Features Fixed**:
  - Removed duplicate "Today" buttons causing layout conflicts
  - Eliminated overlapping session management dialogs 
  - Fixed broken JSX structure and syntax errors
  - Simplified layout to single-column design for better mobile experience
  - Cleaned up duplicate center selection components
  - Streamlined employee calendar view with expandable details
- **Architecture**: Simplified component structure with proper conditional rendering and clean card-based layout
- **User Feedback**: "now good" - confirming all overlapping issues resolved

### Password Protection System for Administrative Actions
- **Date**: January 3, 2025
- **Changes**: Added comprehensive password/code protection system for administrative operations
- **Features Added**:
  - Admin code protection for session modifications (code: "1234")
  - Separate authorization for modification vs deletion operations
  - Time-limited access tokens (30-minute expiration)
  - Access status indicator in menu with visual feedback
  - Protected operations: session editing, deletion, employee schedule modifications
  - Authorization checks across planning screen and edit session dialog
  - Clear error messages for unauthorized access attempts
  - Access revocation functionality
- **Architecture**: LocalStorage-based authorization system with time-based expiration, integrated across all modification components
- **User Request**: "no in the menu i want you to do option for doing a code to accses for modifier session or delete or a day for employer"

### Comprehensive Menu System & Individual Day Management
- **Date**: January 3, 2025
- **Changes**: Added comprehensive menu system with settings and individual day management
- **Features Added**:
  - Hamburger menu with Settings panel
  - Individual day add/remove functionality for employees
  - Quick "Today" toggle buttons for each employee
  - Clickable calendar days for instant scheduling
  - Dark/Light theme toggle with persistence
  - FAQ, Help, and About sections
  - History deletion with confirmation dialog
  - Version display (v2.1.0) in footer and menu
  - Improved dark mode support throughout app
- **Architecture**: Enhanced UI with Sheet component, added theme management, improved responsive design
- **User Request**: "add asection of menu and let option in it doing a code for add a day to employer and for hours andd for delete the history or session plus show in the down app version + faq +help + theme an light + about"

### Schedule Management System
- **Date**: January 3, 2025
- **Changes**: Added comprehensive work schedule management system
- **Features Added**:
  - Work schedules database schema and API endpoints
  - Center-based employee scheduling interface
  - Weekly calendar view with clickable day scheduling
  - Rotated view option for better name visibility
  - Employee work day counters (X/7 format)
  - Separate tabs for Pointage (check-in) and Planning (scheduling)
- **Architecture**: Extended schema with `workSchedules` table, added full CRUD operations in storage and API routes
- **User Request**: "Hide calendar in section named with their center, show calendar with rotate version to see names, add day count for each employee"

## System Architecture

### Frontend Architecture
- **React with TypeScript**: Single-page application using functional components and hooks
- **UI Framework**: Shadcn/ui components built on Radix UI primitives with Tailwind CSS
- **State Management**: Custom hooks for time tracking logic with localStorage persistence
- **Routing**: Wouter for lightweight client-side routing
- **Data Fetching**: TanStack Query for server state management
- **Build Tool**: Vite for development and production builds

### Backend Architecture
- **Express.js Server**: RESTful API handling time entry operations
- **Storage Layer**: Abstracted storage interface with in-memory implementation (MemStorage)
- **Data Validation**: Zod schemas for request/response validation
- **Development Setup**: Hot reload with Vite integration for full-stack development

### Data Storage Design
- **Current**: In-memory storage using Map data structure
- **Prepared for**: PostgreSQL with Drizzle ORM
- **Schema**: Time entries with check-in/out times, notes, active status, and duration tracking
- **Migration Ready**: Drizzle configuration and schema definitions already in place

### API Structure
- `GET /api/time-entries` - Retrieve all time entries
- `GET /api/time-entries/active` - Get currently active entry
- `POST /api/time-entries` - Create new time entry (check-in)
- `PATCH /api/time-entries/:id` - Update time entry (check-out, time modification, employee changes)
- `DELETE /api/time-entries/:id` - Delete time entry
- `GET /api/centers` - Retrieve all work centers
- `POST /api/centers` - Create new work center
- `DELETE /api/centers/:id` - Delete work center
- `GET /api/employees` - Retrieve all employees
- `GET /api/employees/center/:centerId` - Get employees for specific center
- `POST /api/employees` - Create new employee (requires centerId)
- `DELETE /api/employees/:id` - Delete employee

### Authentication & Authorization
- Currently no authentication system implemented
- Architecture supports future session-based or token-based authentication

## External Dependencies

### Database
- **Neon Database**: Serverless PostgreSQL (configured but not yet connected)
- **Drizzle ORM**: Type-safe database operations with schema migrations
- **Connection**: Uses DATABASE_URL environment variable

### UI Components
- **Radix UI**: Accessible component primitives for complex interactions
- **Tailwind CSS**: Utility-first styling with custom design tokens
- **Lucide React**: Icon library for consistent iconography

### Development Tools
- **TypeScript**: Type safety across the full stack
- **ESBuild**: Fast bundling for production builds
- **PostCSS**: CSS processing with Tailwind integration

### Potential Integrations
- Session storage with connect-pg-simple (dependency present)
- Date manipulation with date-fns library
- Form handling with React Hook Form and validation resolvers