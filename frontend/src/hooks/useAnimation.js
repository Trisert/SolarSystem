import { useRef, useCallback, useEffect, useState } from 'react';
import * as THREE from 'three';

export const useAnimation = (
  scene,
  camera,
  renderer,
  clock,
  solarSystemUpdate,
  cameraControlsUpdate
) => {
  const animationIdRef = useRef(null);
  const isAnimatingRef = useRef(true);
  const animationSpeedRef = useRef(1.0);
  const lastFrameTimeRef = useRef(0);
  const frameCountRef = useRef(0);
  const fpsRef = useRef(0);
  const [fps, setFps] = useState(0);

  // Performance monitoring
  const performanceStatsRef = useRef({
    frameTime: 0,
    renderTime: 0,
    updateTime: 0,
    lastTime: 0
  });

  // Star field rotation update
  const updateStarField = useCallback(() => {
    if (!scene) return;

    scene.traverse((child) => {
      if (child.userData.isStarField) {
        child.rotation.y += 0.0001 * animationSpeedRef.current;
      }
    });
  }, [scene]);

  // Main animation loop
  const animate = useCallback(() => {
    if (!renderer || !scene || !camera || !clock) {
      return;
    }

    const now = performance.now();
    const deltaTime = clock.getDelta();

    // Performance monitoring
    if (performanceStatsRef.current.lastTime > 0) {
      const frameTime = now - performanceStatsRef.current.lastTime;
      performanceStatsRef.current.frameTime = frameTime;

      // Calculate FPS
      frameCountRef.current++;
      if (now - lastFrameTimeRef.current >= 1000) {
        fpsRef.current = Math.round(frameCountRef.current * 1000 / (now - lastFrameTimeRef.current));
        setFps(fpsRef.current);
        frameCountRef.current = 0;
        lastFrameTimeRef.current = now;
      }
    }
    performanceStatsRef.current.lastTime = now;

    // Update solar system
    const updateStart = performance.now();
    if (isAnimatingRef.current && solarSystemUpdate) {
      solarSystemUpdate(deltaTime * animationSpeedRef.current);
    }
    performanceStatsRef.current.updateTime = performance.now() - updateStart;

    // Update camera controls
    const controlsStart = performance.now();
    if (cameraControlsUpdate) {
      cameraControlsUpdate();
    }
    performanceStatsRef.current.renderTime = performance.now() - controlsStart;

    // Update star field
    updateStarField();

    // Render the scene
    renderer.render(scene, camera);

    // Continue animation loop
    animationIdRef.current = requestAnimationFrame(animate);
  }, [renderer, scene, camera, clock, solarSystemUpdate, cameraControlsUpdate, updateStarField]);

  // Start animation
  const startAnimation = useCallback(() => {
    if (!animationIdRef.current) {
      isAnimatingRef.current = true;
      animate();
    }
  }, [animate]);

  // Stop animation
  const stopAnimation = useCallback(() => {
    if (animationIdRef.current) {
      cancelAnimationFrame(animationIdRef.current);
      animationIdRef.current = null;
    }
  }, []);

  // Toggle animation
  const toggleAnimation = useCallback(() => {
    isAnimatingRef.current = !isAnimatingRef.current;
    return isAnimatingRef.current;
  }, []);

  // Set animation speed
  const setAnimationSpeed = useCallback((speed) => {
    animationSpeedRef.current = Math.max(0, parseFloat(speed));
  }, []);

  // Get current animation state
  const getAnimationState = useCallback(() => ({
    isAnimating: isAnimatingRef.current,
    animationSpeed: animationSpeedRef.current,
    fps: fpsRef.current,
    frameTime: performanceStatsRef.current.frameTime,
    updateTime: performanceStatsRef.current.updateTime,
    renderTime: performanceStatsRef.current.renderTime
  }), []);

  // Performance optimization: reduce quality on low FPS
  useEffect(() => {
    if (renderer && fps < 30 && fps > 0) {
      // Reduce pixel ratio for better performance
      const currentPixelRatio = renderer.getPixelRatio();
      if (currentPixelRatio > 1) {
        renderer.setPixelRatio(Math.max(1, currentPixelRatio * 0.8));
      }
    } else if (renderer && fps > 50) {
      // Restore quality
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    }
  }, [fps, renderer]);

  // Handle visibility change (pause when tab is not visible)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        // Page is hidden, pause animation to save resources
        wasAnimatingRef.current = isAnimatingRef.current;
        isAnimatingRef.current = false;
      } else {
        // Page is visible, resume animation if it was playing
        if (wasAnimatingRef.current !== undefined) {
          isAnimatingRef.current = wasAnimatingRef.current;
          wasAnimatingRef.current = undefined;
        }
      }
    };

    let wasAnimatingRef = { current: undefined };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  // Initialize animation when all dependencies are ready
  useEffect(() => {
    if (renderer && scene && camera && clock) {
      lastFrameTimeRef.current = performance.now();
      frameCountRef.current = 0;
      startAnimation();
    }

    return () => {
      stopAnimation();
    };
  }, [renderer, scene, camera, clock, startAnimation, stopAnimation]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopAnimation();
    };
  }, [stopAnimation]);

  return {
    // Animation control
    startAnimation,
    stopAnimation,
    toggleAnimation,
    setAnimationSpeed,

    // State
    isAnimating: isAnimatingRef.current,
    animationSpeed: animationSpeedRef.current,
    fps,
    performanceStats: performanceStatsRef.current,

    // Utilities
    getAnimationState
  };
};