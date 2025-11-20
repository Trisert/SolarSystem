import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { SolarSystem } from './SolarSystem.js';
import { PlanetInfo } from './PlanetInfo.js';
import { UIController } from './UIController.js';
import { APIController } from './APIController.js';
import { SearchManager } from './SearchManager.js';

const App = () => {
  const canvasRef = useRef(null);
  const [isLoading, setIsLoading] = useState(true);
  const [solarSystemApp, setSolarSystemApp] = useState(null);
  const [searchResults, setSearchResults] = useState([]);
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPlanet, setSelectedPlanet] = useState(null);
  const [showPlanetInfo, setShowPlanetInfo] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followTarget, setFollowTarget] = useState(null);
  const [animationSpeed, setAnimationSpeed] = useState(1.0);
  const [showOrbits, setShowOrbits] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [realisticScale, setRealisticScale] = useState(false);
  const [isAnimating, setIsAnimating] = useState(true);

  useEffect(() => {
    // Only initialize the Three.js app once
    if (canvasRef.current && !solarSystemApp) {
      const app = new SolarSystemAppWrapper(canvasRef.current, {
        onLoadingComplete: () => setIsLoading(false),
        onSearchResults: setSearchResults,
        onSearchDropdownChange: setShowSearchDropdown,
        onPlanetSelect: setSelectedPlanet,
        onPlanetInfoChange: setShowPlanetInfo,
        onFollowChange: (following, target) => {
          setIsFollowing(following);
          setFollowTarget(target);
        }
      });

      setSolarSystemApp(app);
    }

    return () => {
      // Cleanup if needed
      if (solarSystemApp) {
        solarSystemApp.dispose();
      }
    };
  }, []);

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchQuery(value);
    if (solarSystemApp) {
      solarSystemApp.handleSearch(value);
    }
  };

  const handleFollowPlanet = () => {
    if (solarSystemApp && selectedPlanet) {
      solarSystemApp.toggleFollowMode(selectedPlanet);
    }
  };

  const handleSpeedChange = (e) => {
    const speed = parseFloat(e.target.value);
    setAnimationSpeed(speed);
    if (solarSystemApp) {
      solarSystemApp.setAnimationSpeed(speed);
    }
  };

  const handleToggleAnimation = () => {
    const newAnimating = !isAnimating;
    setIsAnimating(newAnimating);
    if (solarSystemApp) {
      solarSystemApp.toggleAnimation();
    }
  };

  const handleResetView = () => {
    if (solarSystemApp) {
      solarSystemApp.resetView();
    }
  };

  const handleShowOrbitsChange = (e) => {
    const show = e.target.checked;
    setShowOrbits(show);
    if (solarSystemApp) {
      solarSystemApp.setShowOrbits(show);
    }
  };

  const handleShowLabelsChange = (e) => {
    const show = e.target.checked;
    setShowLabels(show);
    if (solarSystemApp) {
      solarSystemApp.setShowLabels(show);
    }
  };

  const handleRealisticScaleChange = (e) => {
    const realistic = e.target.checked;
    setRealisticScale(realistic);
    if (solarSystemApp) {
      solarSystemApp.setRealisticScale(realistic);
    }
  };

  return (
    <div className="app">
      {/* Canvas Container */}
      <div id="canvas-container">
        <canvas
          ref={canvasRef}
          id="solar-canvas"
          style={{ display: 'block', width: '100%', height: '100%' }}
        />
      </div>

      {/* UI Overlay */}
      <div id="ui-overlay">
        {/* Controls Panel */}
        <div id="controls-panel" className="ui-panel">
          <h3>Controls</h3>

          {/* Follow Status */}
          {isFollowing && followTarget && (
            <div id="follow-status" style={{ display: 'block' }}>
              <div className="follow-indicator active">
                Following: <strong>{followTarget.name}</strong>
                <span className="keyboard-hint">Press F to stop</span>
              </div>
            </div>
          )}

          {/* Follow Button */}
          <div className="control-group">
            <button
              id="follow-button"
              className="btn-primary"
              onClick={handleFollowPlanet}
              disabled={!selectedPlanet}
            >
              Follow Selected Planet <span className="keyboard-hint">F</span>
            </button>
          </div>

          {/* Search Component */}
          <div className="control-group">
            <div className="search-container">
              <input
                type="text"
                id="planet-search"
                placeholder="Search planets... (Press /)"
                autocomplete="off"
                value={searchQuery}
                onChange={handleSearchChange}
                onFocus={() => setShowSearchDropdown(true)}
              />
              {showSearchDropdown && (
                <div className="search-dropdown">
                  {/* Quick Filter Pills */}
                  <div className="search-filters" style={{ display: 'flex' }}>
                    <div className="filter-pill">🌍 Habitable</div>
                    <div className="filter-pill">🔵 Largest</div>
                    <div className="filter-pill">☀️ Closest to Sun</div>
                    <div className="filter-pill">💫 Has Rings</div>
                    <div className="filter-pill">🟤 Dwarf Planets</div>
                  </div>

                  {/* Search Results */}
                  <div className="search-suggestions">
                    {searchResults.map((planet, index) => (
                      <div
                        key={planet.name || index}
                        className="search-result-item"
                        onClick={() => {
                          setSelectedPlanet(planet);
                          setShowSearchDropdown(false);
                          setSearchQuery(planet.name);
                        }}
                      >
                        {planet.name}
                      </div>
                    ))}
                  </div>

                  {/* Search Hints */}
                  <div className="search-hints">
                    Press <kbd>↑</kbd> <kbd>↓</kbd> to navigate • <kbd>Enter</kbd> to select • <kbd>Esc</kbd> to close
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="control-group">
            <label htmlFor="speed-slider">Animation Speed</label>
            <input
              type="range"
              id="speed-slider"
              min="0"
              max="5"
              step="0.1"
              value={animationSpeed}
              onChange={handleSpeedChange}
            />
            <span id="speed-value">{animationSpeed.toFixed(1)}x</span>
          </div>

          <div className="control-group">
            <label>
              <input
                type="checkbox"
                id="show-orbits"
                checked={showOrbits}
                onChange={handleShowOrbitsChange}
              />
              Show Orbits
            </label>
          </div>

          <div className="control-group">
            <label>
              <input
                type="checkbox"
                id="show-labels"
                checked={showLabels}
                onChange={handleShowLabelsChange}
              />
              Show Labels
            </label>
          </div>

          <div className="control-group">
            <label>
              <input
                type="checkbox"
                id="realistic-scale"
                checked={realisticScale}
                onChange={handleRealisticScaleChange}
              />
              Realistic Scale
            </label>
          </div>

          <div className="control-group">
            <button
              id="reset-view"
              className="btn-primary"
              onClick={handleResetView}
            >
              Reset View
            </button>
            <button
              id="toggle-animation"
              className="btn-primary"
              onClick={handleToggleAnimation}
            >
              {isAnimating ? 'Pause' : 'Play'}
            </button>
          </div>

          {/* Follow Mode Instructions */}
          <div className="control-group">
            <div className="follow-instructions">
              <strong>Follow Mode:</strong><br />
              • Hover over planet and press <strong>F</strong><br />
              • Click "Follow" button or <strong>Shift+Click</strong> planet<br />
              • Search planets with "Follow" button<br />
              • Press <strong>F</strong> again to stop following<br />
              • Move camera manually to interrupt follow
            </div>
          </div>
        </div>

        {/* Planet Info Panel */}
        {showPlanetInfo && selectedPlanet && (
          <div id="info-panel" className="ui-panel">
            <div className="planet-info">
              <h3 id="planet-name">{selectedPlanet.name}</h3>
              <p><strong>Radius:</strong> <span id="planet-radius">{selectedPlanet.radius || 'N/A'}</span></p>
              <p><strong>Distance from Sun:</strong> <span id="planet-distance">{selectedPlanet.distance || 'N/A'}</span></p>
              <p><strong>Orbital Period:</strong> <span id="planet-period">{selectedPlanet.period || 'N/A'}</span></p>
              <p><strong>Rotation Period:</strong> <span id="planet-rotation">{selectedPlanet.rotation || 'N/A'}</span></p>
            </div>
          </div>
        )}
      </div>

      {/* Loading Screen */}
      {isLoading && (
        <div id="loading-screen">
          <div className="loader"></div>
          <h2>Loading Solar System...</h2>
          <p>Initializing 3D environment</p>
        </div>
      )}
    </div>
  );
};

// Wrapper class to encapsulate the original Three.js logic and provide React integration
class SolarSystemAppWrapper {
  constructor(canvas, callbacks) {
    this.canvas = canvas;
    this.callbacks = callbacks;
    this.container = canvas.parentElement;

    // Initialize Three.js app
    this.init();
  }

  async init() {
    // Copy the original initialization logic from main.js
    this.loadingScreen = document.getElementById('loading-screen');

    // Scene setup
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      10000
    );

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true
    });

    this.clock = new THREE.Clock();
    this.animationSpeed = 1.0;
    this.isAnimating = true;

    // Camera following system
    this.followingTarget = null;
    this.isFollowing = false;
    this.followDistance = 0;
    this.followAngle = 0;
    this.followHeightAngle = 0;
    this.autoRotateFollow = true;
    this.followSpeed = 0.02;

    // Controllers
    this.solarSystem = null;
    this.planetInfo = new PlanetInfo();
    this.uiController = new UIController(this);
    this.apiController = new APIController();
    this.searchManager = null;

    // Mouse interaction
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();
    this.hoveredPlanet = null;

    await this.setupRenderer();
    this.setupCamera();
    this.setupControls();
    this.setupLighting();
    this.createStarField();

    // Initialize solar system
    this.solarSystem = new SolarSystem(this.scene);
    await this.solarSystem.initialize();

    // Initialize search manager after solar system is ready
    this.searchManager = new SearchManager(this, this.solarSystem);

    this.setupEventListeners();
    this.animate();

    // Hide loading screen
    setTimeout(() => {
      if (this.callbacks.onLoadingComplete) {
        this.callbacks.onLoadingComplete();
      }
    }, 1000);
  }

  setupRenderer() {
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.5;
  }

  setupCamera() {
    this.camera.position.set(50, 30, 50);
    this.camera.lookAt(0, 0, 0);
  }

  setupControls() {
    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.minDistance = 5;
    this.controls.maxDistance = 500;
    this.controls.maxPolarAngle = Math.PI * 0.95;

    // Track user interaction for follow mode interruption
    this.controls.addEventListener('start', () => {
      if (this.isFollowing) {
        this.userInteracting = true;
        this.lastInteractionTime = Date.now();
      }
    });

    this.controls.addEventListener('end', () => {
      this.userInteracting = false;
    });

    // Set up interaction state tracking
    this.userInteracting = false;
    this.lastInteractionTime = 0;
    this.interactionTimeoutDuration = 2000;
  }

  setupLighting() {
    const ambientLight = new THREE.AmbientLight(0x404040, 0.1);
    this.scene.add(ambientLight);

    this.sunLight = new THREE.PointLight(0xffffff, 2.0, 200);
    this.sunLight.position.set(0, 0, 0);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.width = 2048;
    this.sunLight.shadow.mapSize.height = 2048;
    this.scene.add(this.sunLight);
  }

  createStarField() {
    const starGeometry = new THREE.BufferGeometry();
    const starMaterial = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.1,
      transparent: true,
      opacity: 0.8,
      sizeAttenuation: false
    });

    const starVertices = [];
    const starCount = 10000;

    for (let i = 0; i < starCount; i++) {
      const radius = 500 + Math.random() * 1000;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      const x = radius * Math.sin(phi) * Math.cos(theta);
      const y = radius * Math.sin(phi) * Math.sin(theta);
      const z = radius * Math.cos(phi);

      starVertices.push(x, y, z);
    }

    starGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starVertices, 3));
    this.starField = new THREE.Points(starGeometry, starMaterial);
    this.scene.add(this.starField);
  }

  setupEventListeners() {
    window.addEventListener('resize', () => this.onWindowResize());
    this.canvas.addEventListener('mousemove', (event) => this.onMouseMove(event));
    this.canvas.addEventListener('click', (event) => this.onMouseClick(event));

    this.canvas.addEventListener('touchstart', (event) => this.onTouchStart(event));
    this.canvas.addEventListener('touchmove', (event) => this.onTouchMove(event));
    this.canvas.addEventListener('touchend', (event) => this.onTouchEnd(event));
  }

  onWindowResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  onMouseMove(event) {
    this.mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    this.mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
    this.checkPlanetHover();
  }

  onMouseClick(event) {
    this.checkPlanetClick(event);
  }

  onTouchStart(event) {
    if (event.touches.length === 1) {
      const touch = event.touches[0];
      this.mouse.x = (touch.clientX / window.innerWidth) * 2 - 1;
      this.mouse.y = -(touch.clientY / window.innerHeight) * 2 + 1;
    }
  }

  onTouchMove(event) {
    if (event.touches.length === 1) {
      const touch = event.touches[0];
      this.mouse.x = (touch.clientX / window.innerWidth) * 2 - 1;
      this.mouse.y = -(touch.clientY / window.innerHeight) * 2 + 1;
      this.checkPlanetHover();
    }
  }

  onTouchEnd(event) {
    this.checkPlanetClick(event);
  }

  checkPlanetHover() {
    this.raycaster.setFromCamera(this.mouse, this.camera);
    const intersects = this.raycaster.intersectObjects(this.solarSystem.getPlanetMeshes());

    if (intersects.length > 0) {
      const planet = this.solarSystem.getPlanetByMesh(intersects[0].object);
      if (planet && planet !== this.hoveredPlanet) {
        this.hoveredPlanet = planet;
        this.canvas.style.cursor = 'pointer';
        this.planetInfo.showPlanetInfo(planet);

        if (this.callbacks.onPlanetSelect) {
          this.callbacks.onPlanetSelect(planet);
        }
        if (this.callbacks.onPlanetInfoChange) {
          this.callbacks.onPlanetInfoChange(true);
        }
      }
    } else {
      if (this.hoveredPlanet) {
        this.hoveredPlanet = null;
        this.canvas.style.cursor = 'default';
        this.planetInfo.hidePlanetInfo();

        if (this.callbacks.onPlanetInfoChange) {
          this.callbacks.onPlanetInfoChange(false);
        }
      }
    }
  }

  checkPlanetClick(event) {
    this.raycaster.setFromCamera(this.mouse, this.camera);
    const intersects = this.raycaster.intersectObjects(this.solarSystem.getPlanetMeshes());

    if (intersects.length > 0) {
      const planet = this.solarSystem.getPlanetByMesh(intersects[0].object);
      if (planet) {
        if (event.shiftKey) {
          const isFollowing = this.toggleFollowMode(planet);
          if (this.callbacks.onFollowChange) {
            this.callbacks.onFollowChange(isFollowing, planet);
          }
        } else {
          this.focusOnPlanet(planet);
        }
      }
    }
  }

  focusOnPlanet(planet) {
    const distance = planet.userData.radius * 5;
    const targetPosition = planet.position.clone();
    targetPosition.x += distance;
    targetPosition.y += distance * 0.5;

    this.animateCamera(targetPosition, planet.position);
  }

  toggleFollowMode(planet) {
    if (this.isFollowing && this.followingTarget === planet) {
      this.stopFollowing();
      return false;
    } else {
      this.startFollowing(planet);
      return true;
    }
  }

  startFollowing(planet) {
    this.isFollowing = true;
    this.followingTarget = planet;
    this.followDistance = planet.userData.radius * 8;
    this.followAngle = Math.atan2(planet.position.z, planet.position.x);
    this.followHeightAngle = Math.PI / 6;
    this.controls.enabled = false;
  }

  stopFollowing() {
    this.isFollowing = false;
    this.followingTarget = null;
    this.controls.enabled = true;
  }

  updateCameraFollowing() {
    if (!this.isFollowing || !this.followingTarget) {
      return;
    }

    if (!this.followingTarget.position) {
      this.emergencyStopFollowing();
      return;
    }

    const now = Date.now();
    if (this.userInteracting || (now - this.lastInteractionTime < this.interactionTimeoutDuration)) {
      if (this.userInteracting) {
        this.controls.update();
        return;
      }
    }

    const planetPos = this.followingTarget.position;

    if (this.autoRotateFollow) {
      this.followAngle += this.followSpeed * this.animationSpeed;
    }

    const sunToPlanetAngle = Math.atan2(planetPos.z, planetPos.x);
    const optimalViewAngle = sunToPlanetAngle + Math.PI * 0.3;
    this.followAngle += (optimalViewAngle - this.followAngle) * 0.02;

    const cosAngle = Math.cos(this.followAngle);
    const sinAngle = Math.sin(this.followAngle);
    const sinHeight = Math.sin(this.followHeightAngle);

    const cameraX = planetPos.x + cosAngle * this.followDistance;
    const cameraZ = planetPos.z + sinAngle * this.followDistance;
    const cameraY = planetPos.y + sinHeight * this.followDistance;

    if (!this._tempTargetPosition) {
      this._tempTargetPosition = new THREE.Vector3();
    }
    this._tempTargetPosition.set(cameraX, cameraY, cameraZ);

    const distanceToTarget = this.camera.position.distanceTo(this._tempTargetPosition);
    const smoothingFactor = Math.min(0.15, distanceToTarget * 0.01);

    this.camera.position.lerp(this._tempTargetPosition, smoothingFactor);
    this.controls.target.lerp(planetPos, smoothingFactor);
    this.controls.update();

    if (this.callbacks.onFollowChange) {
      this.callbacks.onFollowChange(this.isFollowing, this.followingTarget);
    }
  }

  emergencyStopFollowing() {
    this.isFollowing = false;
    this.followingTarget = null;
    this.controls.enabled = true;
    this.userInteracting = false;

    if (this.callbacks.onFollowChange) {
      this.callbacks.onFollowChange(false, null);
    }
  }

  animateCamera(targetPosition, lookAtPosition) {
    const startPosition = this.camera.position.clone();
    const duration = 2000;
    const startTime = Date.now();

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = this.easeInOutCubic(progress);

      this.camera.position.lerpVectors(startPosition, targetPosition, eased);
      this.controls.target.lerp(lookAtPosition, eased);
      this.controls.update();

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    animate();
  }

  easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  setAnimationSpeed(speed) {
    this.animationSpeed = speed;
  }

  toggleAnimation() {
    this.isAnimating = !this.isAnimating;
    return this.isAnimating;
  }

  resetView() {
    this.animateCamera(
      new THREE.Vector3(50, 30, 50),
      new THREE.Vector3(0, 0, 0)
    );
  }

  setShowOrbits(show) {
    if (this.solarSystem) {
      this.solarSystem.setShowOrbits(show);
    }
  }

  setShowLabels(show) {
    if (this.solarSystem) {
      this.solarSystem.setShowLabels(show);
    }
  }

  setRealisticScale(realistic) {
    if (this.solarSystem) {
      this.solarSystem.setRealisticScale(realistic);
    }
  }

  handleSearch(query) {
    if (this.searchManager) {
      const results = this.searchManager.search(query);
      if (this.callbacks.onSearchResults) {
        this.callbacks.onSearchResults(results);
      }
    }
  }

  animate() {
    requestAnimationFrame(() => this.animate());

    const deltaTime = this.clock.getDelta();

    if (this.isAnimating) {
      this.solarSystem.update(deltaTime * this.animationSpeed);
    }

    this.updateCameraFollowing();

    if (!this.isFollowing) {
      this.controls.update();
    }

    if (this.starField) {
      this.starField.rotation.y += 0.0001 * this.animationSpeed;
    }

    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    if (this.renderer) {
      this.renderer.dispose();
    }
    if (this.controls) {
      this.controls.dispose();
    }
  }
}

export default App;