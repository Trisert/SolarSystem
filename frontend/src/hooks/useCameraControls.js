import { useRef, useCallback, useEffect } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export const useCameraControls = (camera, renderer, canvas) => {
  const controlsRef = useRef(null);
  const followingTargetRef = useRef(null);
  const isFollowingRef = useRef(false);
  const followDistanceRef = useRef(0);
  const followAngleRef = useRef(0);
  const followHeightAngleRef = useRef(0);
  const autoRotateFollowRef = useRef(true);
  const followSpeedRef = useRef(0.02);
  const userInteractingRef = useRef(false);
  const lastInteractionTimeRef = useRef(0);
  const interactionTimeoutDurationRef = useRef(2000);
  const animationSpeedRef = useRef(1.0);
  const tempTargetPositionRef = useRef(null);

  const initializeControls = useCallback(() => {
    if (!camera || !canvas) return null;

    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 5;
    controls.maxDistance = 500;
    controls.maxPolarAngle = Math.PI * 0.95;

    // Track user interaction for follow mode interruption
    controls.addEventListener('start', () => {
      if (isFollowingRef.current) {
        userInteractingRef.current = true;
        lastInteractionTimeRef.current = Date.now();
      }
    });

    controls.addEventListener('end', () => {
      userInteractingRef.current = false;
    });

    controlsRef.current = controls;

    return controls;
  }, [camera, canvas]);

  const easeInOutCubic = useCallback((t) => {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }, []);

  const animateCamera = useCallback((targetPosition, lookAtPosition, duration = 2000) => {
    if (!camera || !controlsRef.current) return;

    const startPosition = camera.position.clone();
    const startTime = Date.now();

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = easeInOutCubic(progress);

      camera.position.lerpVectors(startPosition, targetPosition, eased);
      controlsRef.current.target.lerp(lookAtPosition, eased);
      controlsRef.current.update();

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    animate();
  }, [camera, easeInOutCubic]);

  const focusOnPlanet = useCallback((planet) => {
    if (!planet) return;

    const distance = planet.userData.radius * 5;
    const targetPosition = planet.position.clone();
    targetPosition.x += distance;
    targetPosition.y += distance * 0.5;

    animateCamera(targetPosition, planet.position);
  }, [animateCamera]);

  const startFollowing = useCallback((planet) => {
    if (!planet || !controlsRef.current) return;

    isFollowingRef.current = true;
    followingTargetRef.current = planet;
    followDistanceRef.current = planet.userData.radius * 8;
    followAngleRef.current = Math.atan2(planet.position.z, planet.position.x);
    followHeightAngleRef.current = Math.PI / 6;
    controlsRef.current.enabled = false;
  }, []);

  const stopFollowing = useCallback(() => {
    isFollowingRef.current = false;
    followingTargetRef.current = null;
    if (controlsRef.current) {
      controlsRef.current.enabled = true;
    }
  }, []);

  const toggleFollowMode = useCallback((planet) => {
    if (isFollowingRef.current && followingTargetRef.current === planet) {
      stopFollowing();
      return false;
    } else {
      startFollowing(planet);
      return true;
    }
  }, [startFollowing, stopFollowing]);

  const emergencyStopFollowing = useCallback(() => {
    isFollowingRef.current = false;
    followingTargetRef.current = null;
    userInteractingRef.current = false;
    if (controlsRef.current) {
      controlsRef.current.enabled = true;
    }
  }, []);

  const updateCameraFollowing = useCallback(() => {
    if (!isFollowingRef.current || !followingTargetRef.current || !camera || !controlsRef.current) {
      return;
    }

    if (!followingTargetRef.current.position) {
      emergencyStopFollowing();
      return;
    }

    const now = Date.now();
    if (userInteractingRef.current || (now - lastInteractionTimeRef.current < interactionTimeoutDurationRef.current)) {
      if (userInteractingRef.current) {
        controlsRef.current.update();
        return;
      }
    }

    const planetPos = followingTargetRef.current.position;

    if (autoRotateFollowRef.current) {
      followAngleRef.current += followSpeedRef.current * animationSpeedRef.current;
    }

    const sunToPlanetAngle = Math.atan2(planetPos.z, planetPos.x);
    const optimalViewAngle = sunToPlanetAngle + Math.PI * 0.3;
    followAngleRef.current += (optimalViewAngle - followAngleRef.current) * 0.02;

    const cosAngle = Math.cos(followAngleRef.current);
    const sinAngle = Math.sin(followAngleRef.current);
    const sinHeight = Math.sin(followHeightAngleRef.current);

    const cameraX = planetPos.x + cosAngle * followDistanceRef.current;
    const cameraZ = planetPos.z + sinAngle * followDistanceRef.current;
    const cameraY = planetPos.y + sinHeight * followDistanceRef.current;

    if (!tempTargetPositionRef.current) {
      tempTargetPositionRef.current = new THREE.Vector3();
    }
    tempTargetPositionRef.current.set(cameraX, cameraY, cameraZ);

    const distanceToTarget = camera.position.distanceTo(tempTargetPositionRef.current);
    const smoothingFactor = Math.min(0.15, distanceToTarget * 0.01);

    camera.position.lerp(tempTargetPositionRef.current, smoothingFactor);
    controlsRef.current.target.lerp(planetPos, smoothingFactor);
    controlsRef.current.update();
  }, [camera, emergencyStopFollowing]);

  const resetView = useCallback(() => {
    animateCamera(
      new THREE.Vector3(50, 30, 50),
      new THREE.Vector3(0, 0, 0)
    );
  }, [animateCamera]);

  const setAnimationSpeed = useCallback((speed) => {
    animationSpeedRef.current = speed;
  }, []);

  const update = useCallback(() => {
    if (controlsRef.current && !isFollowingRef.current) {
      controlsRef.current.update();
    }
    updateCameraFollowing();
  }, [updateCameraFollowing]);

  const dispose = useCallback(() => {
    if (controlsRef.current) {
      controlsRef.current.dispose();
    }
  }, []);

  // Getters for current state
  const getFollowingState = useCallback(() => ({
    isFollowing: isFollowingRef.current,
    followingTarget: followingTargetRef.current
  }), []);

  // Initialize controls when camera and canvas are available
  useEffect(() => {
    if (camera && canvas) {
      initializeControls();
    }

    return () => {
      dispose();
    };
  }, [camera, canvas, initializeControls, dispose]);

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      if (camera && renderer) {
        // Controls will be updated in the next render cycle
        if (controlsRef.current) {
          controlsRef.current.update();
        }
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [camera, renderer]);

  return {
    // Controls
    controls: controlsRef.current,
    update,
    dispose,

    // Camera movement
    animateCamera,
    focusOnPlanet,
    resetView,

    // Follow mode
    startFollowing,
    stopFollowing,
    toggleFollowMode,
    getFollowingState,

    // Configuration
    setAnimationSpeed,

    // State
    isFollowing: isFollowingRef.current,
    followingTarget: followingTargetRef.current
  };
};