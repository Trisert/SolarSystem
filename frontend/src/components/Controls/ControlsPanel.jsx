import React, { useRef, useEffect, useCallback } from 'react';
import { useAppContext } from '../AppContext';
import SpeedSlider from './SpeedSlider';
import ToggleControls from './ToggleControls';
import FollowButton from './FollowButton';
import ResetButton from './ResetButton';
import SearchContainer from '../Search/SearchContainer';
import styles from '../../styles/modules/ControlsPanel.module.css';

const ControlsPanel = ({
  solarSystem,
  cameraControls,
  animation,
}) => {
  const containerRef = useRef(null);
  const searchContainerRef = useRef(null);
  const {
    selectedPlanet,
    isFollowing,
    followTarget,
    animationSpeed,
    showOrbits,
    showLabels,
    realisticScale,
    isAnimating,
    setAnimationSpeed,
    setShowOrbits,
    setShowLabels,
    setRealisticScale,
    setAnimating,
    setFollowing,
    setFollowTarget,
    setLastHoveredPlanet,
    showNotification,
  } = useAppContext();

  // Handle speed change
  const handleSpeedChange = useCallback((speed) => {
    setAnimationSpeed(speed);

    // Update animation speed if available
    if (animation?.setAnimationSpeed) {
      animation.setAnimationSpeed(speed);
    }

    // Update camera controls speed if available
    if (cameraControls?.setAnimationSpeed) {
      cameraControls.setAnimationSpeed(speed);
    }
  }, [animation, cameraControls, setAnimationSpeed]);

  // Handle orbit toggle
  const handleOrbitsToggle = useCallback((show) => {
    setShowOrbits(show);
    if (solarSystem?.toggleOrbits) {
      solarSystem.toggleOrbits(show);
    }
  }, [solarSystem, setShowOrbits]);

  // Handle labels toggle
  const handleLabelsToggle = useCallback((show) => {
    setShowLabels(show);
    if (solarSystem?.toggleLabels) {
      solarSystem.toggleLabels(show);
    }
  }, [solarSystem, setShowLabels]);

  // Handle realistic scale toggle
  const handleRealisticScaleToggle = useCallback((show) => {
    setRealisticScale(show);
    if (solarSystem?.toggleRealisticScale) {
      solarSystem.toggleRealisticScale(show);
    }
  }, [solarSystem, setRealisticScale]);

  // Handle animation toggle
  const handleAnimationToggle = useCallback(() => {
    const newAnimating = !isAnimating;
    setAnimating(newAnimating);

    if (animation?.toggleAnimation) {
      animation.toggleAnimation();
    }
  }, [isAnimating, animation, setAnimating]);

  // Handle follow mode toggle
  const handleFollowToggle = useCallback(() => {
    if (isFollowing) {
      // Stop following
      if (cameraControls?.stopFollowing) {
        cameraControls.stopFollowing();
      }
      setFollowing(false);
      setFollowTarget(null);
      showNotification('Follow mode stopped');
    } else {
      // Try to follow selected planet or last hovered planet
      const targetPlanet = selectedPlanet || followTarget;

      if (targetPlanet && cameraControls?.toggleFollowMode) {
        const isFollowing = cameraControls.toggleFollowMode(targetPlanet);
        if (isFollowing) {
          setFollowing(true);
          setFollowTarget(targetPlanet);
          setLastHoveredPlanet(targetPlanet);
          showNotification(`Now following ${targetPlanet.name}`);
        }
      } else {
        showNotification('Please select a planet first', 3000, 'warning');
      }
    }
  }, [
    isFollowing,
    selectedPlanet,
    followTarget,
    cameraControls,
    setFollowing,
    setFollowTarget,
    setLastHoveredPlanet,
    showNotification,
  ]);

  // Handle reset view
  const handleResetView = useCallback(() => {
    if (cameraControls?.resetView) {
      cameraControls.resetView();
      showNotification('View reset to default');
    }
  }, [cameraControls, showNotification]);

  // Handle keyboard shortcuts
  const handleKeyDown = useCallback((e) => {
    // Prevent handling when typing in search input
    if (e.target.tagName === 'INPUT' && e.target.type === 'text') {
      return;
    }

    switch (e.key) {
      case ' ':
        e.preventDefault();
        handleAnimationToggle();
        break;
      case 'r':
        handleResetView();
        break;
      case 'o':
        handleOrbitsToggle(!showOrbits);
        break;
      case 'l':
        handleLabelsToggle(!showLabels);
        break;
      case 'f':
        e.preventDefault();
        handleFollowToggle();
        break;
      case '/':
        // Focus search handled by SearchContainer
        break;
    }
  }, [
    handleAnimationToggle,
    handleResetView,
    handleOrbitsToggle,
    handleLabelsToggle,
    handleFollowToggle,
    showOrbits,
    showLabels,
  ]);

  // Set up keyboard shortcuts
  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);

  // Expose search focus method
  useEffect(() => {
    if (searchContainerRef.current && containerRef.current) {
      containerRef.current.focusSearch = () => {
        searchContainerRef.current.focusSearch?.();
      };
    }
  }, []);

  return (
    <div ref={containerRef} className={styles.controlsPanel} id="controls-panel">
      <h2 className={styles.panelTitle}>Solar System Controls</h2>

      {/* Follow Status */}
      {isFollowing && followTarget && (
        <div className={styles.followStatus}>
          <div className={`${styles.followIndicator} ${styles.active}`}>
            <span className={styles.followText}>
              Following: <strong>{followTarget.name}</strong>
            </span>
            <span className={styles.keyboardHint}>Press F to stop</span>
          </div>
        </div>
      )}

      {/* Search Component */}
      <div className={styles.controlSection}>
        <h3 className={styles.sectionTitle}>Search</h3>
        <SearchContainer
          ref={searchContainerRef}
          solarSystem={solarSystem}
          cameraControls={cameraControls}
        />
      </div>

      {/* Follow Button */}
      <div className={styles.controlSection}>
        <FollowButton
          selectedPlanet={selectedPlanet}
          isFollowing={isFollowing}
          onFollowToggle={handleFollowToggle}
        />
      </div>

      {/* Speed Slider */}
      <div className={styles.controlSection}>
        <SpeedSlider
          speed={animationSpeed}
          onSpeedChange={handleSpeedChange}
        />
      </div>

      {/* Toggle Controls */}
      <div className={styles.controlSection}>
        <ToggleControls
          showOrbits={showOrbits}
          showLabels={showLabels}
          realisticScale={realisticScale}
          isAnimating={isAnimating}
          onOrbitsToggle={handleOrbitsToggle}
          onLabelsToggle={handleLabelsToggle}
          onRealisticScaleToggle={handleRealisticScaleToggle}
          onAnimationToggle={handleAnimationToggle}
        />
      </div>

      {/* Reset Button */}
      <div className={styles.controlSection}>
        <ResetButton onReset={handleResetView} />
      </div>

      {/* Follow Mode Instructions */}
      <div className={styles.controlSection}>
        <div className={styles.instructions}>
          <h4>Follow Mode Instructions:</h4>
          <ul>
            <li>Hover over planet and press <kbd>F</kbd></li>
            <li>Click "Follow" button or <kbd>Shift+Click</kbd> planet</li>
            <li>Search planets with "Follow" button</li>
            <li>Press <kbd>F</kbd> again to stop following</li>
            <li>Move camera manually to interrupt follow</li>
          </ul>
        </div>
      </div>

      {/* Keyboard Shortcuts Reference */}
      <div className={styles.controlSection}>
        <div className={styles.keyboardShortcuts}>
          <h4>Keyboard Shortcuts:</h4>
          <ul>
            <li><kbd>/</kbd> - Focus search</li>
            <li><kbd>Space</kbd> - Toggle animation</li>
            <li><kbd>O</kbd> - Toggle orbits</li>
            <li><kbd>L</kbd> - Toggle labels</li>
            <li><kbd>F</kbd> - Toggle follow mode</li>
            <li><kbd>R</kbd> - Reset view</li>
          </ul>
        </div>
      </div>

      {/* Performance Stats (Development only) */}
      {process.env.NODE_ENV === 'development' && animation && (
        <div className={styles.controlSection}>
          <div className={styles.performanceStats}>
            <h4>Performance:</h4>
            <ul>
              <li>FPS: {animation.fps || 'N/A'}</li>
              <li>Frame Time: {animation.performanceStats?.frameTime?.toFixed(2) || 'N/A'}ms</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};

export default ControlsPanel;