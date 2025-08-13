# Overview

This is an AI-powered game creation platform that generates complete 3D games based on natural language commands. Users can describe any type of game, and the AI will create everything: 3D models, terrain, gameplay mechanics, UI, and complete game worlds. The platform supports real-time game generation, modification, and restart capabilities. Built with React Three Fiber and OpenAI's GPT-4 API for comprehensive AI-driven game development.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **3D Engine**: React Three Fiber for 3D rendering with Three.js integration
- **UI Framework**: React with TypeScript and Tailwind CSS for styling
- **Component Library**: Radix UI components for consistent UI elements
- **State Management**: Zustand stores for game state, player state, and audio management
- **Asset Handling**: Support for GLTF/GLB models, audio files, and GLSL shaders

## Backend Architecture
- **Server Framework**: Express.js with TypeScript running in ES module mode
- **API Design**: RESTful endpoints with JSON responses
- **Development Setup**: Vite integration for hot module replacement and development server
- **Build Process**: ESBuild for server bundling and Vite for client bundling

## Data Storage Solutions
- **Database**: PostgreSQL with Drizzle ORM for schema management and migrations
- **Database Provider**: Configured for Neon Database (serverless PostgreSQL)
- **Schema Definition**: Type-safe database schemas with Zod validation
- **Development Storage**: In-memory storage fallback for development/testing

## Game Engine Components
- **Player System**: Physics-based movement with keyboard controls (WASD/arrows)
- **Camera System**: Third-person camera that follows the player smoothly
- **Terrain Generation**: Static terrain with lighting and shadows
- **Audio System**: Background music and sound effects with mute controls
- **Game Phases**: State-driven game flow (ready → playing → ended)

## AI Integration
- **Object Generation**: OpenAI GPT-4o integration for creating dynamic 3D game objects
- **API Endpoint**: `/api/generate-objects` for requesting AI-generated content
- **Response Format**: Structured JSON with object properties (type, color, description, size)
- **Error Handling**: Fallback objects when AI generation fails

## External Dependencies

### Third-Party Services
- **OpenAI API**: GPT-4o model for AI-powered object generation
- **Neon Database**: Serverless PostgreSQL hosting
- **Font Provider**: Fontsource for Inter font family

### Key Libraries
- **3D Graphics**: @react-three/fiber, @react-three/drei, @react-three/postprocessing
- **Database**: drizzle-orm, @neondatabase/serverless
- **UI Components**: @radix-ui component library
- **State Management**: zustand with subscriptions
- **HTTP Client**: @tanstack/react-query for server state management
- **Build Tools**: Vite, ESBuild, TypeScript
- **Styling**: Tailwind CSS with custom design tokens

### Development Tools
- **Schema Management**: drizzle-kit for database migrations
- **Type Safety**: TypeScript with strict configuration
- **Code Quality**: ESLint integration through Vite
- **Error Handling**: @replit/vite-plugin-runtime-error-modal for development

The architecture supports both development and production environments with proper error handling, type safety, and scalable 3D rendering performance.