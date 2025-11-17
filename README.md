# 🌍 3D Solar System Visualization

An interactive 3D web application that brings our solar system to life with scientifically accurate planetary data and beautiful visualizations.

![Solar System Preview](https://img.shields.io/badge/Three.js-000000?style=for-the-badge&logo=three.js&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-B73BFE?style=for-the-badge&logo=vite&logoColor=white)

## 🌟 Features

### 🎮 Interactive 3D Experience
- **Realistic Planetary Models**: Accurate proportions and orbital mechanics based on NASA data
- **Smooth Camera Controls**: Zoom, rotate, and pan through space with intuitive controls
- **Real-time Animation**: Watch planets orbit the Sun with scientifically accurate relative speeds
- **Planet Selection**: Click on any planet to focus and explore detailed information

### 🎨 Visual Excellence
- **10,000+ Star Field**: Immersive space environment with procedurally generated stars
- **Atmospheric Effects**: Earth features realistic atmospheric glow
- **Saturn's Rings**: Detailed ring system with proper transparency
- **Orbital Paths**: Visual guides showing planetary trajectories
- **Dynamic Labels**: Planet names that adapt to camera position

### 📱 Cross-Platform Compatibility
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices
- **Touch Support**: Full gesture recognition for mobile navigation
- **Performance Optimized**: Adaptive quality based on device capabilities
- **Keyboard Shortcuts**: Quick access to common functions

### 🔬 Educational Value
- **Accurate Data**: Real astronomical measurements and ratios
- **Information Panels**: Detailed planet information including radius, distance, and orbital periods
- **Scale Options**: Toggle between artistic and scientific proportions
- **Speed Control**: Adjust animation speed for detailed observation

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ and npm installed
- Modern web browser with WebGL support

### Installation
```bash
# Clone the repository (if applicable)
git clone <repository-url>
cd solar

# Install all dependencies
npm install
npm run install:frontend

# Start development servers (both backend and frontend)
npm run dev
```

### Access the Application
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001
- **API Documentation**: http://localhost:3001/api/health

## 🎮 Controls Guide

### Mouse Controls
- **Left Click + Drag**: Rotate camera around solar system
- **Scroll Wheel**: Zoom in/out
- **Click Planet**: Focus camera on selected planet

### Keyboard Shortcuts
- **Space**: Play/pause animation
- **R**: Reset camera to default view
- **O**: Toggle orbital paths
- **L**: Toggle planet labels

### Touch Controls (Mobile)
- **Drag**: Rotate camera
- **Pinch**: Zoom in/out
- **Tap Planet**: Focus selection

## 🏗️ Architecture

### Frontend (`/frontend`)
- **Three.js**: 3D graphics rendering engine
- **Vite**: Modern build tool and development server
- **JavaScript ES6+**: Modular, maintainable codebase
- **Responsive CSS3**: Mobile-first design approach

### Backend (`/`)
- **Express.js**: RESTful API server
- **NASA Data Integration**: Accurate planetary information
- **Real-time Updates**: WebSocket support for live position tracking
- **CORS Enabled**: Cross-origin resource sharing

## 📊 Planetary Data Included

| Celestial Body | Radius | Distance from Sun | Orbital Period | Notable Features |
|---------------|--------|-------------------|----------------|------------------|
| ☀️ Sun | 696,340 km | Center | - | Star with dynamic glow effect |
| ☿ Mercury | 2,440 km | 57.9M km | 88 days | Closest to Sun |
| ♀ Venus | 6,052 km | 108.2M km | 225 days | Hottest planet |
| 🌍 Earth | 6,371 km | 149.6M km | 365 days | Atmosphere, life |
| ♂ Mars | 3,390 km | 227.9M km | 687 days | Red planet |
| ♃ Jupiter | 69,911 km | 778.5M km | 12 years | Largest planet |
| ♄ Saturn | 58,232 km | 1,434M km | 29 years | Beautiful ring system |
| ♅ Uranus | 25,362 km | 2,871M km | 84 years | Tilted rotation |
| ♆ Neptune | 24,622 km | 4,495M km | 165 years | Windiest planet |

## 🛠️ Development

### Available Scripts
```bash
# Development (both frontend and backend)
npm run dev

# Backend only
npm run dev:backend

# Frontend only
npm run dev:frontend

# Production build
npm run build

# Preview production build
npm run preview

# Start production server
npm start
```

### Project Structure
```
solar/
├── frontend/                 # React/Vite frontend application
│   ├── src/
│   │   ├── main.js          # Main application entry
│   │   ├── SolarSystem.js   # Planet system management
│   │   ├── PlanetInfo.js    # Information display
│   │   ├── UIController.js  # User interface controls
│   │   └── APIController.js # Backend integration
│   ├── assets/textures/     # Planet surface textures
│   └── index.html           # Main HTML file
├── server.js                # Express backend server
├── package.json             # Root dependencies and scripts
└── README.md               # This documentation
```

## 🔧 Configuration

### Customizing Planet Properties
Edit `frontend/src/SolarSystem.js` to modify:
- Planet sizes and colors
- Orbital distances and speeds
- Rotation rates
- Visual effects (atmosphere, rings)

### Adding Textures
1. Place texture files in `frontend/assets/textures/`
2. Use equirectangular projection (2048x1024 recommended)
3. Name files: `mercury.jpg`, `venus.jpg`, `earth.jpg`, etc.

### API Endpoints
The backend provides:
- `GET /api/planets` - All planetary data
- `GET /api/positions` - Current positions
- `GET /api/planets/{name}` - Specific planet info
- WebSocket `/ws` - Real-time updates

## 📱 Mobile Optimization

### Performance Features
- Adaptive quality settings
- Touch-optimized controls
- Efficient memory management
- Progressive enhancement

### Responsive Design
- Automatic viewport scaling
- Appropriate touch targets
- Native gesture support
- Orientation handling

## 🐛 Troubleshooting

### Common Issues
1. **WebGL Not Supported**: Use a modern browser (Chrome, Firefox, Safari, Edge)
2. **Textures Missing**: Check file paths in assets/textures/
3. **Performance Issues**: Try reducing star count or texture sizes
4. **Mobile Controls**: Ensure touch events are properly bound

### Performance Tips
- Lower texture resolutions for better performance
- Reduce star count on mobile devices
- Disable shadows on older systems
- Use realistic scaling mode for scientific accuracy

## 🚀 Future Roadmap

### Planned Enhancements
- [ ] Real-time NASA data integration
- [ ] 3D terrain and surface exploration
- [ ] Moons and asteroid belts
- [ ] Spacecraft tracking
- [ ] Virtual reality (VR) support
- [ ] Educational tour mode
- [ ] Multiplayer exploration
- [ ] Advanced lighting effects

### Technical Improvements
- [ ] Progressive Web App (PWA)
- [ ] WebAssembly optimizations
- [ ] Advanced physics simulation
- [ ] Custom shader effects
- [ ] Audio and sound effects

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🤝 Contributing

We welcome contributions! Please:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a Pull Request

## 📞 Support

- **Issues**: Report bugs or request features via GitHub issues
- **Documentation**: Check `/frontend/README.md` for detailed technical docs
- **API Documentation**: Visit `/api/health` when server is running

---

**Built with ❤️ using modern web technologies and scientific data**

*Explore the cosmos from your browser!*