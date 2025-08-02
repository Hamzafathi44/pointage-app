# Pointage App

## Overview

A time tracking application built with React (frontend) and Express.js (backend) that allows users to check in/out and monitor their work hours. The app features a mobile-first design with three main sections: time tracking (pointage), hours summary, and history. Currently uses in-memory storage but is architected to support PostgreSQL database integration.

## User Preferences

Preferred communication style: Simple, everyday language.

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
- `PATCH /api/time-entries/:id` - Update time entry (check-out)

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