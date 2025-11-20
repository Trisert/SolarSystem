import { useRef, useCallback, useEffect, useState } from 'react';
import * as THREE from 'three';

export const useAdvancedInteractions = (
  scene,
  camera,
  canvas,
  solarSystem,
  onPlanetSelect,
  onPlanetInfoChange,
  onMultiSelect,
  notificationSystem
) => {
  // Interaction state
  const [selectedPlanets, setSelectedPlanets] = useState(new Set());
  const [hoveredPlanet, setHoveredPlanet] = useState(null);
  const [selectionMode, setSelectionMode] = useState('single'); // 'single', 'multiple', 'area'
  const [highlightedPlanets, setHighlightedPlanets] = useState(new Set());
  const [interactionMode, setInteractionMode] = useState('normal'); // 'normal', 'measure', 'compare'
  const [areaSelection, setAreaSelection] = useState(null);
  const [measurementPoints, setMeasurementPoints] = useState([]);
  const [planetTrails, setPlanetTrails] = useState(new Map());

  // Interaction refs
  const raycasterRef = useRef(new THREE.Raycaster());
  const mouseRef = useRef(new THREE.Vector2());
  const selectionBoxRef = useRef(null);
  const measurementLineRef = useRef(null);
  const originalMaterialsRef = useRef(new Map());
  const highlightMaterialRef = useRef(null);
  const comparisonDataRef = useRef(new Map());

  // Configuration
  const configRef = useRef({
    enableHighlighting: true,
    enableOutlines: true,
    enableGlow: true,
    enableSelectionBox: true,
    enableMeasurement: true,
    enableComparison: true,
    enableTrails: true,
    highlightColor: 0x00ff00,
    outlineColor: 0xffffff,
    glowColor: 0x00ffff,
    selectionBoxColor: 0xffff00,
    measurementColor: 0xff00ff,
    trailColor: 0x0088ff,
    trailOpacity: 0.6,
    highlightIntensity: 1.5,
    outlineWidth: 2,
    glowStrength: 2.0,
    maxTrailLength: 100,
    selectionThreshold: 0.1
  });

  // Initialize highlight materials
  useEffect(() => {
    if (!highlightMaterialRef.current) {
      highlightMaterialRef.current = new THREE.MeshBasicMaterial({
        color: configRef.current.highlightColor,
        transparent: true,
        opacity: 0.3,
        emissive: configRef.current.highlightColor,
        emissiveIntensity: 0.5
      });
    }
  }, []);

  // Update mouse position for raycasting
  const updateMousePosition = useCallback((clientX, clientY) => {
    const rect = canvas?.getBoundingClientRect();
    if (!rect) return;

    mouseRef.current.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    mouseRef.current.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  }, [canvas]);

  // Perform raycasting to find planets
  const raycastPlanets = useCallback(() => {
    if (!camera || !solarSystem) return { planets: [], intersections: [] };

    raycasterRef.current.setFromCamera(mouseRef.current, camera);
    const planetMeshes = solarSystem.getPlanetMeshes?.() || [];
    const intersections = raycasterRef.current.intersectObjects(planetMeshes);

    const planets = intersections.map(intersection => {
      const planet = solarSystem.getPlanetByMesh?.(intersection.object);
      return {
        planet,
        intersection,
        distance: intersection.distance,
        point: intersection.point,
        face: intersection.face
      };
    }).filter(item => item.planet);

    return { planets, intersections };
  }, [camera, solarSystem]);

  // Highlight planet with various effects
  const highlightPlanet = useCallback((planet, intensity = 1.0) => {
    if (!planet || !planet.mesh || !configRef.current.enableHighlighting) return;

    const mesh = planet.mesh;
    const planetId = planet.id || planet.name;

    // Store original material if not already stored
    if (!originalMaterialsRef.current.has(planetId)) {
      originalMaterialsRef.current.set(planetId, mesh.material);
    }

    // Create highlight effect
    if (configRef.current.enableGlow) {
      const highlightMaterial = highlightMaterialRef.current.clone();
      highlightMaterial.opacity = 0.3 * intensity;
      highlightMaterial.emissiveIntensity = 0.5 * intensity;

      // Apply emission to original material
      if (mesh.material && mesh.material.emissive) {
        mesh.material.emissive.setHex(configRef.current.glowColor);
        mesh.material.emissiveIntensity = configRef.current.glowStrength * intensity;
      }
    }

    // Add outline effect
    if (configRef.current.enableOutlines) {
      mesh.userData.outline = true;
      mesh.userData.outlineColor = configRef.current.outlineColor;
      mesh.userData.outlineWidth = configRef.current.outlineWidth;
    }

    setHighlightedPlanets(prev => new Set(prev).add(planetId));
  }, []);

  // Remove highlight from planet
  const unhighlightPlanet = useCallback((planet) => {
    if (!planet || !planet.mesh) return;

    const mesh = planet.mesh;
    const planetId = planet.id || planet.name;

    // Restore original material
    if (originalMaterialsRef.current.has(planetId)) {
      const originalMaterial = originalMaterialsRef.current.get(planetId);
      if (mesh.material !== originalMaterial) {
        mesh.material = originalMaterial;
      }
    }

    // Remove outline
    mesh.userData.outline = false;
    delete mesh.userData.outlineColor;
    delete mesh.userData.outlineWidth;

    // Reset emission
    if (mesh.material && mesh.material.emissive) {
      mesh.material.emissive.setHex(0x000000);
      mesh.material.emissiveIntensity = 0;
    }

    setHighlightedPlanets(prev => {
      const newSet = new Set(prev);
      newSet.delete(planetId);
      return newSet;
    });
  }, []);

  // Select planet with visual feedback
  const selectPlanet = useCallback((planet, multiSelect = false) => {
    if (!planet) return;

    const planetId = planet.id || planet.name;

    if (selectionMode === 'single' || !multiSelect) {
      // Clear previous selection
      selectedPlanets.forEach(id => {
        const selectedPlanet = solarSystem.getPlanetById?.(id) || solarSystem.getPlanetByKey?.(id);
        if (selectedPlanet) {
          unhighlightPlanet(selectedPlanet);
        }
      });
      setSelectedPlanets(new Set([planetId]));
    } else {
      // Toggle selection in multi-select mode
      setSelectedPlanets(prev => {
        const newSet = new Set(prev);
        if (newSet.has(planetId)) {
          newSet.delete(planetId);
          unhighlightPlanet(planet);
        } else {
          newSet.add(planetId);
          highlightPlanet(planet, 1.2); // Stronger highlight for selected
        }
        return newSet;
      });
    }

    // Enhanced selection effect
    highlightPlanet(planet, 1.5);

    // Start planet trail
    if (configRef.current.enableTrails && !planetTrails.has(planetId)) {
      startPlanetTrail(planet);
    }

    // Show notification
    if (notificationSystem) {
      notificationSystem.trackProgress('planet_viewed', { planet });
    }

    // Callbacks
    if (onPlanetSelect) {
      onPlanetSelect(planet);
    }
    if (onMultiSelect && selectionMode === 'multiple') {
      onMultiSelect(Array.from(selectedPlanets));
    }
  }, [selectedPlanets, selectionMode, solarSystem, highlightPlanet, unhighlightPlanet, onPlanetSelect, onMultiSelect, notificationSystem]);

  // Start planet trail visualization
  const startPlanetTrail = useCallback((planet) => {
    if (!planet || !planet.position) return;

    const planetId = planet.id || planet.name;
    const trail = [];

    setPlanetTrails(prev => new Map(prev).set(planetId, trail));

    // Update trail periodically
    const updateTrail = setInterval(() => {
      if (!planet.position) {
        clearInterval(updateTrail);
        return;
      }

      trail.push(planet.position.clone());

      // Limit trail length
      if (trail.length > configRef.current.maxTrailLength) {
        trail.shift();
      }

      setPlanetTrails(prev => new Map(prev).set(planetId, [...trail]));
    }, 100); // Update every 100ms

    // Store interval ID for cleanup
    planet.userData.trailInterval = updateTrail;
  }, []);

  // Stop planet trail
  const stopPlanetTrail = useCallback((planet) => {
    if (!planet) return;

    const planetId = planet.id || planet.name;

    if (planet.userData.trailInterval) {
      clearInterval(planet.userData.trailInterval);
      delete planet.userData.trailInterval;
    }

    setPlanetTrails(prev => {
      const newMap = new Map(prev);
      newMap.delete(planetId);
      return newMap;
    });
  }, []);

  // Create measurement between two points
  const createMeasurement = useCallback((point1, point2) => {
    if (!configRef.current.enableMeasurement || !scene) return;

    // Remove existing measurement line
    if (measurementLineRef.current) {
      scene.remove(measurementLineRef.current);
    }

    // Create line geometry
    const geometry = new THREE.BufferGeometry().setFromPoints([point1, point2]);
    const material = new THREE.LineBasicMaterial({
      color: configRef.current.measurementColor,
      linewidth: 2,
      transparent: true,
      opacity: 0.8
    });

    const line = new THREE.Line(geometry, material);
    measurementLineRef.current = line;
    scene.add(line);

    // Calculate distance
    const distance = point1.distanceTo(point2);
    const distanceKm = (distance * 1000).toFixed(0); // Assuming units are in thousands of km

    if (notificationSystem) {
      notificationSystem.info(`Distance: ${distanceKm.toLocaleString()} km`, {
        duration: 3000,
        icon: '📏'
      });
    }

    return distance;
  }, [scene, notificationSystem]);

  // Clear measurement
  const clearMeasurement = useCallback(() => {
    if (measurementLineRef.current && scene) {
      scene.remove(measurementLineRef.current);
      measurementLineRef.current = null;
    }
    setMeasurementPoints([]);
  }, [scene]);

  // Compare planets
  const comparePlanets = useCallback((planets) => {
    if (!planets || planets.length < 2 || !configRef.current.enableComparison) return;

    const comparison = planets.map(planet => ({
      name: planet.name,
      radius: planet.radius || 0,
      distance: planet.distance || 0,
      mass: planet.mass || 0,
      temperature: planet.temperature || 0
    }));

    comparisonDataRef.current.set('current', comparison);

    if (notificationSystem) {
      notificationSystem.info(`Comparing ${planets.length} planets`, {
        duration: 4000,
        icon: '🔍'
      });
    }
  }, [notificationSystem]);

  // Handle area selection
  const startAreaSelection = useCallback((startPoint) => {
    if (!configRef.current.enableSelectionBox) return;

    setAreaSelection({
      start: startPoint,
      end: startPoint,
      active: true
    });
  }, []);

  const updateAreaSelection = useCallback((currentPoint) => {
    if (!areaSelection || !areaSelection.active) return;

    setAreaSelection(prev => ({
      ...prev,
      end: currentPoint
    }));
  }, [areaSelection]);

  const completeAreaSelection = useCallback(() => {
    if (!areaSelection || !areaSelection.active) return;

    // Select planets within the area
    const planetsInArea = getPlanetsInArea(areaSelection.start, areaSelection.end);

    if (selectionMode === 'multiple') {
      planetsInArea.forEach(planet => {
        selectPlanet(planet, true);
      });
    }

    // Clear area selection
    setAreaSelection(null);
  }, [areaSelection, selectionMode, selectPlanet]);

  // Get planets within selection area
  const getPlanetsInArea = useCallback((startPoint, endPoint) => {
    if (!solarSystem || !camera) return [];

    const planetMeshes = solarSystem.getPlanetMeshes?.() || [];
    const selectedPlanets = [];

    planetMeshes.forEach(mesh => {
      // Project mesh position to screen space
      const vector = mesh.position.clone();
      vector.project(camera);

      const screenX = (vector.x * 0.5 + 0.5) * canvas.width;
      const screenY = (vector.y * -0.5 + 0.5) * canvas.height;

      // Check if within selection rectangle
      const minX = Math.min(startPoint.x, endPoint.x);
      const maxX = Math.max(startPoint.x, endPoint.x);
      const minY = Math.min(startPoint.y, endPoint.y);
      const maxY = Math.max(startPoint.y, endPoint.y);

      if (screenX >= minX && screenX <= maxX && screenY >= minY && screenY <= maxY) {
        const planet = solarSystem.getPlanetByMesh?.(mesh);
        if (planet) {
          selectedPlanets.push(planet);
        }
      }
    });

    return selectedPlanets;
  }, [solarSystem, camera, canvas]);

  // Mouse event handlers
  const handleMouseMove = useCallback((event) => {
    updateMousePosition(event.clientX, event.clientY);

    // Update area selection
    if (areaSelection && areaSelection.active) {
      updateAreaSelection({ x: event.clientX, y: event.clientY });
    }

    // Check for planet hover
    const { planets } = raycastPlanets();
    const newHoveredPlanet = planets.length > 0 ? planets[0].planet : null;

    if (newHoveredPlanet !== hoveredPlanet) {
      // Unhighlight previous planet
      if (hoveredPlanet && !selectedPlanets.has(hoveredPlanet.id || hoveredPlanet.name)) {
        unhighlightPlanet(hoveredPlanet);
      }

      // Highlight new planet
      if (newHoveredPlanet && !selectedPlanets.has(newHoveredPlanet.id || newHoveredPlanet.name)) {
        highlightPlanet(newHoveredPlanet, 0.8);
      }

      setHoveredPlanet(newHoveredPlanet);

      // Update cursor
      if (canvas) {
        canvas.style.cursor = newHoveredPlanet ? 'pointer' : 'default';
      }

      // Callback
      if (onPlanetInfoChange) {
        onPlanetInfoChange(!!newHoveredPlanet);
      }
    }
  }, [updateMousePosition, areaSelection, updateAreaSelection, raycastPlanets, hoveredPlanet, selectedPlanets, highlightPlanet, unhighlightPlanet, canvas, onPlanetInfoChange]);

  const handleMouseDown = useCallback((event) => {
    const { planets } = raycastPlanets();

    if (event.button === 0) { // Left click
      if (event.shiftKey && selectionMode === 'multiple') {
        // Start area selection
        startAreaSelection({ x: event.clientX, y: event.clientY });
      } else if (planets.length > 0) {
        // Select planet
        const planet = planets[0].planet;
        selectPlanet(planet, event.ctrlKey || event.metaKey);
      }
    } else if (event.button === 2) { // Right click
      // Start measurement
      if (interactionMode === 'measure' && planets.length > 0) {
        const point = planets[0].point;
        const newPoints = [...measurementPoints, point];

        if (newPoints.length === 2) {
          createMeasurement(newPoints[0], newPoints[1]);
          setMeasurementPoints([]);
        } else {
          setMeasurementPoints(newPoints);
        }
      }
    }
  }, [raycastPlanets, selectionMode, interactionMode, measurementPoints, startAreaSelection, selectPlanet, createMeasurement]);

  const handleMouseUp = useCallback((event) => {
    if (areaSelection && areaSelection.active) {
      completeAreaSelection();
    }
  }, [areaSelection, completeAreaSelection]);

  // Configuration methods
  const setInteractionConfig = useCallback((newConfig) => {
    configRef.current = { ...configRef.current, ...newConfig };
  }, []);

  const updateSelectionMode = useCallback((mode) => {
    setSelectionMode(mode);

    // Clear selection when changing modes
    if (mode === 'single') {
      selectedPlanets.forEach(id => {
        const planet = solarSystem.getPlanetById?.(id) || solarSystem.getPlanetByKey?.(id);
        if (planet) {
          unhighlightPlanet(planet);
        }
      });
      setSelectedPlanets(new Set());
    }
  }, [selectedPlanets, solarSystem, unhighlightPlanet]);

  const updateInteractionMode = useCallback((mode) => {
    setInteractionMode(mode);
    clearMeasurement();
    setAreaSelection(null);
  }, [clearMeasurement]);

  // Clear all selections
  const clearSelection = useCallback(() => {
    selectedPlanets.forEach(id => {
      const planet = solarSystem.getPlanetById?.(id) || solarSystem.getPlanetByKey?.(id);
      if (planet) {
        unhighlightPlanet(planet);
        stopPlanetTrail(planet);
      }
    });
    setSelectedPlanets(new Set());
    setHighlightedPlanets(new Set());
    clearMeasurement();
    setAreaSelection(null);
    setMeasurementPoints([]);
  }, [selectedPlanets, solarSystem, unhighlightPlanet, stopPlanetTrail, clearMeasurement]);

  // Get interaction state
  const getInteractionState = useCallback(() => ({
    selectedPlanets: Array.from(selectedPlanets),
    hoveredPlanet,
    selectionMode,
    interactionMode,
    highlightedPlanets: Array.from(highlightedPlanets),
    areaSelection,
    measurementPoints: measurementPoints.length,
    planetTrails: Array.from(planetTrails.keys()),
    comparisonData: comparisonDataRef.current.get('current')
  }), [selectedPlanets, hoveredPlanet, selectionMode, interactionMode, highlightedPlanets, areaSelection, measurementPoints.length, planetTrails]);

  // Add event listeners
  useEffect(() => {
    if (!canvas) return;

    const mouseMoveWrapper = (e) => handleMouseMove(e);
    const mouseDownWrapper = (e) => handleMouseDown(e);
    const mouseUpWrapper = (e) => handleMouseUp(e);
    const contextMenuWrapper = (e) => e.preventDefault(); // Prevent context menu

    canvas.addEventListener('mousemove', mouseMoveWrapper);
    canvas.addEventListener('mousedown', mouseDownWrapper);
    canvas.addEventListener('mouseup', mouseUpWrapper);
    canvas.addEventListener('contextmenu', contextMenuWrapper);

    return () => {
      canvas.removeEventListener('mousemove', mouseMoveWrapper);
      canvas.removeEventListener('mousedown', mouseDownWrapper);
      canvas.removeEventListener('mouseup', mouseUpWrapper);
      canvas.removeEventListener('contextmenu', contextMenuWrapper);

      // Cleanup
      clearSelection();
    };
  }, [canvas, handleMouseMove, handleMouseDown, handleMouseUp, clearSelection]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      // Clear all trails
      planetTrails.forEach((trail, planetId) => {
        const planet = solarSystem.getPlanetById?.(planetId) || solarSystem.getPlanetByKey?.(planetId);
        if (planet) {
          stopPlanetTrail(planet);
        }
      });

      // Remove measurement line
      if (measurementLineRef.current && scene) {
        scene.remove(measurementLineRef.current);
      }
    };
  }, [solarSystem, planetTrails, stopPlanetTrail, scene]);

  return {
    // State
    selectedPlanets: Array.from(selectedPlanets),
    hoveredPlanet,
    selectionMode,
    interactionMode,
    highlightedPlanets: Array.from(highlightedPlanets),
    areaSelection,
    measurementPoints,
    planetTrails: Object.fromEntries(planetTrails),

    // Actions
    selectPlanet,
    highlightPlanet,
    unhighlightPlanet,
    clearSelection,

    // Modes
    setSelectionMode: updateSelectionMode,
    setInteractionMode: updateInteractionMode,
    setInteractionConfig,

    // Special features
    startPlanetTrail,
    stopPlanetTrail,
    createMeasurement,
    clearMeasurement,
    comparePlanets,
    startAreaSelection,

    // State getters
    getInteractionState,
    getSelectedPlanets: () => Array.from(selectedPlanets).map(id =>
      solarSystem.getPlanetById?.(id) || solarSystem.getPlanetByKey?.(id)
    ).filter(Boolean),

    // Utilities
    raycastPlanets,
    getPlanetsInArea
  };
};