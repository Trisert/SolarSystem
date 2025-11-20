import React, { useEffect, useRef, useCallback } from 'react';
import { AppProvider } from './components/AppContext';
import { useThreeScene } from './hooks/useThreeScene';
import { useSolarSystem } from './hooks/useSolarSystem';
import { useCameraControls } from './hooks/useCameraControls';
import { useAnimation } from './hooks/useAnimation';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { useMouseInteraction } from './hooks/useMouseInteraction';
import ControlsPanel from './components/Controls/ControlsPanel';
import PlanetInfoPanel from './components/PlanetInfo/PlanetInfoPanel';
import LoadingScreen from './components/Loading/LoadingScreen';
import { useAppContext } from './components/AppContext';
import styles from './styles/modules/App.module.css';

// Main app content component that uses the context
const AppContent = () => {
  const canvasRef = useRef(null);

  // Get state and actions from context
  const {
    selectedPlanet,
    hoveredPlanet,
    showPlanetInfo,
    isLoading,
    setLoading,
    animationSpeed,
    showOrbits,
    showLabels,
    realisticScale,
    isAnimating,
    setSelectedPlanet,
    setHoveredPlanet,
    showPlanetInfo: showPlanetInfoAction,
    hidePlanetInfo,
    setFollowing,
    setFollowTarget,
    setLastHoveredPlanet,
    setAnimationSpeed,
    setAnimating,
    showNotification,
  } = useAppContext();

  // Initialize Three.js scene
  const { scene, camera, renderer, clock } = useThreeScene(canvasRef.current);

  // Initialize solar system
  const solarSystem = useSolarSystem(scene, showOrbits, showLabels, realisticScale);

  // Initialize camera controls
  const cameraControls = useCameraControls(camera, renderer, canvasRef.current);

  // Initialize animation loop
  const animation = useAnimation(
    scene,
    camera,
    renderer,
    clock,
    solarSystem?.update,
    cameraControls?.update
  );

  // Callback functions for interactions
  const handlePlanetSelect = useCallback((planet) => {
    setSelectedPlanet(planet);
    setHoveredPlanet(planet);
    if (planet) {
      showPlanetInfoAction();
    }
  }, [setSelectedPlanet, setHoveredPlanet, showPlanetInfoAction]);

  const handlePlanetHover = useCallback((planet) => {
    setHoveredPlanet(planet);
    if (planet) {
      setLastHoveredPlanet(planet);
    }
  }, [setHoveredPlanet, setLastHoveredPlanet]);

  const handleFollowToggle = useCallback((planet) => {
    if (planet && cameraControls) {
      const isFollowing = cameraControls.toggleFollowMode(planet);
      setFollowing(isFollowing);
      setFollowTarget(isFollowing ? planet : null);
      if (isFollowing) {
        showNotification(`Now following ${planet.name}`);
      }
    }
  }, [cameraControls, setFollowing, setFollowTarget, showNotification]);

  const handleFollowChange = useCallback((following, target) => {
    setFollowing(following);
    setFollowTarget(target);
  }, [setFollowing, setFollowTarget]);

  // Initialize mouse interaction
  const mouseInteraction = useMouseInteraction(
    canvasRef.current,
    camera,
    solarSystem,
    handlePlanetSelect,
    handlePlanetHover,
    handleFollowToggle,
    () => showPlanetInfo ? hidePlanetInfo() : null
  );

  // Initialize keyboard shortcuts
  const keyboardShortcuts = useKeyboardShortcuts(
    solarSystem,
    cameraControls,
    selectedPlanet,
    handlePlanetSelect,
    handleFollowChange,
    null, // Focus search will be handled by ControlsPanel
    () => {
      const newAnimating = !isAnimating;
      setAnimating(newAnimating);
      if (animation?.toggleAnimation) {
        animation.toggleAnimation();
      }
    },
    animationSpeed,
    setAnimationSpeed,
    () => {
      if (cameraControls?.resetView) {
        cameraControls.resetView();
        showNotification('View reset to default');
      }
    }
  );

  // Handle speed changes
  const handleSpeedChange = useCallback((speed) => {
    setAnimationSpeed(speed);
    if (animation?.setAnimationSpeed) {
      animation.setAnimationSpeed(speed);
    }
    if (cameraControls?.setAnimationSpeed) {
      cameraControls.setAnimationSpeed(speed);
    }
  }, [animation, cameraControls, setAnimationSpeed]);

  // Handle display toggles
  const handleOrbitsToggle = useCallback((show) => {
    if (solarSystem?.toggleOrbits) {
      solarSystem.toggleOrbits(show);
    }
  }, [solarSystem]);

  const handleLabelsToggle = useCallback((show) => {
    if (solarSystem?.toggleLabels) {
      solarSystem.toggleLabels(show);
    }
  }, [solarSystem]);

  const handleRealisticScaleToggle = useCallback((show) => {
    if (solarSystem?.toggleRealisticScale) {
      solarSystem.toggleRealisticScale(show);
    }
  }, [solarSystem]);

  // Handle animation toggle
  const handleAnimationToggle = useCallback(() => {
    const newAnimating = !isAnimating;
    setAnimating(newAnimating);
    if (animation?.toggleAnimation) {
      animation.toggleAnimation();
    }
  }, [isAnimating, animation, setAnimating]);

  // Complete loading when everything is ready
  useEffect(() => {
    if (scene && camera && renderer && solarSystem && solarSystem.sun) {
      const timer = setTimeout(() => {
        setLoading(false);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [scene, camera, renderer, solarSystem, setLoading]);

  // Sync animation speed
  useEffect(() => {
    if (animation) {
      animation.setAnimationSpeed(animationSpeed);
    }
  }, [animationSpeed, animation]);

  return (
    <div className={styles.app}>
      {/* Canvas Container */}
      <div id="canvas-container" className={styles.canvasContainer}>
        <canvas
          ref={canvasRef}
          id="solar-canvas"
          className={styles.canvas}
        />
      </div>

      {/* UI Overlay */}
      <div id="ui-overlay" className={styles.uiOverlay}>
        {/* Controls Panel */}
        <ControlsPanel
          solarSystem={solarSystem}
          cameraControls={cameraControls}
          animation={animation}
          onSpeedChange={handleSpeedChange}
          onOrbitsToggle={handleOrbitsToggle}
          onLabelsToggle={handleLabelsToggle}
          onRealisticScaleToggle={handleRealisticScaleToggle}
          onAnimationToggle={handleAnimationToggle}
        />

        {/* Planet Info Panel */}
        <PlanetInfoPanel
          solarSystem={solarSystem}
        />
      </div>

      {/* Loading Screen */}
      <LoadingScreen
        isLoading={isLoading}
        loadingSteps={[
          'Initializing 3D environment',
          'Loading celestial bodies',
          'Creating orbital paths',
          'Setting up lighting',
          'Configuring camera controls',
          'Solar system ready!'
        ]}
        estimatedLoadTime={3000}
      />

      {/* Notification System */}
      <NotificationSystem />
    </div>
  );
};

// Notification System Component
const NotificationSystem = () => {
  const { notification, hideNotification } = useAppContext();

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => {
        hideNotification();
      }, notification.duration);

      return () => clearTimeout(timer);
    }
  }, [notification, hideNotification]);

  if (!notification) return null;

  const getNotificationStyle = (type) => {
    switch (type) {
      case 'success':
        return 'rgba(40, 167, 69, 0.9)';
      case 'warning':
        return 'rgba(255, 193, 7, 0.9)';
      case 'error':
        return 'rgba(220, 53, 69, 0.9)';
      default:
        return 'rgba(0, 0, 0, 0.8)';
    }
  };

  return (
    <div
      className={styles.notification}
      style={{
        backgroundColor: getNotificationStyle(notification.type),
      }}
    >
      {notification.message}
    </div>
  );
};

// Main App component with context provider
const App = () => {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
};

export default App;