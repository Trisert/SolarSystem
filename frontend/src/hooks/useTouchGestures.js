import { useRef, useCallback, useEffect } from 'react';
import * as THREE from 'three';

export const useTouchGestures = (
  canvas,
  camera,
  cameraControls,
  solarSystem,
  onPlanetSelect,
  onPlanetInfoChange,
  onFollowChange
) => {
  const raycasterRef = useRef(new THREE.Raycaster());
  const mouseRef = useRef(new THREE.Vector2());
  const hoveredPlanetRef = useRef(null);

  // Touch gesture state
  const touchStateRef = useRef({
    touches: [],
    lastTouchDistance: 0,
    lastTouchAngle: 0,
    isPinching: false,
    isRotating: false,
    isPanning: false,
    longPressTimer: null,
    doubleTapTimer: null,
    tapCount: 0,
    lastTapTime: 0,
    gestureStartDistance: 0,
    gestureStartAngle: 0,
    initialCameraDistance: 0,
    velocity: { x: 0, y: 0 },
    inertiaTimer: null
  });

  // Touch gesture configuration
  const configRef = useRef({
    longPressDelay: 500,
    doubleTapDelay: 300,
    pinchSensitivity: 0.5,
    rotationSensitivity: 0.01,
    panSensitivity: 1.0,
    tapThreshold: 10,
    minPinchDistance: 20,
    inertiaDuration: 1000,
    maxInertiaVelocity: 50
  });

  // Update mouse/touch position
  const updatePosition = useCallback((clientX, clientY) => {
    const rect = canvas?.getBoundingClientRect();
    if (!rect) return;

    mouseRef.current.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    mouseRef.current.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  }, [canvas]);

  // Calculate distance between two touch points
  const getTouchDistance = useCallback((touch1, touch2) => {
    const dx = touch1.clientX - touch2.clientX;
    const dy = touch1.clientY - touch2.clientY;
    return Math.sqrt(dx * dx + dy * dy);
  }, []);

  // Calculate angle between two touch points
  const getTouchAngle = useCallback((touch1, touch2) => {
    return Math.atan2(touch2.clientY - touch1.clientY, touch2.clientX - touch1.clientX);
  }, []);

  // Check planet hover for touch
  const checkPlanetHover = useCallback(() => {
    if (!camera || !solarSystem) return null;

    raycasterRef.current.setFromCamera(mouseRef.current, camera);
    const planetMeshes = solarSystem.getPlanetMeshes?.() || [];
    const intersects = raycasterRef.current.intersectObjects(planetMeshes);

    if (intersects.length > 0) {
      const planet = solarSystem.getPlanetByMesh?.(intersects[0].object);
      return planet;
    }

    return null;
  }, [camera, solarSystem]);

  // Handle planet hover state
  const updatePlanetHover = useCallback((planet) => {
    if (planet !== hoveredPlanetRef.current) {
      hoveredPlanetRef.current = planet;

      if (canvas) {
        canvas.style.cursor = planet ? 'pointer' : 'default';
      }

      if (onPlanetSelect) {
        onPlanetSelect(planet);
      }
      if (onPlanetInfoChange) {
        onPlanetInfoChange(!!planet);
      }
    }
  }, [canvas, onPlanetSelect, onPlanetInfoChange]);

  // Handle single tap
  const handleTap = useCallback((touch) => {
    const planet = checkPlanetHover();
    if (planet) {
      if (onPlanetSelect) {
        onPlanetSelect(planet);
      }
      if (cameraControls && cameraControls.focusOnPlanet) {
        cameraControls.focusOnPlanet(planet);
      }
    }
  }, [checkPlanetHover, onPlanetSelect, cameraControls]);

  // Handle double tap for planet focus with cinematic effect
  const handleDoubleTap = useCallback((touch) => {
    const planet = checkPlanetHover();
    if (planet) {
      if (onPlanetSelect) {
        onPlanetSelect(planet);
      }
      if (cameraControls && cameraControls.cinematicFocus) {
        cameraControls.cinematicFocus(planet, true);
      }
    }
  }, [checkPlanetHover, onPlanetSelect, cameraControls]);

  // Handle long press for context menu or follow mode
  const handleLongPress = useCallback((touch) => {
    const planet = checkPlanetHover();
    if (planet) {
      if (onFollowChange) {
        onFollowChange(planet);
      }
    }
  }, [checkPlanetHover, onFollowChange]);

  // Handle pinch-to-zoom
  const handlePinch = useCallback((touch1, touch2) => {
    if (!cameraControls || !cameraControls.controls) return;

    const currentDistance = getTouchDistance(touch1, touch2);
    const state = touchStateRef.current;

    if (!state.isPinching) {
      state.isPinching = true;
      state.gestureStartDistance = currentDistance;
      state.initialCameraDistance = cameraControls.controls.object.position.distanceTo(
        cameraControls.controls.target
      );
    }

    const scale = currentDistance / state.gestureStartDistance;
    const newDistance = state.initialCameraDistance / scale;

    // Apply zoom limits
    const minDistance = cameraControls.controls.minDistance || 5;
    const maxDistance = cameraControls.controls.maxDistance || 500;

    if (newDistance >= minDistance && newDistance <= maxDistance) {
      const direction = new THREE.Vector3();
      direction.subVectors(cameraControls.controls.object.position, cameraControls.controls.target);
      direction.normalize();

      const newPosition = new THREE.Vector3();
      newPosition.copy(cameraControls.controls.target);
      newPosition.addScaledVector(direction, newDistance);

      cameraControls.controls.object.position.copy(newPosition);
      cameraControls.controls.update();
    }

    state.lastTouchDistance = currentDistance;
  }, [cameraControls, getTouchDistance]);

  // Handle two-finger rotation
  const handleRotation = useCallback((touch1, touch2) => {
    if (!cameraControls || !cameraControls.controls) return;

    const currentAngle = getTouchAngle(touch1, touch2);
    const state = touchStateRef.current;

    if (!state.isRotating) {
      state.isRotating = true;
      state.gestureStartAngle = currentAngle;
    }

    const angleDiff = currentAngle - state.lastTouchAngle;

    // Apply rotation around the target
    const target = cameraControls.controls.target;
    const camera = cameraControls.controls.object;

    const rotationMatrix = new THREE.Matrix4().makeRotationY(angleDiff * configRef.current.rotationSensitivity);
    const offset = new THREE.Vector3().subVectors(camera.position, target);
    offset.applyMatrix4(rotationMatrix);

    camera.position.addVectors(target, offset);
    cameraControls.controls.update();

    state.lastTouchAngle = currentAngle;
  }, [cameraControls, getTouchAngle]);

  // Handle two-finger panning
  const handlePan = useCallback((touch1, touch2) => {
    if (!cameraControls || !cameraControls.controls) return;

    const currentDistance = getTouchDistance(touch1, touch2);
    const state = touchStateRef.current;

    if (!state.isPanning) {
      state.isPanning = true;
      state.gestureStartDistance = currentDistance;
    }

    const centerX = (touch1.clientX + touch2.clientX) / 2;
    const centerY = (touch1.clientY + touch2.clientY) / 2;

    // Calculate movement delta
    const deltaX = centerX - (state.touches[0]?.clientX || centerX);
    const deltaY = centerY - (state.touches[0]?.clientY || centerY);

    if (Math.abs(deltaX) > 1 || Math.abs(deltaY) > 1) {
      // Pan the camera
      const vector = new THREE.Vector3(deltaX * configRef.current.panSensitivity * 0.05,
                                      -deltaY * configRef.current.panSensitivity * 0.05, 0);

      const camera = cameraControls.controls.object;
      const target = cameraControls.controls.target;

      // Transform vector based on camera orientation
      const matrix = new THREE.Matrix4().makeRotationY(camera.rotation.y);
      vector.applyMatrix4(matrix);

      target.add(vector);
      camera.position.add(vector);
      cameraControls.controls.update();
    }
  }, [cameraControls, getTouchDistance]);

  // Handle touch inertia
  const applyInertia = useCallback(() => {
    const state = touchStateRef.current;
    if (Math.abs(state.velocity.x) < 0.1 && Math.abs(state.velocity.y) < 0.1) {
      if (state.inertiaTimer) {
        cancelAnimationFrame(state.inertiaTimer);
        state.inertiaTimer = null;
      }
      return;
    }

    if (cameraControls && cameraControls.controls) {
      const delta = new THREE.Vector3(state.velocity.x, -state.velocity.y, 0);
      delta.multiplyScalar(0.016); // Frame time approximation

      const camera = cameraControls.controls.object;
      const target = cameraControls.controls.target;

      target.add(delta);
      camera.position.add(delta);
      cameraControls.controls.update();
    }

    // Apply friction
    state.velocity.x *= 0.95;
    state.velocity.y *= 0.95;

    state.inertiaTimer = requestAnimationFrame(applyInertia);
  }, [cameraControls]);

  // Touch start handler
  const handleTouchStart = useCallback((event) => {
    event.preventDefault();
    const state = touchStateRef.current;

    state.touches = Array.from(event.touches);
    const currentTime = Date.now();

    if (event.touches.length === 1) {
      const touch = event.touches[0];
      updatePosition(touch.clientX, touch.clientY);

      // Check for double tap
      if (currentTime - state.lastTapTime < configRef.current.doubleTapDelay) {
        state.tapCount++;
        if (state.tapCount === 2) {
          handleDoubleTap(touch);
          state.tapCount = 0;
          if (state.doubleTapTimer) {
            clearTimeout(state.doubleTapTimer);
            state.doubleTapTimer = null;
          }
          return;
        }
      } else {
        state.tapCount = 1;
      }

      state.lastTapTime = currentTime;

      // Set single tap timer
      if (state.doubleTapTimer) {
        clearTimeout(state.doubleTapTimer);
      }
      state.doubleTapTimer = setTimeout(() => {
        if (state.tapCount === 1) {
          handleTap(state.touches[0]);
          state.tapCount = 0;
        }
      }, configRef.current.doubleTapDelay);

      // Set long press timer
      state.longPressTimer = setTimeout(() => {
        handleLongPress(touch);
      }, configRef.current.longPressDelay);

      // Update hover
      const planet = checkPlanetHover();
      updatePlanetHover(planet);

    } else if (event.touches.length === 2) {
      // Clear single-touch timers
      if (state.longPressTimer) {
        clearTimeout(state.longPressTimer);
        state.longPressTimer = null;
      }
      if (state.doubleTapTimer) {
        clearTimeout(state.doubleTapTimer);
        state.doubleTapTimer = null;
      }

      state.lastTouchDistance = getTouchDistance(event.touches[0], event.touches[1]);
      state.lastTouchAngle = getTouchAngle(event.touches[0], event.touches[1]);
    }
  }, [updatePosition, getTouchDistance, getTouchAngle, handleTap, handleDoubleTap, handleLongPress, checkPlanetHover, updatePlanetHover]);

  // Touch move handler
  const handleTouchMove = useCallback((event) => {
    event.preventDefault();
    const state = touchStateRef.current;

    state.touches = Array.from(event.touches);

    // Clear long press timer on movement
    if (state.longPressTimer) {
      clearTimeout(state.longPressTimer);
      state.longPressTimer = null;
    }

    if (event.touches.length === 1) {
      const touch = event.touches[0];
      updatePosition(touch.clientX, touch.clientY);

      // Calculate velocity for inertia
      if (state.touches[0]) {
        state.velocity.x = touch.clientX - state.touches[0].clientX;
        state.velocity.y = touch.clientY - state.touches[0].clientY;
      }

      // Update hover
      const planet = checkPlanetHover();
      updatePlanetHover(planet);

      // Start inertia timer
      if (!state.inertiaTimer) {
        state.inertiaTimer = requestAnimationFrame(applyInertia);
      }

    } else if (event.touches.length === 2) {
      const touch1 = event.touches[0];
      const touch2 = event.touches[1];
      const currentDistance = getTouchDistance(touch1, touch2);
      const distanceDiff = Math.abs(currentDistance - state.lastTouchDistance);

      if (distanceDiff > configRef.current.minPinchDistance) {
        handlePinch(touch1, touch2);
        state.isPinching = true;
        state.isRotating = false;
        state.isPanning = false;
      } else {
        handleRotation(touch1, touch2);
        state.isRotating = true;
        state.isPinching = false;
        state.isPanning = false;
      }

      updatePosition((touch1.clientX + touch2.clientX) / 2, (touch1.clientY + touch2.clientY) / 2);
    }
  }, [updatePosition, getTouchDistance, handlePinch, handleRotation, checkPlanetHover, updatePlanetHover, applyInertia]);

  // Touch end handler
  const handleTouchEnd = useCallback((event) => {
    event.preventDefault();
    const state = touchStateRef.current;

    state.touches = Array.from(event.touches);

    // Clear timers
    if (state.longPressTimer) {
      clearTimeout(state.longPressTimer);
      state.longPressTimer = null;
    }
    if (state.doubleTapTimer) {
      clearTimeout(state.doubleTapTimer);
      state.doubleTapTimer = null;
    }

    // Reset gesture states
    if (event.touches.length < 2) {
      state.isPinching = false;
      state.isRotating = false;
      state.isPanning = false;
    }

    if (event.touches.length === 0) {
      // Clear hover
      updatePlanetHover(null);
    }
  }, [updatePlanetHover]);

  // Touch cancel handler
  const handleTouchCancel = useCallback((event) => {
    event.preventDefault();
    const state = touchStateRef.current;

    // Clear all timers
    if (state.longPressTimer) {
      clearTimeout(state.longPressTimer);
      state.longPressTimer = null;
    }
    if (state.doubleTapTimer) {
      clearTimeout(state.doubleTapTimer);
      state.doubleTapTimer = null;
    }
    if (state.inertiaTimer) {
      cancelAnimationFrame(state.inertiaTimer);
      state.inertiaTimer = null;
    }

    // Reset all states
    state.touches = [];
    state.isPinching = false;
    state.isRotating = false;
    state.isPanning = false;
    state.velocity = { x: 0, y: 0 };

    updatePlanetHover(null);
  }, [updatePlanetHover]);

  // Update configuration
  const updateConfig = useCallback((newConfig) => {
    configRef.current = { ...configRef.current, ...newConfig };
  }, []);

  // Get current gesture state
  const getGestureState = useCallback(() => {
    const state = touchStateRef.current;
    return {
      isPinching: state.isPinching,
      isRotating: state.isRotating,
      isPanning: state.isPanning,
      touchCount: state.touches.length,
      velocity: { ...state.velocity },
      hasInertia: !!state.inertiaTimer
    };
  }, []);

  // Clear hovered planet
  const clearHoveredPlanet = useCallback(() => {
    hoveredPlanetRef.current = null;
    if (canvas) {
      canvas.style.cursor = 'default';
    }
    if (onPlanetInfoChange) {
      onPlanetInfoChange(false);
    }
  }, [canvas, onPlanetInfoChange]);

  // Get current hovered planet
  const getHoveredPlanet = useCallback(() => {
    return hoveredPlanetRef.current;
  }, []);

  // Add event listeners
  useEffect(() => {
    if (!canvas) return;

    const touchStartWrapper = (e) => handleTouchStart(e);
    const touchMoveWrapper = (e) => handleTouchMove(e);
    const touchEndWrapper = (e) => handleTouchEnd(e);
    const touchCancelWrapper = (e) => handleTouchCancel(e);

    // Touch events with passive: false for preventDefault to work
    canvas.addEventListener('touchstart', touchStartWrapper, { passive: false });
    canvas.addEventListener('touchmove', touchMoveWrapper, { passive: false });
    canvas.addEventListener('touchend', touchEndWrapper, { passive: false });
    canvas.addEventListener('touchcancel', touchCancelWrapper, { passive: false });

    return () => {
      canvas.removeEventListener('touchstart', touchStartWrapper);
      canvas.removeEventListener('touchmove', touchMoveWrapper);
      canvas.removeEventListener('touchend', touchEndWrapper);
      canvas.removeEventListener('touchcancel', touchCancelWrapper);

      // Clear timers
      const state = touchStateRef.current;
      if (state.longPressTimer) {
        clearTimeout(state.longPressTimer);
      }
      if (state.doubleTapTimer) {
        clearTimeout(state.doubleTapTimer);
      }
      if (state.inertiaTimer) {
        cancelAnimationFrame(state.inertiaTimer);
      }

      clearHoveredPlanet();
    };
  }, [canvas, handleTouchStart, handleTouchMove, handleTouchEnd, handleTouchCancel, clearHoveredPlanet]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      const state = touchStateRef.current;
      if (state.inertiaTimer) {
        cancelAnimationFrame(state.inertiaTimer);
      }
    };
  }, []);

  return {
    hoveredPlanet: hoveredPlanetRef.current,
    getHoveredPlanet,
    clearHoveredPlanet,
    getGestureState,
    updateConfig,

    // Touch gesture specific methods
    triggerDoubleTap: handleDoubleTap,
    triggerLongPress: handleLongPress
  };
};