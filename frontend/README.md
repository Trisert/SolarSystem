# 3D Solar System Web Application

An interactive 3D visualization of our solar system built with Three.js and modern web technologies.

## 🚀 Features

### Core Functionality
- **Realistic 3D Visualization**: Accurate planetary representation with proper scaling and orbital mechanics
- **Interactive Camera Controls**: Zoom, rotate, and pan around the solar system
- **Real-time Animation**: Planets orbit and rotate with scientifically accurate relative speeds
- **Responsive Design**: Works seamlessly on desktop and mobile devices

### Visual Features
- **Dynamic Star Field**: 10,000+ procedurally generated stars for immersive space environment
- **Planet Atmospheres**: Earth features a realistic atmospheric glow effect
- **Saturn's Rings**: Detailed ring system with proper transparency
- **Orbital Paths**: Visual representation of planetary orbits
- **Planet Labels**: Dynamic text labels that follow camera view

### Interactive Elements
- **Planet Selection**: Click on any planet to focus and view detailed information
- **Hover Effects**: Visual feedback when hovering over planets
- **Information Panel**: Displays real astronomical data for each celestial body
- **Camera Animation**: Smooth transitions when focusing on planets

### User Interface
- **Control Panel**: Adjust animation speed, toggle visual features
- **Settings Options**: Show/hide orbits, labels, and enable realistic scaling
- **Keyboard Shortcuts**: Quick access to common functions
- **Touch Support**: Full mobile/tablet compatibility

## 🛠️ Technology Stack

### Frontend Technologies
- **Three.js** (v0.170.0): 3D graphics and rendering engine
- **Vite** (v6.0.3): Modern build tool and development server
- **JavaScript ES6+**: Modern JavaScript with modules and async/await
- **HTML5 Canvas**: High-performance 3D rendering
- **CSS3**: Responsive design and animations

### Architecture Pattern
- **Modular Design**: Separated concerns with dedicated classes
- **Event-Driven**: User interactions and system updates
- **Component-Based**: Reusable UI and 3D components

## 📁 Project Structure

```
frontend/
├── src/
│   ├── main.js                 # Main application entry point
│   ├── SolarSystem.js          # Planet system management
│   ├── PlanetInfo.js           # Planet information display
│   ├── UIController.js         # User interface controls
│   └── APIController.js        # Backend integration
├── assets/
│   └── textures/               # Planet surface textures
├── public/                     # Static assets
├── index.html                  # Main HTML file
├── package.json                # Dependencies and scripts
├── vite.config.js              # Vite configuration
└── README.md                   # This documentation
```

## 🎮 Controls Guide

### Mouse Controls
- **Left Click + Drag**: Rotate camera around solar system
- **Right Click + Drag**: Pan camera view
- **Scroll Wheel**: Zoom in/out
- **Left Click on Planet**: Focus camera on selected planet

### Keyboard Shortcuts
- **Space**: Play/pause animation
- **R**: Reset camera to default view
- **O**: Toggle orbital path visibility
- **L**: Toggle planet labels

### Touch Controls (Mobile/Tablet)
- **Single Finger Drag**: Rotate camera
- **Pinch**: Zoom in/out
- **Tap Planet**: Focus on selected planet

### UI Controls
- **Animation Speed Slider**: Control orbital and rotation speeds
- **Show Orbits**: Toggle orbital path lines
- **Show Labels**: Toggle planet name labels
- **Realistic Scale**: Switch between artistic and scientific proportions
- **Reset View**: Return to default camera position
- **Pause/Play**: Control animation state

## 🌍 Planet Data

The application includes all 8 planets plus the Sun:

| Planet | Radius (km) | Distance (million km) | Orbital Period | Rotation Period |
|--------|-------------|----------------------|----------------|-----------------|
| Mercury | 2,440 | 57.9 | 88 days | 59 days |
| Venus | 6,052 | 108.2 | 225 days | 243 days |
| Earth | 6,371 | 149.6 | 365 days | 24 hours |
| Mars | 3,390 | 227.9 | 687 days | 24.6 hours |
| Jupiter | 69,911 | 778.5 | 12 years | 10 hours |
| Saturn | 58,232 | 1,434 | 29 years | 10.7 hours |
| Uranus | 25,362 | 2,871 | 84 years | 17 hours |
| Neptune | 24,622 | 4,495 | 165 years | 16 hours |

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn package manager

### Installation
```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

### Development
```bash
# Start development server with hot reload
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## 🎨 Customization

### Adding Planet Textures
1. Place texture files in `/assets/textures/`
2. Use equirectangular projection format (2048x1024 recommended)
3. Name files matching planet names (e.g., `earth.jpg`, `mars.jpg`)

### Modifying Planet Data
Edit planet properties in `src/SolarSystem.js`:
```javascript
planetData = {
  earth: {
    name: 'Earth',
    radius: 1.0,           // Relative to Earth
    distance: 14.96,       // Scaled for visualization
    orbitalSpeed: 1.0,     // Relative to Earth
    rotationSpeed: 1.0,    // Relative to Earth
    color: 0x2E7FFF,
    hasAtmosphere: true
  }
}
```

### Customizing Appearance
- **Colors**: Modify hex values in planet data
- **Lighting**: Adjust sun intensity and ambient light in `main.js`
- **Camera**: Change default position and movement constraints

## 🔧 Backend Integration

The application includes a complete API client for connecting to backend services:

### Available Endpoints
- `GET /api/planets` - Fetch all planet data
- `GET /api/positions` - Get current planet positions
- `GET /api/planets/{name}` - Get specific planet information
- `PUT /api/planets/{name}` - Update planet data

### Real-time Updates
WebSocket support for live position updates:
```javascript
const apiController = new APIController();
const ws = apiController.connectRealTime((data) => {
  // Handle real-time updates
});
```

## 📱 Mobile Optimization

### Performance Features
- **Adaptive Rendering**: Quality adjusts based on device capabilities
- **Touch Optimization**: Simplified controls for mobile devices
- **Memory Management**: Efficient texture loading and cleanup
- **Progressive Enhancement**: Graceful degradation on older devices

### Responsive Design
- **Viewport Scaling**: Automatic adjustment to screen size
- **Touch Targets**: Appropriately sized interaction areas
- **Gesture Recognition**: Native mobile gesture support

## 🐛 Troubleshooting

### Common Issues
1. **Textures Not Loading**: Check file paths and formats
2. **Performance Issues**: Reduce texture sizes or planet detail
3. **Mobile Controls**: Ensure touch events are properly bound
4. **Browser Compatibility**: Use modern browsers with WebGL support

### Performance Tips
- Lower texture resolutions for better performance
- Reduce star field count on mobile devices
- Disable shadows on lower-end systems
- Use realistic scaling for scientific accuracy

## 🚀 Future Enhancements

### Planned Features
- [ ] Real-time planet positions from backend API
- [ ] 3D terrain and surface details
- [ ] Moons and asteroid belts
- [ ] Spacecraft and satellite tracking
- [ ] Virtual reality (VR) support
- [ ] Educational mode with guided tours

### Technical Improvements
- [ ] Progressive Web App (PWA) capabilities
- [ ] Offline functionality with cached data
- [ ] WebAssembly performance optimizations
- [ ] Advanced lighting and shadow techniques

## 📄 License

This project is licensed under the MIT License - see the root directory for details.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📞 Support

For questions, issues, or suggestions:
- Open an issue in the repository
- Check the troubleshooting section
- Review the API documentation

---

**Built with ❤️ using modern web technologies**