# Solar System API Documentation

## Overview

This backend API provides NASA-accurate planetary data and orbital calculations for a 3D Solar System visualization application. The API serves comprehensive astronomical data including planet characteristics, real-time orbital positions, and scaling utilities.

## Base URL

```
http://localhost:3001
```

## Authentication

No authentication required - all endpoints are publicly accessible.

## Data Format

All responses are in JSON format with the following structure:
```json
{
  "success": true,
  "data": {...},
  "timestamp": "2025-11-17T12:00:00.000Z"
}
```

Error responses include:
```json
{
  "success": false,
  "error": "Error description",
  "timestamp": "2025-11-17T12:00:00.000Z"
}
```

## Endpoints

### 1. Get All Planets
**GET** `/api/planets`

Returns comprehensive data for all planets in the solar system.

#### Response Example
```json
{
  "success": true,
  "data": [
    {
      "id": "earth",
      "name": "Earth",
      "diameterKm": 12756,
      "diameterEarthRatios": 1.0,
      "massKg": 5.972e24,
      "massEarthRatios": 1.0,
      "distanceFromSunAU": 1.0,
      "distanceFromSunKm": 149.6e6,
      "orbitalPeriodDays": 365.26,
      "orbitalPeriodYears": 1.0,
      "rotationPeriodDays": 0.997,
      "rotationPeriodHours": 23.934,
      "numberOfMoons": 1,
      "axialTilt": 23.44,
      "orbitalEccentricity": 0.017,
      "averageTemperatureC": 15,
      "surfaceGravity": 9.8,
      "escapeVelocity": 11.19,
      "atmosphere": {
        "composition": "78% Nitrogen, 21% Oxygen, 1% other gases",
        "pressure": "1 bar"
      },
      "characteristics": "Our home planet, only known planet with life...",
      "color": "#6B93D6",
      "type": "terrestrial"
    }
  ],
  "count": 10,
  "timestamp": "2025-11-17T12:00:00.000Z"
}
```

### 2. Get Specific Planet
**GET** `/api/planets/:id`

Returns detailed information for a specific planet.

#### Parameters
- `id` (string): Planet identifier (mercury, venus, earth, mars, jupiter, saturn, uranus, neptune, pluto)

#### Response Example
```json
{
  "success": true,
  "data": {
    "id": "mars",
    "name": "Mars",
    "diameterKm": 6792,
    "diameterEarthRatios": 0.532,
    // ... all planet fields
  },
  "timestamp": "2025-11-17T12:00:00.000Z"
}
```

### 3. Get All Orbital Positions
**GET** `/api/positions`

Calculates current orbital positions for all planets based on date.

#### Query Parameters
- `date` (optional): ISO date string (defaults to current date)
- `includeSun` (optional): Set to 'true' to include Sun position (defaults to false)

#### Response Example
```json
{
  "success": true,
  "data": [
    {
      "id": "earth",
      "name": "Earth",
      "position": {
        "x": 0.987,
        "y": 0.159,
        "z": 0.001,
        "meanAnomaly": 3.141,
        "distanceFromSun": 0.999,
        "angle": 9.2
      },
      "orbitalPeriod": 365.26,
      "currentSpeed": 0.0172
    }
  ],
  "date": "2025-11-17T12:00:00.000Z",
  "AU_TO_KM": 149597870.7
}
```

### 4. Get Specific Planet Position
**GET** `/api/positions/:id`

Calculates orbital position for a specific planet.

#### Parameters
- `id` (string): Planet identifier

#### Query Parameters
- `date` (optional): ISO date string (defaults to current date)

#### Response Example
```json
{
  "success": true,
  "data": {
    "id": "jupiter",
    "name": "Jupiter",
    "position": {
      "x": 4.842,
      "y": 2.157,
      "z": 0.234,
      "meanAnomaly": 2.847,
      "distanceFromSun": 5.293,
      "angle": 23.7
    },
    "date": "2025-11-17T12:00:00.000Z"
  }
}
```

### 5. Get Scale Factors
**GET** `/api/scale`

Provides scaling factors for visualization to handle vast distance differences.

#### Query Parameters
- `viewportSize` (optional): Maximum viewport size in pixels (defaults to 1000)

#### Response Example
```json
{
  "success": true,
  "data": {
    "distanceScale": 25.3,
    "sizeScale": 7.8,
    "sunScale": 15.6,
    "auToPixels": 25.3,
    "kmToPixels": 0.0000012,
    "viewportSize": 1000,
    "realWorldRatios": {
      "maxDistanceAU": 39.48,
      "minDistanceAU": 0.39,
      "maxDiameterKm": 142984,
      "minDiameterKm": 2377,
      "sunDiameterKm": 1391016
    },
    "recommendations": {
      "minViewportSize": 800,
      "maxViewportSize": 2000,
      "optimalPlanetSize": 3,
      "optimalOrbitThickness": 1
    }
  },
  "timestamp": "2025-11-17T12:00:00.000Z"
}
```

### 6. Get Sun Data
**GET** `/api/sun`

Returns detailed information about the Sun.

#### Response Example
```json
{
  "success": true,
  "data": {
    "id": "sun",
    "name": "Sun",
    "diameterKm": 1391016,
    "diameterEarthRatios": 109.2,
    "massKg": 1.989e30,
    "massEarthRatios": 333000,
    "surfaceTemperatureC": 5505,
    "coreTemperatureC": 15e6,
    "luminosity": 3.828e26,
    "composition": {
      "hydrogen": 73.46,
      "helium": 24.85,
      "other": 1.69
    },
    "characteristics": "Our star, G-type main-sequence star...",
    "color": "#FDB813"
  },
  "timestamp": "2025-11-17T12:00:00.000Z"
}
```

