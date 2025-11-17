const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Load planetary data
const planetsData = require('./assets/data/planets.json');

// Error handling middleware
const errorHandler = (err, req, res, next) => {
  console.error('Error:', err.message);
  console.error(err.stack);
  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error',
    timestamp: new Date().toISOString()
  });
};

// Logging middleware
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path} - ${new Date().toISOString()}`);
  next();
});

// Helper functions for orbital calculations
const calculateOrbitalPosition = (planet, date = new Date()) => {
  // Calculate days since epoch (J2000.0: January 1, 2000, 12:00 TT)
  const j2000 = new Date('2000-01-01T12:00:00Z');
  const daysSinceJ2000 = (date - j2000) / (1000 * 60 * 60 * 24);

  // Calculate mean anomaly (simplified circular orbit)
  const meanAnomaly = (2 * Math.PI * daysSinceJ2000 / planet.orbitalPeriodDays) % (2 * Math.PI);

  // Calculate position (simplified circular orbit)
  const semiMajorAxis = planet.distanceFromSunAU;
  const x = semiMajorAxis * Math.cos(meanAnomaly);
  const y = semiMajorAxis * Math.sin(meanAnomaly);
  const z = semiMajorAxis * Math.sin(meanAnomaly) * Math.sin(planet.axialTilt * Math.PI / 180) * 0.1; // Small z component

  return {
    x: x,
    y: y,
    z: z,
    meanAnomaly: meanAnomaly,
    distanceFromSun: Math.sqrt(x * x + y * y + z * z),
    angle: Math.atan2(y, x) * (180 / Math.PI)
  };
};

const calculateScaleFactors = (maxViewportSize = 1000) => {
  // Find the furthest planet
  const maxDistanceAU = Math.max(...planetsData.planets.map(p => p.distanceFromSunAU));
  const maxDiameterKm = Math.max(...planetsData.planets.map(p => p.diameterKm));

  // Scale factors to fit everything in viewport
  const distanceScale = maxViewportSize / (maxDistanceAU * 2.5); // Leave some padding
  const sizeScale = Math.min(distanceScale * 0.05, 10); // Cap planet sizes for visibility
  const sunScale = Math.max(sizeScale * 2, 5); // Ensure Sun is visible

  return {
    distanceScale: distanceScale,
    sizeScale: sizeScale,
    sunScale: sunScale,
    auToPixels: distanceScale,
    kmToPixels: sizeScale / maxDiameterKm,
    viewportSize: maxViewportSize
  };
};

// API Routes

// GET /api/planets - Return all planet data
app.get('/api/planets', (req, res) => {
  try {
    res.json({
      success: true,
      data: planetsData.planets,
      count: planetsData.planets.length,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/planets/:id - Get specific planet details
app.get('/api/planets/:id', (req, res) => {
  try {
    const planetId = req.params.id.toLowerCase();
    const planet = planetsData.planets.find(p => p.id === planetId);

    if (!planet) {
      return res.status(404).json({
        success: false,
        error: `Planet '${planetId}' not found`,
        availablePlanets: planetsData.planets.map(p => p.id)
      });
    }

    res.json({
      success: true,
      data: planet,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/positions - Calculate real-time orbital positions
app.get('/api/positions', (req, res) => {
  try {
    const date = req.query.date ? new Date(req.query.date) : new Date();
    const includeSun = req.query.includeSun === 'true';

    // Calculate positions for all planets
    const positions = planetsData.planets.map(planet => {
      const position = calculateOrbitalPosition(planet, date);
      return {
        id: planet.id,
        name: planet.name,
        position: position,
        orbitalPeriod: planet.orbitalPeriodDays,
        currentSpeed: 2 * Math.PI * planet.distanceFromSunAU / planet.orbitalPeriodDays
      };
    });

    const result = {
      success: true,
      data: positions,
      date: date.toISOString(),
     AU_TO_KM: planetsData.constants.AU_KM
    };

    // Include Sun if requested
    if (includeSun) {
      result.sun = {
        id: planetsData.sun.id,
        name: planetsData.sun.name,
        position: { x: 0, y: 0, z: 0 }
      };
    }

    res.json(result);
  } catch (error) {
    next(error);
  }
});

// GET /api/positions/:id - Calculate position for specific planet
app.get('/api/positions/:id', (req, res) => {
  try {
    const planetId = req.params.id.toLowerCase();
    const planet = planetsData.planets.find(p => p.id === planetId);
    const date = req.query.date ? new Date(req.query.date) : new Date();

    if (!planet) {
      return res.status(404).json({
        success: false,
        error: `Planet '${planetId}' not found`
      });
    }

    const position = calculateOrbitalPosition(planet, date);

    res.json({
      success: true,
      data: {
        id: planet.id,
        name: planet.name,
        position: position,
        date: date.toISOString()
      }
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/scale - Provide scaling factors for visualization
app.get('/api/scale', (req, res) => {
  try {
    const viewportSize = parseInt(req.query.viewportSize) || 1000;
    const scaleFactors = calculateScaleFactors(viewportSize);

    res.json({
      success: true,
      data: {
        ...scaleFactors,
        realWorldRatios: {
          maxDistanceAU: Math.max(...planetsData.planets.map(p => p.distanceFromSunAU)),
          minDistanceAU: Math.min(...planetsData.planets.map(p => p.distanceFromSunAU)),
          maxDiameterKm: Math.max(...planetsData.planets.map(p => p.diameterKm)),
          minDiameterKm: Math.min(...planetsData.planets.map(p => p.diameterKm)),
          sunDiameterKm: planetsData.sun.diameterKm
        },
        recommendations: {
          minViewportSize: 800,
          maxViewportSize: 2000,
          optimalPlanetSize: 3,
          optimalOrbitThickness: 1
        }
      },
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/sun - Get Sun data
app.get('/api/sun', (req, res) => {
  try {
    res.json({
      success: true,
      data: planetsData.sun,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/info - Get general solar system information
app.get('/api/info', (req, res) => {
  try {
    const info = {
      totalPlanets: planetsData.planets.length,
      totalMoons: planetsData.planets.reduce((sum, planet) => sum + planet.numberOfMoons, 0),
      furthestPlanet: planetsData.planets.reduce((max, planet) =>
        planet.distanceFromSunAU > max.distanceFromSunAU ? planet : max
      ),
      largestPlanet: planetsData.planets.reduce((max, planet) =>
        planet.diameterKm > max.diameterKm ? planet : max
      ),
      smallestPlanet: planetsData.planets.reduce((min, planet) =>
        planet.diameterKm < min.diameterKm ? planet : min
      ),
      types: {
        terrestrial: planetsData.planets.filter(p => p.type === 'terrestrial').length,
        gas_giant: planetsData.planets.filter(p => p.type === 'gas_giant').length,
        ice_giant: planetsData.planets.filter(p => p.type === 'ice_giant').length,
        dwarf_planet: planetsData.planets.filter(p => p.type === 'dwarf_planet').length
      },
      constants: planetsData.constants
    };

    res.json({
      success: true,
      data: info,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    next(error);
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    status: 'healthy',
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    timestamp: new Date().toISOString()
  });
});

// 404 handler for API routes
app.use('/api', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'API endpoint not found',
    availableEndpoints: [
      'GET /api/planets',
      'GET /api/planets/:id',
      'GET /api/positions',
      'GET /api/positions/:id',
      'GET /api/scale',
      'GET /api/sun',
      'GET /api/info',
      'GET /api/health'
    ]
  });
});

// Apply error handling middleware
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  console.log(`🌟 Solar System API Server running on port ${PORT}`);
  console.log(`📊 API Documentation: http://localhost:${PORT}/api/health`);
  console.log(`🪐 Planets Data: ${planetsData.planets.length} planets loaded`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
});

module.exports = app;