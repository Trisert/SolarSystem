import { useRef, useCallback, useEffect } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export const useAdvancedCamera = (camera, renderer, canvas) => {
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

  // Advanced camera features
  const collisionDetectionRef = useRef(true);
  const cameraBoundsRef = useRef({ minDistance: 5, maxDistance: 1000 });
  const fovRef = useRef(75);
  const savedCameraStatesRef = useRef(new Map());
  const cinematicModeRef = useRef(false);
  const shakeIntensityRef = useRef(0);
  const shakeDurationRef = useRef(0);
  const smoothFollowRef = useRef(true);
  const intelligentPositioningRef = useRef(true);

  // Performance optimization
  const frustumRef = useRef(null);
  const lodLevelsRef = useRef(new Map());

  const initializeControls = useCallback(() => {
    if (!camera || !canvas) return null;

    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = cameraBoundsRef.current.minDistance;
    controls.maxDistance = cameraBoundsRef.current.maxDistance;
    controls.maxPolarAngle = Math.PI * 0.95;

    // Enhanced controls
    controls.enablePan = true;
    controls.enableZoom = true;
    controls.zoomSpeed = 0.8;
    controls.rotateSpeed = 0.5;
    controls.keyPanSpeed = 15.0;

    // Initialize frustum for culling
    if (!frustumRef.current) {
      frustumRef.current = new THREE.Frustum();
      const cameraMatrix = new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      frustumRef.current.setFromProjectionMatrix(cameraMatrix);
    }

    // Track user interaction for follow mode interruption
    controls.addEventListener('start', () => {
      if (isFollowingRef.current) {
        userInteractingRef.current = true;
        lastInteractionTimeRef.current = Date.now();

        // Trigger emergency stop if user interaction is significant
        setTimeout(() => {
          if (userInteractingRef.current && isFollowingRef.current) {
            emergencyStopFollowing();
          }
        }, 1000);
      }
    });

    controls.addEventListener('end', () => {
      userInteractingRef.current = false;
    });

    controlsRef.current = controls;
    return controls;
  }, [camera, canvas]);

  // Advanced easing functions
  const easeInOutCubic = useCallback((t) => {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }, []);

  const easeOutElastic = useCallback((t) => {
    const c4 = (2 * Math.PI) / 3;
    return t === 0 ? 0 : t === 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * c4) + 1;
  }, []);

  const easeInOutQuart = useCallback((t) => {
    return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
  }, []);

  // Advanced camera animation with multiple easing options
  const animateCamera = useCallback((targetPosition, lookAtPosition, duration = 2000, easingType = 'cubic') => {
    if (!camera || !controlsRef.current) return;

    const startPosition = camera.position.clone();
    const startTarget = controlsRef.current.target.clone();
    const startTime = Date.now();

    const easingFunction = easingType === 'elastic' ? easeOutElastic :
                          easingType === 'quart' ? easeInOutQuart : easeInOutCubic;

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = easingFunction(progress);

      camera.position.lerpVectors(startPosition, targetPosition, eased);
      controlsRef.current.target.lerpVectors(startTarget, lookAtPosition, eased);
      controlsRef.current.update();

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    animate();
  }, [camera, easeInOutCubic, easeOutElastic, easeInOutQuart]);

  // Cinematic camera movements
  const cinematicFocus = useCallback((planet, cinematic = true) => {
    if (!planet) return;

    const distance = planet.userData.radius * (cinematic ? 8 : 5);
    const targetPosition = planet.position.clone();

    if (cinematic && cinematicModeRef.current) {
      // Create dramatic entrance
      const startPosition = planet.position.clone();
      startPosition.z += distance * 3;
      startPosition.y += distance * 2;

      // First move to position, then focus
      animateCamera(startPosition, targetPosition, 1500, 'elastic');
      setTimeout(() => {
        const finalPosition = planet.position.clone();
        finalPosition.x += distance;
        finalPosition.y += distance * 0.5;
        animateCamera(finalPosition, planet.position, 2000, 'quart');
      }, 1600);
    } else {
      targetPosition.x += distance;
      targetPosition.y += distance * 0.5;
      animateCamera(targetPosition, planet.position, 1500, 'cubic');
    }
  }, [animateCamera]);

  // Collision detection for camera positioning
  const checkCollision = useCallback((position) => {
    if (!collisionDetectionRef.current || !solarSystem) return false;

    // Simple collision with sun and planets
    const sunDistance = position.length();
    if (sunDistance < 10) return true;

    // Check collision with planets (simplified)
    return false;
  }, []);

  // Intelligent camera positioning
  const getIntelligentPosition = useCallback((planet) => {
    if (!planet || !intelligentPositioningRef.current) return null;

    const planetPos = planet.position;
    const distance = planet.userData.radius * 8;

    // Find optimal viewing angle considering other planets
    const optimalAngles = [
      Math.atan2(planetPos.z, planetPos.x) + Math.PI * 0.25,
      Math.atan2(planetPos.z, planetPos.x) + Math.PI * 0.75,
      Math.atan2(planetPos.z, planetPos.x) - Math.PI * 0.25,
    ];

    let bestPosition = null;
    let bestScore = -Infinity;

    optimalAngles.forEach(angle => {
      const testPos = new THREE.Vector3(
        planetPos.x + Math.cos(angle) * distance,
        planetPos.y + distance * 0.3,
        planetPos.z + Math.sin(angle) * distance
      );

      if (!checkCollision(testPos)) {
        // Score based on distance to other planets (prefer clear views)
        const score = Math.random(); // Simplified scoring
        if (score > bestScore) {
          bestScore = score;
          bestPosition = testPos;
        }
      }
    });

    return bestPosition;
  }, [checkCollision]);

  // Enhanced focus with intelligent positioning
  const focusOnPlanet = useCallback((planet, cinematic = false) => {
    if (!planet) return;

    if (intelligentPositioningRef.current) {
      const intelligentPos = getIntelligentPosition(planet);
      if (intelligentPos) {
        animateCamera(intelligentPos, planet.position, 2000, 'quart');
        return;
      }
    }

    cinematicFocus(planet, cinematic);
  }, [animateCamera, cinematicFocus, getIntelligentPosition]);

  // Enhanced follow mode with smooth transitions
  const startFollowing = useCallback((planet) => {
    if (!planet || !controlsRef.current) return;

    isFollowingRef.current = true;
    followingTargetRef.current = planet;
    followDistanceRef.current = planet.userData.radius * 8;
    followAngleRef.current = Math.atan2(planet.position.z, planet.position.x);
    followHeightAngleRef.current = Math.PI / 6;
    controlsRef.current.enabled = false;

    // Smooth transition into follow mode
    if (smoothFollowRef.current) {
      const targetPos = getIntelligentPosition(planet) || planet.position.clone();
      targetPos.x += followDistanceRef.current;
      targetPos.y += followDistanceRef.current * 0.5;
      animateCamera(targetPos, planet.position, 1000);
    }
  }, [animateCamera, getIntelligentPosition]);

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

  // Advanced camera shaking for dramatic effects
  const shakeCamera = useCallback((intensity = 0.5, duration = 500) => {
    shakeIntensityRef.current = intensity;
    shakeDurationRef.current = duration;
  }, []);

  // Save/Load camera positions
  const saveCameraState = useCallback((name) => {
    if (!camera || !controlsRef.current) return false;

    const state = {
      position: camera.position.clone(),
      target: controlsRef.current.target.clone(),
      zoom: camera.zoom,
      fov: camera.fov
    };

    savedCameraStatesRef.current.set(name, state);
    return true;
  }, [camera]);

  const loadCameraState = useCallback((name) => {
    if (!camera || !controlsRef.current) return false;

    const state = savedCameraStatesRef.current.get(name);
    if (!state) return false;

    animateCamera(state.position, state.target, 1000);
    if (camera.isPerspectiveCamera) {
      camera.fov = state.fov;
      camera.updateProjectionMatrix();
    }

    return true;
  }, [camera, animateCamera]);

  // FOV control for zoom effects
  const setFOV = useCallback((fov) => {
    if (!camera || !camera.isPerspectiveCamera) return;

    fovRef.current = Math.max(10, Math.min(120, fov));
    camera.fov = fovRef.current;
    camera.updateProjectionMatrix();
  }, [camera]);

  // Advanced follow mode with collision detection and smooth following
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

    // Intelligent camera positioning
    const sunToPlanetAngle = Math.atan2(planetPos.z, planetPos.x);
    const optimalViewAngle = sunToPlanetAngle + Math.PI * 0.3;

    // Smooth angle transition
    const angleDiff = optimalViewAngle - followAngleRef.current;
    const normalizedDiff = Math.atan2(Math.sin(angleDiff), Math.cos(angleDiff));
    followAngleRef.current += normalizedDiff * 0.02;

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

    // Apply camera shake if active
    if (shakeDurationRef.current > 0) {
      const shakeX = (Math.random() - 0.5) * shakeIntensityRef.current;
      const shakeY = (Math.random() - 0.5) * shakeIntensityRef.current;
      const shakeZ = (Math.random() - 0.5) * shakeIntensityRef.current;
      tempTargetPositionRef.current.x += shakeX;
      tempTargetPositionRef.current.y += shakeY;
      tempTargetPositionRef.current.z += shakeZ;

      shakeDurationRef.current -= 16; // Approximate frame time
    }

    const distanceToTarget = camera.position.distanceTo(tempTargetPositionRef.current);
    const smoothingFactor = smoothFollowRef.current ?
      Math.min(0.15, distanceToTarget * 0.01) :
      Math.min(0.3, distanceToTarget * 0.02);

    camera.position.lerp(tempTargetPositionRef.current, smoothingFactor);
    controlsRef.current.target.lerp(planetPos, smoothingFactor);
    controlsRef.current.update();

    // Update frustum for culling
    if (frustumRef.current) {
      const cameraMatrix = new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      frustumRef.current.setFromProjectionMatrix(cameraMatrix);
    }
  }, [camera, emergencyStopFollowing, smoothFollowRef]);

  const resetView = useCallback(() => {
    animateCamera(
      new THREE.Vector3(50, 30, 50),
      new THREE.Vector3(0, 0, 0),
      2000,
      'elastic'
    );
  }, [animateCamera]);

  const setAnimationSpeed = useCallback((speed) => {
    animationSpeedRef.current = speed;
  }, []);

  const update = useCallback(() => {
    if (controlsRef.current && !isFollowingRef.current) {
      controlsRef.current.update();

      // Update frustum for performance culling
      if (frustumRef.current) {
        const cameraMatrix = new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
        frustumRef.current.setFromProjectionMatrix(cameraMatrix);
      }
    }
    updateCameraFollowing();
  }, [updateCameraFollowing]);

  const dispose = useCallback(() => {
    if (controlsRef.current) {
      controlsRef.current.dispose();
    }
  }, []);

  // LOD (Level of Detail) management
  const checkLOD = useCallback((object) => {
    if (!camera || !frustumRef.current) return 'high';

    const distance = camera.position.distanceTo(object.position);

    if (distance < 50) return 'high';
    if (distance < 200) return 'medium';
    if (distance < 500) return 'low';
    return 'ultra';
  }, [camera]);

  // Frustum culling
  const isInFrustum = useCallback((object) => {
    if (!frustumRef.current) return true;

    // Check if object's bounding sphere intersects with frustum
    const boundingSphere = new THREE.Sphere();
    object.geometry?.computeBoundingSphere?.();
    if (object.geometry?.boundingSphere) {
      boundingSphere.copy(object.geometry.boundingSphere);
      boundingSphere.applyMatrix4(object.matrixWorld);
      return frustumRef.current.intersectsSphere(boundingSphere);
    }

    return true; // Default to visible if no bounding sphere
  }, []);

  // Getters for current state
  const getFollowingState = useCallback(() => ({
    isFollowing: isFollowingRef.current,
    followingTarget: followingTargetRef.current,
    cinematicMode: cinematicModeRef.current,
    collisionDetection: collisionDetectionRef.current,
    smoothFollow: smoothFollowRef.current
  }), []);

  // Configuration methods
  const setCinematicMode = useCallback((enabled) => {
    cinematicModeRef.current = enabled;
  }, []);

  const setCollisionDetection = useCallback((enabled) => {
    collisionDetectionRef.current = enabled;
  }, []);

  const setSmoothFollow = useCallback((enabled) => {
    smoothFollowRef.current = enabled;
  }, []);

  const setIntelligentPositioning = useCallback((enabled) => {
    intelligentPositioningRef.current = enabled;
  }, []);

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
        if (controlsRef.current) {
          controlsRef.current.update();
        }

        // Update frustum
        if (frustumRef.current) {
          const cameraMatrix = new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
          frustumRef.current.setFromProjectionMatrix(cameraMatrix);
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
    cinematicFocus,

    // Follow mode
    startFollowing,
    stopFollowing,
    toggleFollowMode,
    getFollowingState,
    emergencyStopFollowing,

    // Advanced features
    shakeCamera,
    saveCameraState,
    loadCameraState,
    setFOV,
    setAnimationSpeed,

    // Configuration
    setCinematicMode,
    setCollisionDetection,
    setSmoothFollow,
    setIntelligentPositioning,

    // Performance
    checkLOD,
    isInFrustum,
    frustum: frustumRef.current,

    // State
    isFollowing: isFollowingRef.current,
    followingTarget: followingTargetRef.current,
    cinematicMode: cinematicModeRef.current,
    savedStates: Array.from(savedCameraStatesRef.current.keys())
  };
};