### 7. Get Solar System Info
**GET** `/api/info`

Returns general statistics and information about the solar system.

#### Response Example
```json
{
  "success": true,
  "data": {
    "totalPlanets": 10,
    "totalMoons": 229,
    "furthestPlanet": {
      "id": "pluto",
      "name": "Pluto",
      "distanceFromSunAU": 39.48
    },
    "largestPlanet": {
      "id": "jupiter",
      "name": "Jupiter",
      "diameterKm": 142984
    },
    "smallestPlanet": {
      "id": "mercury",
      "name": "Mercury",
      "diameterKm": 4879
    },
    "types": {
      "terrestrial": 4,
      "gas_giant": 2,
      "ice_giant": 2,
      "dwarf_planet": 1
    },
    "constants": {
      "AU_KM": 149597870.7,
      "EARTH_RADIUS_KM": 6371,
      "EARTH_MASS_KG": 5.972e24,
      "GRAVITATIONAL_CONSTANT": 6.67430e-11,
      "LIGHT_YEAR_KM": 9.461e12
    }
  },
  "timestamp": "2025-11-17T12:00:00.000Z"
}
```

### 8. Health Check
**GET** `/api/health`

Returns server status and health information.

#### Response Example
```json
{
  "success": true,
  "status": "healthy",
  "uptime": 3600.5,
  "memory": {
    "rss": 50331648,
    "heapTotal": 20971520,
    "heapUsed": 15728640,
    "external": 1048576
  },
  "timestamp": "2025-11-17T12:00:00.000Z"
}
```

## Data Fields Description

### Planet Data Fields

| Field | Type | Description |
|-------|------|-------------|
| `id` | string | Unique identifier (lowercase) |
| `name` | string | Full planet name |
| `diameterKm` | number | Diameter in kilometers |
| `diameterEarthRatios` | number | Diameter relative to Earth |
| `massKg` | number | Mass in kilograms |
| `massEarthRatios` | number | Mass relative to Earth |
| `distanceFromSunAU` | number | Distance from Sun in Astronomical Units |
| `distanceFromSunKm` | number | Distance from Sun in kilometers |
| `orbitalPeriodDays` | number | Orbital period in Earth days |
| `orbitalPeriodYears` | number | Orbital period in Earth years |
| `rotationPeriodDays` | number | Rotation period in Earth days |
| `rotationPeriodHours` | number | Rotation period in hours |
| `numberOfMoons` | number | Number of known moons |
| `axialTilt` | number | Axial tilt in degrees |
| `orbitalEccentricity` | number | Orbital eccentricity (0 = circular) |
| `averageTemperatureC` | number | Average surface temperature in Celsius |
| `surfaceGravity` | number | Surface gravity in m/s² |
| `escapeVelocity` | number | Escape velocity in km/s |
| `atmosphere` | object | Atmospheric composition and pressure |
| `characteristics` | string | Notable characteristics |
| `color` | string | Hex color for visualization |
| `type` | string | Planet type (terrestrial, gas_giant, ice_giant, dwarf_planet) |

### Orbital Position Fields

| Field | Type | Description |
|-------|------|-------------|
| `x` | number | X coordinate in AU |
| `y` | number | Y coordinate in AU |
| `z` | number | Z coordinate in AU (slight inclination) |
| `meanAnomaly` | number | Mean anomaly in radians |
| `distanceFromSun` | number | Current distance from Sun in AU |
| `angle` | number | Angular position in degrees |

## Usage Examples

### Example 1: Basic Planet Data Request
```bash
curl http://localhost:3001/api/planets
```

### Example 2: Get Mars Data
```bash
curl http://localhost:3001/api/planets/mars
```

### Example 3: Calculate Positions for Specific Date
```bash
curl "http://localhost:3001/api/positions?date=2025-01-01T00:00:00Z&includeSun=true"
```

### Example 4: Get Scaling for Large Display
```bash
curl "http://localhost:3001/api/scale?viewportSize=1920"
```

## Development

### Running the Server

Development mode with auto-restart:
```bash
npm run dev
```

Production mode:
```bash
npm start
```

### Environment Variables

Create a `.env` file in the root directory:

```
PORT=3001
FRONTEND_URL=http://localhost:3000
NODE_ENV=development
```

## Rate Limiting

Currently, there are no rate limits implemented. Consider adding rate limiting for production use.

## Error Handling

The API includes comprehensive error handling:
- 404 for missing resources
- 500 for server errors
- Detailed error messages and timestamps
- Request logging for debugging

## Data Sources

Planetary data compiled from NASA sources:
- NASA Solar System Exploration
- Jet Propulsion Laboratory (JPL)
- Planetary Fact Sheets
- Current astronomical research

## Mathematical Calculations

### Orbital Position Calculations

The API uses simplified circular orbit approximations for performance:

1. **Mean Anomaly**: $M = 2\pi \times \frac{days\_since\_J2000}{orbital\_period\_days} \pmod{2\pi}$

2. **Position**:
   - $x = a \times \cos(M)$
   - $y = a \times \sin(M)$
   - $z = a \times \sin(M) \times \sin(\text{axial\_tilt}) \times 0.1$

Where:
- $a$ = semi-major axis (distance from Sun in AU)
- $M$ = mean anomaly

### Scale Calculations

Scale factors are calculated to fit the solar system into a specified viewport while maintaining visibility and proportional relationships.

## Performance Considerations

- Data is loaded from JSON file on startup for fast access
- Orbital calculations are simplified for real-time performance
- Response caching could be added for frequently requested data
- Consider implementing Redis for session management and caching

## Future Enhancements

- Add more accurate elliptical orbit calculations
- Include moon orbital data
- Add asteroid belt information
- Implement real-time solar event data
- Add historical position calculations
- Include comet data and trajectories