# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a **3D Solar System Visualization** project combining a Three.js/Vite frontend with an Express.js backend. It provides an interactive 3D experience with scientifically accurate planetary data and real-time orbital animations.

## Development Commands

```bash
# Install dependencies
npm install
npm run install:frontend  # Install frontend dependencies

# Development (recommended)
npm run dev              # Start both frontend (localhost:3000) and backend (localhost:3001)
npm run dev:backend      # Backend only (port 3001)
npm run dev:frontend     # Frontend only (port 3000)

# Production
npm run build            # Build frontend for production
npm run preview          # Preview production build
npm start               # Start production server
```

## Architecture Overview

**Frontend Structure** (`/frontend/src/`):
- `main.js` - Central orchestrator handling Three.js scene setup, camera controls, animation loop
- `SolarSystem.js` - Planet creation, orbital mechanics, 3D rendering with NASA-accurate data
- `UIController.js` - User interface controls (speed, orbits, labels, search, follow mode)
- `PlanetInfo.js` - Planet information display panels with astronomical data
- `APIController.js` - Backend API integration for real-time calculations
- `SearchManager.js` - Planet search and filtering capabilities

**Backend Structure**:
- `server.js` - Express RESTful API with comprehensive planetary endpoints
- `/assets/data/planets.json` - NASA-accurate planetary data (orbital mechanics, physical properties)

**Key Technologies**:
- Frontend: Three.js (WebGL), Vite, Tailwind CSS, ES6+ JavaScript
- Backend: Express.js, CORS, dotenv

## API Endpoints

```
GET  /api/planets              # All planetary data
GET  /api/planets/:id          # Specific planet details
GET  /api/positions             # Real-time orbital positions
GET  /api/positions/:id         # Specific planet position
GET  /api/scale                # Visualization scaling factors
GET  /api/sun                  # Sun data
GET  /api/info                 # General solar system information
GET  /api/health               # Health check
```

## Key Features

**3D Visualization**:
- Real-time orbital animations with scientifically accurate relative speeds
- 10,000+ procedurally generated star field
- Saturn's rings, Earth's atmosphere, planet textures (optional)
- Dynamic camera following system (press F on planet)

**User Interactions**:
- Mouse: drag to rotate, scroll to zoom, click planet to focus
- Keyboard: Space (pause), R (reset), O (orbits), L (labels), F (follow)
- Touch: drag to rotate, pinch to zoom, tap to focus

## Configuration

**Environment Variables** (.env file):
```
PORT=3001
FRONTEND_URL=http://localhost:3000
NODE_ENV=development
```

**Optional Planet Textures**:
Place equirectangular textures in `/frontend/assets/textures/`:
- mercury.jpg, venus.jpg, earth.jpg, mars.jpg, jupiter.jpg, saturn.jpg, uranus.jpg, neptune.jpg
- Recommended: 2048x1024 pixels

## Data Structure

The planetary data (`/assets/data/planets.json`) contains comprehensive NASA data including:
- Physical properties (diameter, mass, gravity, temperature)
- Orbital mechanics (distance, period, eccentricity, axial tilt)
- Atmospheric composition and pressure
- Characteristic descriptions

## Development Notes

- Frontend runs on port 3000, backend on port 3001
- No database required - all data from JSON files with real-time calculations
- WebGL requirement for 3D rendering
- Mobile-responsive with touch gesture support
- No formal test suite currently configured
- Uses plain JavaScript (no TypeScript)