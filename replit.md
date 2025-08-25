# Overview

This is a full-stack civic engagement platform called "IndiaAwakens.org" built with modern web technologies. The application allows citizens to report and track community issues across India's administrative hierarchy (states, districts, wards, panchayats). The platform features issue submission, voting mechanisms, commenting systems, and administrative location browsing.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture

The frontend is built using **React with TypeScript** and follows a component-based architecture:

- **UI Framework**: Uses shadcn/ui components built on Radix UI primitives for consistent, accessible design
- **Styling**: Tailwind CSS with custom Indian flag color themes (saffron, green, navy blue)
- **State Management**: React Query (@tanstack/react-query) for server state and data fetching
- **Routing**: Wouter for lightweight client-side routing
- **Forms**: React Hook Form with Zod validation schemas
- **Build Tool**: Vite for fast development and optimized production builds

The application follows a pages-components structure with reusable UI components, custom hooks for geolocation and mobile detection, and centralized API request handling.

## Backend Architecture

The backend uses **Express.js with TypeScript** in an ESM module setup:

- **API Design**: RESTful API with dedicated route handlers for issues, votes, comments, and administrative levels
- **File Uploads**: Multer middleware for handling attachments (images, videos, documents)
- **Development**: Hot module replacement with Vite integration for seamless development experience
- **Error Handling**: Centralized error middleware with structured JSON responses
- **Logging**: Custom request logging middleware for API monitoring

## Data Storage

The application uses **Drizzle ORM** with **PostgreSQL** for data persistence:

- **Database**: PostgreSQL with Neon serverless integration
- **Schema**: Strongly-typed schema definitions with JSON fields for location data and coordinates
- **Migrations**: Drizzle Kit for schema migrations and database management
- **Storage Interface**: Abstracted storage layer with in-memory fallback for development

The database schema includes:
- Users with location-based profiles
- Issues with hierarchical location categorization
- Vote tracking system
- Comment threads
- Administrative level hierarchy

## Authentication & Authorization

Currently implements a basic anonymous user system. The architecture is prepared for future authentication integration with user sessions and role-based access control.

## External Dependencies

- **Database**: Neon PostgreSQL serverless database (@neondatabase/serverless)
- **UI Components**: Radix UI primitives for accessible, unstyled components
- **Styling**: Tailwind CSS with custom design system
- **File Storage**: Local file system storage with configurable upload limits
- **Maps Integration**: Prepared for geolocation services integration
- **Date Handling**: date-fns for consistent date formatting and manipulation

The application is designed with modularity in mind, allowing for easy integration of additional services like SMS notifications, email services, or third-party mapping APIs.