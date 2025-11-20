import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useThreeScene } from './hooks/useThreeScene';
import { useSolarSystem } from './hooks/useSolarSystem';
import { useCameraControls } from './hooks/useCameraControls';
import { useAnimation } from './hooks/useAnimation';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { useMouseInteraction } from './hooks/useMouseInteraction';
import { useAdvancedCamera } from './hooks/useAdvancedCamera';
import { useTouchGestures } from './hooks/useTouchGestures';
import { useNotificationSystem } from './hooks/useNotificationSystem';
import { useAdvancedInteractions } from './hooks/useAdvancedInteractions';
import { SearchManager } from './SearchManager.js';
import HelpModal from './components/UI/HelpModal';
import Notifications from './components/UI/Notifications';
import PerformanceMonitor from './components/UI/PerformanceMonitor';

const App = () => {
  const canvasRef = useRef(null);
  const searchInputRef = useRef(null);

  // Loading and state management
  const [isLoading, setIsLoading] = useState(true);
  const [searchResults, setSearchResults] = useState([]);
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPlanet, setSelectedPlanet] = useState(null);
  const [showPlanetInfo, setShowPlanetInfo] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followTarget, setFollowTarget] = useState(null);

  // UI Controls state
  const [animationSpeed, setAnimationSpeed] = useState(1.0);
  const [showOrbits, setShowOrbits] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [realisticScale, setRealisticScale] = useState(false);
  const [isAnimating, setIsAnimating] = useState(true);

  // Advanced features state
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [showPerformanceMonitor, setShowPerformanceMonitor] = useState(false);
  const [cinematicMode, setCinematicMode] = useState(false);
  const [selectionMode, setSelectionMode] = useState('single');
  const [interactionMode, setInteractionMode] = useState('normal');
  const [performanceStats, setPerformanceStats] = useState(null);

  // Managers and refs
  const searchManagerRef = useRef(null);

  // Initialize Three.js scene
  const { scene, camera, renderer, clock } = useThreeScene(canvasRef.current);

  // Initialize solar system
  const solarSystem = useSolarSystem(scene, showOrbits, showLabels, realisticScale);

  // Initialize camera controls (enhanced with advanced features)
  const cameraControls = useAdvancedCamera(camera, renderer, canvasRef.current);

  // Initialize animation loop
  const animation = useAnimation(
    scene,
    camera,
    renderer,
    clock,
    solarSystem.update,
    cameraControls.update
  );

  // Initialize notification system
  const notificationSystem = useNotificationSystem();

  // Initialize advanced interactions
  const advancedInteractions = useAdvancedInteractions(
    scene,
    camera,
    canvasRef.current,
    solarSystem,
    handleAdvancedPlanetSelect,
    handlePlanetInfoChange,
    handleMultiSelect,
    notificationSystem
  );

  // Initialize touch gestures
  const touchGestures = useTouchGestures(
    canvasRef.current,
    camera,
    cameraControls,
    solarSystem,
    handleAdvancedPlanetSelect,
    handlePlanetInfoChange,
    handleFollowToggle
  );

  // Initialize mouse interaction
  const mouseInteraction = useMouseInteraction(
    canvasRef.current,
    camera,
    solarSystem,
    handlePlanetSelect,
    (show) => setShowPlanetInfo(show),
    handleFollowToggle
  );

  // Initialize keyboard shortcuts (enhanced)
  const keyboardShortcuts = useKeyboardShortcuts(
    solarSystem,
    cameraControls,
    selectedPlanet,
    handlePlanetSelect,
    handleFollowChange,
    focusSearchInput,
    toggleAnimation,
    animationSpeed,
    setAnimationSpeed,
    resetView,
    handleShowHelp,
    handleTogglePerformance,
    handleTakeScreenshot,
    handleToggleCinematicMode,
    handleSaveCameraPosition,
    handleLoadCameraPosition
  );

  // Handle window resize
  const handleWindowResize = useCallback(() => {
    // Handled by useThreeScene hook
  }, []);

  // Callback functions
  const handlePlanetSelect = useCallback((planet) => {
    setSelectedPlanet(planet);
    if (planet) {
      setShowPlanetInfo(true);
    }
  }, []);

  const handleFollowChange = useCallback((following, target) => {
    setIsFollowing(following);
    setFollowTarget(target);
  }, []);

  const handleFollowToggle = useCallback((planet) => {
    if (planet && cameraControls) {
      const isFollowing = cameraControls.toggleFollowMode(planet);
      handleFollowChange(isFollowing, isFollowing ? planet : null);
    }
  }, [cameraControls, handleFollowChange]);

  const handleFollowPlanet = useCallback(() => {
    if (selectedPlanet && cameraControls) {
      const isFollowing = cameraControls.toggleFollowMode(selectedPlanet);
      handleFollowChange(isFollowing, isFollowing ? selectedPlanet : null);
    }
  }, [selectedPlanet, cameraControls, handleFollowChange]);

  const handleSpeedChange = useCallback((speed) => {
    setAnimationSpeed(speed);
    if (animation && animation.setAnimationSpeed) {
      animation.setAnimationSpeed(speed);
    }
    if (cameraControls && cameraControls.setAnimationSpeed) {
      cameraControls.setAnimationSpeed(speed);
    }
  }, [animation, cameraControls]);

  const toggleAnimation = useCallback(() => {
    const newAnimating = !isAnimating;
    setIsAnimating(newAnimating);
    if (animation && animation.toggleAnimation) {
      animation.toggleAnimation();
    }
  }, [isAnimating, animation]);

  const resetView = useCallback(() => {
    if (cameraControls && cameraControls.resetView) {
      cameraControls.resetView();
    }
  }, [cameraControls]);

  const focusSearchInput = useCallback(() => {
    if (searchInputRef.current) {
      searchInputRef.current.focus();
      setShowSearchDropdown(true);
    }
  }, []);

  // Advanced callback functions
  const handleAdvancedPlanetSelect = useCallback((planet) => {
    if (planet) {
      setSelectedPlanet(planet);
      setShowPlanetInfo(true);

      // Track progress in notification system
      if (notificationSystem) {
        notificationSystem.trackProgress('planet_viewed', { planet });
      }
    } else {
      setSelectedPlanet(null);
      setShowPlanetInfo(false);
    }
  }, [notificationSystem]);

  const handlePlanetInfoChange = useCallback((show) => {
    setShowPlanetInfo(show);
  }, []);

  const handleMultiSelect = useCallback((planets) => {
    // Handle multi-selection logic
    if (notificationSystem) {
      notificationSystem.info(`Selected ${planets.length} planets`, {
        duration: 2000,
        icon: '🪐'
      });
    }
  }, [notificationSystem]);

  const handleShowHelp = useCallback(() => {
    setShowHelpModal(true);
  }, []);

  const handleTogglePerformance = useCallback(() => {
    setShowPerformanceMonitor(prev => !prev);
  }, []);

  const handleTakeScreenshot = useCallback(() => {
    if (canvasRef.current && renderer) {
      const dataURL = renderer.domElement.toDataURL('image/png');

      // Create download link
      const link = document.createElement('a');
      link.download = `solar-system-${Date.now()}.png`;
      link.href = dataURL;
      link.click();

      if (notificationSystem) {
        notificationSystem.success('Screenshot saved!', {
          duration: 3000,
          icon: '📸'
        });
      }
    }
  }, [renderer, notificationSystem]);

  const handleToggleCinematicMode = useCallback(() => {
    const newCinematicMode = !cinematicMode;
    setCinematicMode(newCinematicMode);

    if (cameraControls && cameraControls.setCinematicMode) {
      cameraControls.setCinematicMode(newCinematicMode);
    }

    if (notificationSystem) {
      notificationSystem.info(
        `Cinematic mode ${newCinematicMode ? 'enabled' : 'disabled'}`,
        { duration: 2000, icon: '🎬' }
      );
    }
  }, [cinematicMode, cameraControls, notificationSystem]);

  const handleSaveCameraPosition = useCallback((slot) => {
    if (cameraControls && cameraControls.saveCameraState) {
      const success = cameraControls.saveCameraState(slot);
      if (success && notificationSystem) {
        notificationSystem.cameraAction('Camera position saved', `Slot ${slot}`);
      }
    }
  }, [cameraControls, notificationSystem]);

  const handleLoadCameraPosition = useCallback((slot) => {
    if (cameraControls && cameraControls.loadCameraState) {
      const success = cameraControls.loadCameraState(slot);
      if (success && notificationSystem) {
        notificationSystem.cameraAction('Camera position loaded', `Slot ${slot}`);
      }
    }
  }, [cameraControls, notificationSystem]);

  // Search functionality
  const handleSearchChange = useCallback((e) => {
    const value = e.target.value;
    setSearchQuery(value);

    if (searchManagerRef.current) {
      const results = searchManagerRef.current.search(value);
      setSearchResults(results);
    }
    setShowSearchDropdown(true);
  }, []);

  const handleSearchSelect = useCallback((planet) => {
    setSelectedPlanet(planet);
    setShowSearchDropdown(false);
    setSearchQuery(planet ? planet.name : '');
    if (planet && cameraControls) {
      cameraControls.focusOnPlanet(planet);
    }
  }, [cameraControls]);

  // Initialize search manager
  useEffect(() => {
    if (solarSystem && !searchManagerRef.current) {
      searchManagerRef.current = new SearchManager(
        { handleSearch: (results) => setSearchResults(results) },
        solarSystem
      );
    }
  }, [solarSystem]);

  // Complete loading when everything is ready
  useEffect(() => {
    if (scene && camera && renderer && solarSystem && solarSystem.sun) {
      const timer = setTimeout(() => {
        setIsLoading(false);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [scene, camera, renderer, solarSystem]);

  // Sync animation state
  useEffect(() => {
    if (animation) {
      animation.setAnimationSpeed(animationSpeed);
    }
  }, [animationSpeed, animation]);

  // Update performance stats
  useEffect(() => {
    if (animation && showPerformanceMonitor) {
      const updateStats = () => {
        setPerformanceStats({
          fps: animation.fps,
          frameTime: animation.frameTime || 16,
          memory: performance.memory ? {
            used: performance.memory.usedJSHeapSize,
            total: performance.memory.totalJSHeapSize,
            limit: performance.memory.jsHeapSizeLimit
          } : null,
          renderStats: renderer && renderer.info ? {
            drawCalls: renderer.info.render.calls,
            triangles: renderer.info.render.triangles
          } : null
        });
      };

      const interval = setInterval(updateStats, 1000);
      return () => clearInterval(interval);
    }
  }, [animation, renderer, showPerformanceMonitor]);

  // Handle cinematic mode
  useEffect(() => {
    if (cameraControls && cameraControls.setCinematicMode) {
      cameraControls.setCinematicMode(cinematicMode);
    }
  }, [cinematicMode, cameraControls]);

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

      {/* Advanced UI Components */}
      <Notifications
        notifications={notificationSystem?.notifications || []}
        toasts={notificationSystem?.toasts || []}
        statusIndicators={notificationSystem?.statusIndicators || {}}
        onRemoveToast={notificationSystem?.removeToast}
        onClearAllToasts={notificationSystem?.clearAllToasts}
      />

      <PerformanceMonitor
        isVisible={showPerformanceMonitor}
        onToggle={handleTogglePerformance}
        animationStats={performanceStats}
        cameraStats={cameraControls?.getFollowingState?.()}
        memoryStats={performanceStats?.memory}
        renderStats={performanceStats?.renderStats}
      />

      <HelpModal
        isOpen={showHelpModal}
        onClose={() => setShowHelpModal(false)}
        keyboardShortcuts={keyboardShortcuts?.getKeyboardShortcuts?.()}
      />

      {/* UI Overlay */}
      <div id="ui-overlay">
        {/* Advanced Features Bar */}
        <div className="advanced-features-bar">
          <button
            className={`feature-btn ${cinematicMode ? 'active' : ''}`}
            onClick={handleToggleCinematicMode}
            title="Toggle Cinematic Mode"
          >
            🎬
          </button>
          <button
            className={`feature-btn ${showPerformanceMonitor ? 'active' : ''}`}
            onClick={handleTogglePerformance}
            title="Toggle Performance Monitor"
          >
            📊
          </button>
          <button
            className="feature-btn"
            onClick={() => setSelectionMode(prev => prev === 'single' ? 'multiple' : 'single')}
            title={`Selection Mode: ${selectionMode}`}
          >
            {selectionMode === 'single' ? '🔍' : '☑️'}
          </button>
          <button
            className="feature-btn"
            onClick={() => setShowHelpModal(true)}
            title="Show Help (H)"
          >
            ❓
          </button>
          <button
            className="feature-btn"
            onClick={handleTakeScreenshot}
            title="Take Screenshot (Ctrl+S)"
          >
            📸
          </button>
        </div>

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
                ref={searchInputRef}
                type="text"
                id="planet-search"
                placeholder="Search planets... (Press /)"
                autoComplete="off"
                value={searchQuery}
                onChange={handleSearchChange}
                onFocus={() => setShowSearchDropdown(true)}
                onBlur={() => {
                  // Delay hiding dropdown to allow click events on search results
                  setTimeout(() => setShowSearchDropdown(false), 200);
                }}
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
                        onMouseDown={() => handleSearchSelect(planet)}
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
              onChange={(e) => handleSpeedChange(parseFloat(e.target.value))}
            />
            <span id="speed-value">{animationSpeed.toFixed(1)}x</span>
          </div>

          <div className="control-group">
            <label>
              <input
                type="checkbox"
                id="show-orbits"
                checked={showOrbits}
                onChange={(e) => setShowOrbits(e.target.checked)}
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
                onChange={(e) => setShowLabels(e.target.checked)}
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
                onChange={(e) => setRealisticScale(e.target.checked)}
              />
              Realistic Scale
            </label>
          </div>

          <div className="control-group">
            <button
              id="reset-view"
              className="btn-primary"
              onClick={resetView}
            >
              Reset View
            </button>
            <button
              id="toggle-animation"
              className="btn-primary"
              onClick={toggleAnimation}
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

          {/* Performance Stats (Debug) */}
          {process.env.NODE_ENV === 'development' && animation && (
            <div className="control-group">
              <div className="performance-stats">
                <strong>Performance:</strong><br />
                FPS: {animation.fps}<br />
                Frame Time: {animation.performanceStats?.frameTime?.toFixed(2)}ms
              </div>
            </div>
          )}
        </div>

        {/* Planet Info Panel */}
        {showPlanetInfo && selectedPlanet && (
          <div id="info-panel" className="ui-panel">
            <div className="planet-info">
              <h3 id="planet-name">{selectedPlanet.name}</h3>
              <p><strong>Radius:</strong> <span id="planet-radius">{selectedPlanet.radius || 'N/A'}</span></p>
              <p><strong>Distance from Sun:</strong> <span id="planet-distance">{selectedPlanet.distance || 'N/A'}</span></p>
              <p><strong>Orbital Period:</strong> <span id="planet-period">{selectedPlanet.data?.orbitalSpeed || 'N/A'}</span></p>
              <p><strong>Rotation Period:</strong> <span id="planet-rotation">{selectedPlanet.data?.rotationSpeed || 'N/A'}</span></p>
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

export default App;