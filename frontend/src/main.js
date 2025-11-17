import './styles.css';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { SolarSystem } from './SolarSystem.js';
import { PlanetInfo } from './PlanetInfo.js';
import { UIController } from './UIController.js';
import { APIController } from './APIController.js';
import { SearchManager } from './SearchManager.js';

class SolarSystemApp {
  constructor() {
    this.container = document.getElementById('canvas-container');
    this.canvas = document.getElementById('solar-canvas');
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

    this.init();
  }

  async init() {
    this.setupRenderer();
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
      this.loadingScreen.style.opacity = '0';
      setTimeout(() => {
        this.loadingScreen.style.display = 'none';
      }, 500);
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
    this.interactionTimeoutDuration = 2000; // 2 seconds grace period
  }

  setupLighting() {
    // Ambient light for base illumination
    const ambientLight = new THREE.AmbientLight(0x404040, 0.1);
    this.scene.add(ambientLight);

    // Sun light (point light at center)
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
    // Window resize
    window.addEventListener('resize', () => this.onWindowResize());

    // Mouse interaction
    this.canvas.addEventListener('mousemove', (event) => this.onMouseMove(event));
    this.canvas.addEventListener('click', (event) => this.onMouseClick(event));

    // Touch interaction for mobile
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

        // Update UIController with hovered planet for follow functionality
        this.uiController.updateLastHoveredPlanet(planet);
      }
    } else {
      if (this.hoveredPlanet) {
        this.hoveredPlanet = null;
        this.canvas.style.cursor = 'default';
        this.planetInfo.hidePlanetInfo();
      }
    }
  }

  checkPlanetClick(event) {
    this.raycaster.setFromCamera(this.mouse, this.camera);
    const intersects = this.raycaster.intersectObjects(this.solarSystem.getPlanetMeshes());

    if (intersects.length > 0) {
      const planet = this.solarSystem.getPlanetByMesh(intersects[0].object);
      if (planet) {
        // Check if Shift is held down for follow mode
        if (event.shiftKey) {
          const isFollowing = this.toggleFollowMode(planet);
          if (this.uiController) {
            this.uiController.updateFollowButton(isFollowing);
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

  // Camera Following System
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

    // Calculate optimal following distance based on planet size
    this.followDistance = planet.userData.radius * 8;

    // Set initial viewing angles
    this.followAngle = Math.atan2(planet.position.z, planet.position.x);
    this.followHeightAngle = Math.PI / 6; // 30 degrees elevation

    // Disable OrbitControls temporarily
    this.controls.enabled = false;

    this.updateFollowStatusDisplay();
  }

  stopFollowing() {
    if (this.followingTarget && this.uiController) {
      this.uiController.showNotification(`Stopped following ${this.followingTarget.name}`);
    }

    this.isFollowing = false;
    this.followingTarget = null;

    // Re-enable OrbitControls with a smooth transition
    this.controls.enabled = true;

    // Update UI immediately
    this.updateFollowStatusDisplay();
    if (this.uiController) {
      this.uiController.updateFollowButton(false);
    }
  }

  updateCameraFollowing() {
    if (!this.isFollowing || !this.followingTarget) {
      return;
    }

    // Performance optimization: Skip expensive calculations if target is null/invalid
    if (!this.followingTarget.position) {
      this.emergencyStopFollowing();
      return;
    }

    // Check for user interaction to potentially break following
    const now = Date.now();
    if (this.userInteracting || (now - this.lastInteractionTime < this.interactionTimeoutDuration)) {
      // Allow some manual control while following, but with reduced responsiveness
      if (this.userInteracting) {
        // Update controls normally during user interaction, but don't break follow immediately
        this.controls.update();
        return;
      }
    }

    // Cache position for performance
    const planetPos = this.followingTarget.position;

    // Auto-rotate viewing angle for dynamic effect (throttled)
    if (this.autoRotateFollow) {
      this.followAngle += this.followSpeed * this.animationSpeed;
    }

    // Calculate optimal camera position with dynamic viewing angles
    // Dynamic viewing angle that shows the illuminated side of the planet
    const sunToPlanetAngle = Math.atan2(planetPos.z, planetPos.x);
    const optimalViewAngle = sunToPlanetAngle + Math.PI * 0.3; // Side angle to show illumination

    // Smoothly blend the follow angle with the optimal viewing angle
    this.followAngle += (optimalViewAngle - this.followAngle) * 0.02;

    // Pre-calculate trigonometric values for performance
    const cosAngle = Math.cos(this.followAngle);
    const sinAngle = Math.sin(this.followAngle);
    const sinHeight = Math.sin(this.followHeightAngle);

    // Calculate camera position with smooth transitions
    const cameraX = planetPos.x + cosAngle * this.followDistance;
    const cameraZ = planetPos.z + sinAngle * this.followDistance;
    const cameraY = planetPos.y + sinHeight * this.followDistance;

    // Reuse target position vector to avoid garbage collection
    if (!this._tempTargetPosition) {
      this._tempTargetPosition = new THREE.Vector3();
    }
    this._tempTargetPosition.set(cameraX, cameraY, cameraZ);

    // Dynamic smoothing based on distance to target
    const distanceToTarget = this.camera.position.distanceTo(this._tempTargetPosition);
    const smoothingFactor = Math.min(0.15, distanceToTarget * 0.01);

    // Smooth camera movement with adaptive smoothing
    this.camera.position.lerp(this._tempTargetPosition, smoothingFactor);
    this.controls.target.lerp(planetPos, smoothingFactor);

    // Update controls for smooth following behavior
    this.controls.update();

    // Optional: Adjust follow distance based on planet size (less frequent updates)
    if (!this._lastDistanceAdjustment || now - this._lastDistanceAdjustment > 1000) { // Adjust every second
      const planetRadius = this.followingTarget.userData.radius || 1;
      const optimalDistance = planetRadius * 8;
      if (Math.abs(this.followDistance - optimalDistance) > 1) {
        this.followDistance += (optimalDistance - this.followDistance) * 0.05;
      }
      this._lastDistanceAdjustment = now;
    }
  }

  updateFollowStatusDisplay() {
    const followStatusElement = document.getElementById('follow-status');
    if (followStatusElement) {
      if (this.isFollowing && this.followingTarget) {
        followStatusElement.innerHTML = `
          <div class="follow-indicator active">
            Following: <strong>${this.followingTarget.name}</strong>
            <span class="keyboard-hint">Press F to stop</span>
          </div>
        `;
        followStatusElement.style.display = 'block';
      } else {
        followStatusElement.style.display = 'none';
      }
    }
  }

  setFollowDistance(distance) {
    this.followDistance = distance;
  }

  setFollowAngle(angle) {
    this.followAngle = angle;
  }

  setFollowHeightAngle(angle) {
    this.followHeightAngle = angle;
  }

  toggleAutoRotate() {
    this.autoRotateFollow = !this.autoRotateFollow;
    if (this.uiController) {
      const message = this.autoRotateFollow ? 'Auto-rotate enabled' : 'Auto-rotate disabled';
      this.uiController.showNotification(message);
    }
  }

  // Enhanced follow controls
  adjustFollowDistance(delta) {
    if (this.isFollowing && this.followingTarget) {
      this.followDistance = Math.max(
        this.followingTarget.userData.radius * 3,
        Math.min(
          this.followingTarget.userData.radius * 15,
          this.followDistance + delta
        )
      );

      if (this.uiController) {
        this.uiController.showNotification(`Follow distance: ${Math.round(this.followDistance)}`);
      }
    }
  }

  adjustFollowAngle(delta) {
    if (this.isFollowing) {
      this.followAngle += delta;
    }
  }

  adjustFollowHeight(delta) {
    if (this.isFollowing) {
      this.followHeightAngle = Math.max(
        -Math.PI / 3,
        Math.min(Math.PI / 2, this.followHeightAngle + delta)
      );
    }
  }

  // Get current follow state for external use
  getFollowState() {
    return {
      isFollowing: this.isFollowing,
      target: this.followingTarget,
      distance: this.followDistance,
      angle: this.followAngle,
      heightAngle: this.followHeightAngle,
      autoRotate: this.autoRotateFollow
    };
  }

  // Emergency stop for following (useful for error handling)
  emergencyStopFollowing() {
    this.isFollowing = false;
    this.followingTarget = null;
    this.controls.enabled = true;
    this.userInteracting = false;
    this.updateFollowStatusDisplay();

    if (this.uiController) {
      this.uiController.updateFollowButton(false);
      this.uiController.showNotification('Follow mode stopped', 2000, 'warning');
    }
  }

  animateCamera(targetPosition, lookAtPosition) {
    const startPosition = this.camera.position.clone();
    const duration = 2000; // 2 seconds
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

  animate() {
    requestAnimationFrame(() => this.animate());

    const deltaTime = this.clock.getDelta();

    if (this.isAnimating) {
      this.solarSystem.update(deltaTime * this.animationSpeed);
    }

    // Update camera following system
    this.updateCameraFollowing();

    // Update controls only if not following
    if (!this.isFollowing) {
      this.controls.update();
    }

    // Rotate star field slowly
    if (this.starField) {
      this.starField.rotation.y += 0.0001 * this.animationSpeed;
    }

    this.renderer.render(this.scene, this.camera);
  }
}

// Initialize the application when the page loads
window.addEventListener('DOMContentLoaded', () => {
  new SolarSystemApp();
});