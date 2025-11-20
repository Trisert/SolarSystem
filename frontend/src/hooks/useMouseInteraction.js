import { useRef, useCallback, useEffect } from 'react';
import * as THREE from 'three';

export const useMouseInteraction = (
  canvas,
  camera,
  solarSystem,
  onPlanetSelect,
  onPlanetInfoChange,
  onFollowChange
) => {
  const raycasterRef = useRef(new THREE.Raycaster());
  const mouseRef = useRef(new THREE.Vector2());
  const hoveredPlanetRef = useRef(null);

  const updateMousePosition = useCallback((clientX, clientY) => {
    mouseRef.current.x = (clientX / window.innerWidth) * 2 - 1;
    mouseRef.current.y = -(clientY / window.innerHeight) * 2 + 1;
  }, []);

  const checkPlanetHover = useCallback(() => {
    if (!camera || !solarSystem) return;

    raycasterRef.current.setFromCamera(mouseRef.current, camera);
    const planetMeshes = solarSystem.getPlanetMeshes();
    const intersects = raycasterRef.current.intersectObjects(planetMeshes);

    if (intersects.length > 0) {
      const planet = solarSystem.getPlanetByMesh(intersects[0].object);
      if (planet && planet !== hoveredPlanetRef.current) {
        hoveredPlanetRef.current = planet;
        if (canvas) {
          canvas.style.cursor = 'pointer';
        }

        if (onPlanetSelect) {
          onPlanetSelect(planet);
        }
        if (onPlanetInfoChange) {
          onPlanetInfoChange(true);
        }
      }
    } else {
      if (hoveredPlanetRef.current) {
        hoveredPlanetRef.current = null;
        if (canvas) {
          canvas.style.cursor = 'default';
        }

        if (onPlanetInfoChange) {
          onPlanetInfoChange(false);
        }
      }
    }
  }, [camera, solarSystem, canvas, onPlanetSelect, onPlanetInfoChange]);

  const checkPlanetClick = useCallback((event) => {
    if (!camera || !solarSystem) return;

    raycasterRef.current.setFromCamera(mouseRef.current, camera);
    const planetMeshes = solarSystem.getPlanetMeshes();
    const intersects = raycasterRef.current.intersectObjects(planetMeshes);

    if (intersects.length > 0) {
      const planet = solarSystem.getPlanetByMesh(intersects[0].object);
      if (planet) {
        if (event.shiftKey) {
          // Toggle follow mode with shift+click
          if (onFollowChange) {
            onFollowChange(planet);
          }
        } else {
          // Focus on planet with regular click
          if (onPlanetSelect) {
            onPlanetSelect(planet);
          }
        }
      }
    }
  }, [camera, solarSystem, onPlanetSelect, onFollowChange]);

  const handleMouseMove = useCallback((event) => {
    updateMousePosition(event.clientX, event.clientY);
    checkPlanetHover();
  }, [updateMousePosition, checkPlanetHover]);

  const handleMouseClick = useCallback((event) => {
    checkPlanetClick(event);
  }, [checkPlanetClick]);

  const handleTouchStart = useCallback((event) => {
    if (event.touches.length === 1) {
      const touch = event.touches[0];
      updateMousePosition(touch.clientX, touch.clientY);
    }
  }, [updateMousePosition]);

  const handleTouchMove = useCallback((event) => {
    if (event.touches.length === 1) {
      const touch = event.touches[0];
      updateMousePosition(touch.clientX, touch.clientY);
      checkPlanetHover();
    }
  }, [updateMousePosition, checkPlanetHover]);

  const handleTouchEnd = useCallback((event) => {
    checkPlanetClick(event);
  }, [checkPlanetClick]);

  // Get current hovered planet
  const getHoveredPlanet = useCallback(() => {
    return hoveredPlanetRef.current;
  }, []);

  // Clear hovered planet
  const clearHoveredPlanet = useCallback(() => {
    hoveredPlanetRef.current = null;
    if (canvas) {
      canvas.style.cursor = 'default';
    }
  }, [canvas]);

  // Add event listeners
  useEffect(() => {
    if (!canvas) return;

    const mouseMoveWrapper = (e) => handleMouseMove(e);
    const mouseClickWrapper = (e) => handleMouseClick(e);
    const touchStartWrapper = (e) => handleTouchStart(e);
    const touchMoveWrapper = (e) => handleTouchMove(e);
    const touchEndWrapper = (e) => handleTouchEnd(e);

    canvas.addEventListener('mousemove', mouseMoveWrapper);
    canvas.addEventListener('click', mouseClickWrapper);
    canvas.addEventListener('touchstart', touchStartWrapper);
    canvas.addEventListener('touchmove', touchMoveWrapper);
    canvas.addEventListener('touchend', touchEndWrapper);

    return () => {
      canvas.removeEventListener('mousemove', mouseMoveWrapper);
      canvas.removeEventListener('click', mouseClickWrapper);
      canvas.removeEventListener('touchstart', touchStartWrapper);
      canvas.removeEventListener('touchmove', touchMoveWrapper);
      canvas.removeEventListener('touchend', touchEndWrapper);
      clearHoveredPlanet();
    };
  }, [
    canvas,
    handleMouseMove,
    handleMouseClick,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
    clearHoveredPlanet
  ]);

  return {
    hoveredPlanet: hoveredPlanetRef.current,
    getHoveredPlanet,
    clearHoveredPlanet
  };
};