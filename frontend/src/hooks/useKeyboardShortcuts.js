import { useRef, useCallback, useEffect } from 'react';

export const useKeyboardShortcuts = (
  solarSystem,
  cameraControls,
  selectedPlanet,
  onPlanetSelect,
  onFollowChange,
  onSearchFocus,
  onToggleAnimation,
  animationSpeed,
  onAnimationSpeedChange,
  onResetView,
  onShowHelp,
  onTogglePerformance,
  onTakeScreenshot,
  onToggleCinematicMode,
  onSaveCameraPosition,
  onLoadCameraPosition
) => {
  const pressedKeysRef = useRef(new Set());
  const keySequenceRef = useRef([]);
  const keySequenceTimeoutRef = useRef(null);
  const callbacksRef = useRef({
    onPlanetSelect,
    onFollowChange,
    onSearchFocus,
    onToggleAnimation,
    onAnimationSpeedChange,
    onResetView,
    onShowHelp,
    onTogglePerformance,
    onTakeScreenshot,
    onToggleCinematicMode,
    onSaveCameraPosition,
    onLoadCameraPosition
  });

  // Update callbacks when they change
  useEffect(() => {
    callbacksRef.current = {
      onPlanetSelect,
      onFollowChange,
      onSearchFocus,
      onToggleAnimation,
      onAnimationSpeedChange,
      onResetView,
      onShowHelp,
      onTogglePerformance,
      onTakeScreenshot,
      onToggleCinematicMode,
      onSaveCameraPosition,
      onLoadCameraPosition
    };
  }, [onPlanetSelect, onFollowChange, onSearchFocus, onToggleAnimation, onAnimationSpeedChange, onResetView, onShowHelp, onTogglePerformance, onTakeScreenshot, onToggleCinematicMode, onSaveCameraPosition, onLoadCameraPosition]);

  // Handle key sequences (like "konami code")
  const handleKeySequence = useCallback((key) => {
    keySequenceRef.current.push(key);

    // Clear sequence after 2 seconds of inactivity
    if (keySequenceTimeoutRef.current) {
      clearTimeout(keySequenceTimeoutRef.current);
    }

    keySequenceTimeoutRef.current = setTimeout(() => {
      keySequenceRef.current = [];
    }, 2000);

    // Check for special sequences
    const sequence = keySequenceRef.current.join('-');

    // Konami code for easter egg
    if (sequence.includes('ArrowUp-ArrowUp-ArrowDown-ArrowDown-ArrowLeft-ArrowRight-ArrowLeft-ArrowRight-b-a')) {
      if (callbacksRef.current.onTakeScreenshot) {
        callbacksRef.current.onTakeScreenshot();
      }
      keySequenceRef.current = [];
    }
  }, []);

  const handleKeyDown = useCallback((event) => {
    // Prevent key repeat
    if (pressedKeysRef.current.has(event.code)) {
      return;
    }
    pressedKeysRef.current.add(event.code);

    // Track key sequence
    handleKeySequence(event.code);

    // Handle different key combinations
    switch (event.code) {
      case 'KeyF':
        // Follow/Unfollow selected planet
        if (selectedPlanet && cameraControls) {
          const isFollowing = cameraControls.toggleFollowMode(selectedPlanet);
          if (callbacksRef.current.onFollowChange) {
            callbacksRef.current.onFollowChange(isFollowing, isFollowing ? selectedPlanet : null);
          }
        }
        break;

      case 'Space':
        // Toggle animation
        event.preventDefault();
        if (callbacksRef.current.onToggleAnimation) {
          callbacksRef.current.onToggleAnimation();
        }
        break;

      case 'KeyR':
        // Reset view
        if (cameraControls && callbacksRef.current.onResetView) {
          callbacksRef.current.onResetView();
        }
        break;

      case 'Slash':
        // Focus search (requires shift for / on most keyboards)
        if (event.shiftKey && callbacksRef.current.onSearchFocus) {
          event.preventDefault();
          callbacksRef.current.onSearchFocus();
        }
        break;

      case 'Equal':
      case 'NumpadAdd':
        // Increase animation speed
        if (callbacksRef.current.onAnimationSpeedChange) {
          const newSpeed = Math.min(5, animationSpeed + 0.5);
          callbacksRef.current.onAnimationSpeedChange(newSpeed);
        }
        break;

      case 'Minus':
      case 'NumpadSubtract':
        // Decrease animation speed
        if (callbacksRef.current.onAnimationSpeedChange) {
          const newSpeed = Math.max(0, animationSpeed - 0.5);
          callbacksRef.current.onAnimationSpeedChange(newSpeed);
        }
        break;

      case 'Digit1':
        // Focus on Mercury
        if (solarSystem) {
          const planet = solarSystem.getPlanetByKey('mercury');
          if (planet && callbacksRef.current.onPlanetSelect) {
            callbacksRef.current.onPlanetSelect(planet);
            if (cameraControls) {
              cameraControls.focusOnPlanet(planet);
            }
          }
        }
        break;

      case 'Digit2':
        // Focus on Venus
        if (solarSystem) {
          const planet = solarSystem.getPlanetByKey('venus');
          if (planet && callbacksRef.current.onPlanetSelect) {
            callbacksRef.current.onPlanetSelect(planet);
            if (cameraControls) {
              cameraControls.focusOnPlanet(planet);
            }
          }
        }
        break;

      case 'Digit3':
        // Focus on Earth
        if (solarSystem) {
          const planet = solarSystem.getPlanetByKey('earth');
          if (planet && callbacksRef.current.onPlanetSelect) {
            callbacksRef.current.onPlanetSelect(planet);
            if (cameraControls) {
              cameraControls.focusOnPlanet(planet);
            }
          }
        }
        break;

      case 'Digit4':
        // Focus on Mars
        if (solarSystem) {
          const planet = solarSystem.getPlanetByKey('mars');
          if (planet && callbacksRef.current.onPlanetSelect) {
            callbacksRef.current.onPlanetSelect(planet);
            if (cameraControls) {
              cameraControls.focusOnPlanet(planet);
            }
          }
        }
        break;

      case 'Digit5':
        // Focus on Jupiter
        if (solarSystem) {
          const planet = solarSystem.getPlanetByKey('jupiter');
          if (planet && callbacksRef.current.onPlanetSelect) {
            callbacksRef.current.onPlanetSelect(planet);
            if (cameraControls) {
              cameraControls.focusOnPlanet(planet);
            }
          }
        }
        break;

      case 'Digit6':
        // Focus on Saturn
        if (solarSystem) {
          const planet = solarSystem.getPlanetByKey('saturn');
          if (planet && callbacksRef.current.onPlanetSelect) {
            callbacksRef.current.onPlanetSelect(planet);
            if (cameraControls) {
              cameraControls.focusOnPlanet(planet);
            }
          }
        }
        break;

      case 'Digit7':
        // Focus on Uranus
        if (solarSystem) {
          const planet = solarSystem.getPlanetByKey('uranus');
          if (planet && callbacksRef.current.onPlanetSelect) {
            callbacksRef.current.onPlanetSelect(planet);
            if (cameraControls) {
              cameraControls.focusOnPlanet(planet);
            }
          }
        }
        break;

      case 'Digit8':
        // Focus on Neptune
        if (solarSystem) {
          const planet = solarSystem.getPlanetByKey('neptune');
          if (planet && callbacksRef.current.onPlanetSelect) {
            callbacksRef.current.onPlanetSelect(planet);
            if (cameraControls) {
              cameraControls.focusOnPlanet(planet);
            }
          }
        }
        break;

      case 'Digit9':
        // Focus on Sun
        if (solarSystem && solarSystem.sun && callbacksRef.current.onPlanetSelect) {
          callbacksRef.current.onPlanetSelect(solarSystem.sun);
          if (cameraControls) {
            cameraControls.focusOnPlanet(solarSystem.sun);
          }
        }
        break;

      case 'KeyH':
        // Show help modal
        if (callbacksRef.current.onShowHelp) {
          callbacksRef.current.onShowHelp();
        }
        break;

      case 'Escape':
        // Stop following and deselect planet
        if (cameraControls && cameraControls.isFollowing) {
          cameraControls.stopFollowing();
          if (callbacksRef.current.onFollowChange) {
            callbacksRef.current.onFollowChange(false, null);
          }
        }
        if (callbacksRef.current.onPlanetSelect) {
          callbacksRef.current.onPlanetSelect(null);
        }
        break;

      // Enhanced FOV controls
      case 'BracketLeft':
        // Decrease FOV (zoom in effect)
        if (cameraControls && cameraControls.setFOV) {
          const currentFOV = cameraControls.controls?.object?.fov || 75;
          cameraControls.setFOV(Math.max(10, currentFOV - 5));
        }
        break;

      case 'BracketRight':
        // Increase FOV (zoom out effect)
        if (cameraControls && cameraControls.setFOV) {
          const currentFOV = cameraControls.controls?.object?.fov || 75;
          cameraControls.setFOV(Math.min(120, currentFOV + 5));
        }
        break;

      // Performance and advanced features
      case 'KeyP':
        if (event.ctrlKey || event.metaKey) {
          // Ctrl/Cmd + P: Toggle performance monitor
          if (callbacksRef.current.onTogglePerformance) {
            event.preventDefault();
            callbacksRef.current.onTogglePerformance();
          }
        } else {
          // P: Toggle pause (alternative to space)
          if (callbacksRef.current.onToggleAnimation) {
            callbacksRef.current.onToggleAnimation();
          }
        }
        break;

      case 'KeyS':
        if (event.ctrlKey || event.metaKey) {
          // Ctrl/Cmd + S: Take screenshot
          if (callbacksRef.current.onTakeScreenshot) {
            event.preventDefault();
            callbacksRef.current.onTakeScreenshot();
          }
        }
        break;

      case 'KeyC':
        if (event.ctrlKey || event.metaKey) {
          // Ctrl/Cmd + C: Toggle cinematic mode
          if (callbacksRef.current.onToggleCinematicMode) {
            event.preventDefault();
            callbacksRef.current.onToggleCinematicMode();
          }
        }
        break;

      // Camera position management
      case 'F1':
        // Save camera position
        if (cameraControls && cameraControls.saveCameraState) {
          cameraControls.saveCameraState('slot1');
          if (callbacksRef.current.onSaveCameraPosition) {
            callbacksRef.current.onSaveCameraPosition('slot1');
          }
        }
        break;

      case 'F2':
        // Save camera position
        if (cameraControls && cameraControls.saveCameraState) {
          cameraControls.saveCameraState('slot2');
          if (callbacksRef.current.onSaveCameraPosition) {
            callbacksRef.current.onSaveCameraPosition('slot2');
          }
        }
        break;

      case 'F3':
        // Save camera position
        if (cameraControls && cameraControls.saveCameraState) {
          cameraControls.saveCameraState('slot3');
          if (callbacksRef.current.onSaveCameraPosition) {
            callbacksRef.current.onSaveCameraPosition('slot3');
          }
        }
        break;

      case 'KeyM':
        // Load camera position 1
        if (event.altKey && cameraControls && cameraControls.loadCameraState) {
          cameraControls.loadCameraState('slot1');
          if (callbacksRef.current.onLoadCameraPosition) {
            callbacksRef.current.onLoadCameraPosition('slot1');
          }
        }
        break;

      case 'Comma':
        // Load camera position 2
        if (event.altKey && cameraControls && cameraControls.loadCameraState) {
          cameraControls.loadCameraState('slot2');
          if (callbacksRef.current.onLoadCameraPosition) {
            callbacksRef.current.onLoadCameraPosition('slot2');
          }
        }
        break;

      case 'Period':
        // Load camera position 3
        if (event.altKey && cameraControls && cameraControls.loadCameraState) {
          cameraControls.loadCameraState('slot3');
          if (callbacksRef.current.onLoadCameraPosition) {
            callbacksRef.current.onLoadCameraPosition('slot3');
          }
        }
        break;

      // Advanced planet focusing with modifiers
      case 'Digit0':
        // Focus on Pluto (if available) or show all planets overview
        if (event.shiftKey) {
          // Shift + 0: Overview of all planets
          if (cameraControls && cameraControls.resetView) {
            cameraControls.resetView({
              position: new (typeof THREE !== 'undefined' ? THREE.Vector3 : Object)(100, 50, 100),
              duration: 3000
            });
          }
        } else {
          // 0: Try to focus on Pluto or show overview
          if (solarSystem) {
            const pluto = solarSystem.getPlanetByKey('pluto');
            if (pluto && callbacksRef.current.onPlanetSelect) {
              callbacksRef.current.onPlanetSelect(pluto);
              if (cameraControls && cameraControls.focusOnPlanet) {
                cameraControls.focusOnPlanet(pluto, { cinematic: true });
              }
            }
          }
        }
        break;

      // Quick settings toggles
      case 'KeyO':
        if (event.shiftKey) {
          // Shift + O: Toggle orbits visibility
          // This would need to be passed as a callback
        }
        break;

      case 'KeyL':
        if (event.shiftKey) {
          // Shift + L: Toggle labels visibility
          // This would need to be passed as a callback
        }
        break;

      case 'KeyT':
        if (event.shiftKey) {
          // Shift + T: Toggle textures
          // This would need to be passed as a callback
        }
        break;

      // Debug and developer tools
      case 'F12':
        if (event.ctrlKey || event.metaKey) {
          // Ctrl/Cmd + F12: Toggle debug mode
          event.preventDefault();
          console.log('Debug mode toggled');
          // Could trigger debug state in the app
        }
        break;

      // Accessibility features
      case 'KeyG':
        // High contrast mode toggle
        if (event.altKey) {
          event.preventDefault();
          document.body.classList.toggle('high-contrast');
        }
        break;

      case 'KeyU':
        // Reduce motion toggle
        if (event.altKey) {
          event.preventDefault();
          document.body.classList.toggle('reduce-motion');
        }
        break;
    }

    // Handle modifier keys for camera controls
    if (cameraControls && cameraControls.controls) {
      if (event.code === 'ShiftLeft' || event.code === 'ShiftRight') {
        // Enable faster camera movement when shift is held
        cameraControls.controls.enableDamping = false;
      }
    }
  }, [selectedPlanet, cameraControls, solarSystem, animationSpeed]);

  const handleKeyUp = useCallback((event) => {
    pressedKeysRef.current.delete(event.code);

    // Restore damping when shift is released
    if (cameraControls && cameraControls.controls) {
      if (event.code === 'ShiftLeft' || event.code === 'ShiftRight') {
        cameraControls.controls.enableDamping = true;
      }
    }
  }, [cameraControls]);

  // Get keyboard shortcut help text
  const getKeyboardShortcuts = useCallback(() => {
    return [
      { key: 'F', description: 'Follow selected planet', category: 'basic' },
      { key: 'Space', description: 'Toggle animation', category: 'basic' },
      { key: 'R', description: 'Reset view', category: 'basic' },
      { key: 'Shift + /', description: 'Focus search', category: 'basic' },
      { key: '+ / -', description: 'Increase/Decrease animation speed', category: 'animation' },
      { key: 'P', description: 'Toggle animation (alternative)', category: 'animation' },
      { key: '1-9', description: 'Focus on planets (9 = Sun)', category: 'navigation' },
      { key: '0', description: 'Focus on Pluto/Overview', category: 'navigation' },
      { key: 'Esc', description: 'Stop following/Deselect planet', category: 'basic' },
      { key: 'H', description: 'Show keyboard shortcuts', category: 'help' },
      { key: '[ / ]', description: 'Decrease/Increase FOV', category: 'camera' },
      { key: 'Ctrl/Cmd + P', description: 'Toggle performance monitor', category: 'advanced' },
      { key: 'Ctrl/Cmd + S', description: 'Take screenshot', category: 'advanced' },
      { key: 'Ctrl/Cmd + C', description: 'Toggle cinematic mode', category: 'advanced' },
      { key: 'F1-F3', description: 'Save camera position', category: 'camera' },
      { key: 'Alt + M / , / .', description: 'Load camera position', category: 'camera' },
      { key: 'Shift + O', description: 'Toggle orbits', category: 'display' },
      { key: 'Shift + L', description: 'Toggle labels', category: 'display' },
      { key: 'Shift + T', description: 'Toggle textures', category: 'display' },
      { key: 'Alt + G', description: 'High contrast mode', category: 'accessibility' },
      { key: 'Alt + U', description: 'Reduce motion', category: 'accessibility' }
    ];
  }, []);

  // Check if a specific key is currently pressed
  const isKeyPressed = useCallback((keyCode) => {
    return pressedKeysRef.current.has(keyCode);
  }, []);

  // Add event listeners
  useEffect(() => {
    const handleKeyDownWrapper = (e) => handleKeyDown(e);
    const handleKeyUpWrapper = (e) => handleKeyUp(e);

    window.addEventListener('keydown', handleKeyDownWrapper);
    window.addEventListener('keyup', handleKeyUpWrapper);

    return () => {
      window.removeEventListener('keydown', handleKeyDownWrapper);
      window.removeEventListener('keyup', handleKeyUpWrapper);
      pressedKeysRef.current.clear();
    };
  }, [handleKeyDown, handleKeyUp]);

  return {
    // State
    pressedKeys: Array.from(pressedKeysRef.current),
    isKeyPressed,

    // Utilities
    getKeyboardShortcuts
  };
};