import { useRef, useCallback, useEffect } from 'react';
import * as THREE from 'three';

export const useSolarSystem = (scene, showOrbits = true, showLabels = true, realisticScale = false) => {
  const planetsRef = useRef([]);
  const sunRef = useRef(null);
  const showOrbitsRef = useRef(showOrbits);
  const showLabelsRef = useRef(showLabels);
  const realisticScaleRef = useRef(realisticScale);

  // Planet data with relative sizes and distances (scaled for visualization)
  const planetData = {
    mercury: {
      name: 'Mercury',
      radius: 0.383,
      distance: 5.79,
      orbitalSpeed: 4.15,
      rotationSpeed: 0.03,
      color: 0x8C8C8C,
      texturePath: '/assets/textures/mercury.jpg'
    },
    venus: {
      name: 'Venus',
      radius: 0.949,
      distance: 10.82,
      orbitalSpeed: 1.62,
      rotationSpeed: -0.01,
      color: 0xFFC649,
      texturePath: '/assets/textures/venus.jpg'
    },
    earth: {
      name: 'Earth',
      radius: 1.0,
      distance: 14.96,
      orbitalSpeed: 1.0,
      rotationSpeed: 1.0,
      color: 0x2E7FFF,
      texturePath: '/assets/textures/earth.jpg',
      hasAtmosphere: true
    },
    mars: {
      name: 'Mars',
      radius: 0.532,
      distance: 22.79,
      orbitalSpeed: 0.53,
      rotationSpeed: 0.97,
      color: 0xCD5120,
      texturePath: '/assets/textures/mars.jpg'
    },
    jupiter: {
      name: 'Jupiter',
      radius: 11.21,
      distance: 77.85,
      orbitalSpeed: 0.08,
      rotationSpeed: 2.4,
      color: 0xC88B3A,
      texturePath: '/assets/textures/jupiter.jpg'
    },
    saturn: {
      name: 'Saturn',
      radius: 9.45,
      distance: 143.4,
      orbitalSpeed: 0.03,
      rotationSpeed: 2.2,
      color: 0xFAD5A5,
      texturePath: '/assets/textures/saturn.jpg',
      hasRings: true
    },
    uranus: {
      name: 'Uranus',
      radius: 4.01,
      distance: 287.1,
      orbitalSpeed: 0.01,
      rotationSpeed: -1.4,
      color: 0x4FD0E7,
      texturePath: '/assets/textures/uranus.jpg'
    },
    neptune: {
      name: 'Neptune',
      radius: 3.88,
      distance: 449.5,
      orbitalSpeed: 0.006,
      rotationSpeed: 1.5,
      color: 0x4B70DD,
      texturePath: '/assets/textures/neptune.jpg'
    }
  };

  const loadTexture = useCallback((loader, path) => {
    return new Promise((resolve, reject) => {
      loader.load(
        path,
        (texture) => resolve(texture),
        undefined,
        (error) => reject(error)
      );
    });
  }, []);

  const createLabel = useCallback((text) => {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    canvas.width = 256;
    canvas.height = 64;

    context.fillStyle = 'white';
    context.font = '24px Arial';
    context.textAlign = 'center';
    context.fillText(text, 128, 40);

    const texture = new THREE.CanvasTexture(canvas);
    const spriteMaterial = new THREE.SpriteMaterial({ map: texture });
    const sprite = new THREE.Sprite(spriteMaterial);
    sprite.scale.set(2, 0.5, 1);
    sprite.userData.isLabel = true;

    return sprite;
  }, []);

  const addAtmosphere = useCallback((planet) => {
    const atmosphereGeometry = new THREE.SphereGeometry(
      planet.userData.radius * 1.05, 32, 32
    );
    const atmosphereMaterial = new THREE.MeshBasicMaterial({
      color: 0x4A90E2,
      transparent: true,
      opacity: 0.2,
      side: THREE.BackSide
    });
    const atmosphere = new THREE.Mesh(atmosphereGeometry, atmosphereMaterial);
    atmosphere.userData.isAtmosphere = true;
    planet.add(atmosphere);
  }, []);

  const addRings = useCallback((planet) => {
    const ringGeometry = new THREE.RingGeometry(
      planet.userData.radius * 1.5,
      planet.userData.radius * 2.5,
      64
    );
    const ringMaterial = new THREE.MeshBasicMaterial({
      color: 0xC4A000,
      transparent: true,
      opacity: 0.7,
      side: THREE.DoubleSide
    });
    const rings = new THREE.Mesh(ringGeometry, ringMaterial);
    rings.userData.isRings = true;
    rings.rotation.x = Math.PI / 2;
    planet.add(rings);
  }, []);

  const createSun = useCallback(async () => {
    if (!scene) return null;

    const sunGeometry = new THREE.SphereGeometry(5, 32, 32);
    const sunMaterial = new THREE.MeshBasicMaterial({
      color: 0xFFD700,
      emissive: 0xFFD700,
      emissiveIntensity: 1
    });

    const sun = new THREE.Mesh(sunGeometry, sunMaterial);
    sun.userData = {
      name: 'Sun',
      radius: 5,
      isSun: true
    };

    // Add glow effect
    const glowGeometry = new THREE.SphereGeometry(5.5, 32, 32);
    const glowMaterial = new THREE.MeshBasicMaterial({
      color: 0xFFD700,
      transparent: true,
      opacity: 0.3
    });
    const glow = new THREE.Mesh(glowGeometry, glowMaterial);
    glow.userData.isGlow = true;
    sun.add(glow);

    sunRef.current = sun;
    scene.add(sun);

    return sun;
  }, [scene]);

  const createPlanets = useCallback(async () => {
    if (!scene) return;

    const textureLoader = new THREE.TextureLoader();
    const newPlanets = [];

    for (const [key, data] of Object.entries(planetData)) {
      // Create planet mesh
      const radius = realisticScaleRef.current ? data.radius * 0.5 : Math.max(data.radius * 0.3, 0.5);
      const geometry = new THREE.SphereGeometry(radius, 32, 32);

      let material;
      try {
        const texture = await loadTexture(textureLoader, data.texturePath);
        material = new THREE.MeshPhongMaterial({
          map: texture,
          shininess: data.name === 'Earth' ? 10 : 5
        });
      } catch (error) {
        console.warn(`Failed to load texture for ${data.name}, using color instead`);
        material = new THREE.MeshPhongMaterial({
          color: data.color,
          shininess: 5
        });
      }

      const planet = new THREE.Mesh(geometry, material);
      planet.userData = {
        name: data.name,
        radius: radius,
        distance: data.distance,
        orbitalSpeed: data.orbitalSpeed * 0.1,
        rotationSpeed: data.rotationSpeed * 0.5,
        angle: Math.random() * Math.PI * 2,
        rotationAngle: 0,
        key: key,
        data: data
      };

      planet.position.x = data.distance;
      planet.castShadow = true;
      planet.receiveShadow = true;

      // Add atmosphere if specified
      if (data.hasAtmosphere) {
        addAtmosphere(planet);
      }

      // Add rings if specified
      if (data.hasRings) {
        addRings(planet);
      }

      // Create orbit line
      const orbitPoints = [];
      for (let i = 0; i <= 64; i++) {
        const angle = (i / 64) * Math.PI * 2;
        orbitPoints.push(new THREE.Vector3(
          Math.cos(angle) * data.distance,
          0,
          Math.sin(angle) * data.distance
        ));
      }

      const orbitGeometry = new THREE.BufferGeometry().setFromPoints(orbitPoints);
      const orbitMaterial = new THREE.LineBasicMaterial({
        color: 0x404040,
        transparent: true,
        opacity: 0.3
      });
      const orbitLine = new THREE.Line(orbitGeometry, orbitMaterial);
      orbitLine.userData = { isOrbit: true, planetKey: key };

      // Create label
      const label = createLabel(data.name);
      label.position.set(0, radius + 1, 0);

      planet.add(label);

      newPlanets.push({
        mesh: planet,
        orbitLine: orbitLine,
        label: label
      });

      scene.add(planet);
      scene.add(orbitLine);
    }

    planetsRef.current = newPlanets;
  }, [scene, loadTexture, addAtmosphere, addRings, createLabel]);

  const initialize = useCallback(async () => {
    if (!scene) return;

    await createSun();
    await createPlanets();
  }, [scene, createSun, createPlanets]);

  const update = useCallback((deltaTime) => {
    // Rotate sun
    if (sunRef.current) {
      sunRef.current.rotation.y += 0.01 * deltaTime;
    }

    // Update planets
    planetsRef.current.forEach(planet => {
      const { mesh, orbitLine, label } = planet;
      const userData = mesh.userData;

      // Orbital motion
      userData.angle += userData.orbitalSpeed * deltaTime;
      mesh.position.x = Math.cos(userData.angle) * userData.distance;
      mesh.position.z = Math.sin(userData.angle) * userData.distance;

      // Planet rotation
      userData.rotationAngle += userData.rotationSpeed * deltaTime;
      mesh.rotation.y = userData.rotationAngle;

      // Update label visibility
      if (label) {
        label.visible = showLabelsRef.current;
      }
    });

    // Update orbit line visibility
    if (scene) {
      scene.children.forEach(child => {
        if (child.userData.isOrbit) {
          child.visible = showOrbitsRef.current;
        }
      });
    }
  }, [scene]);

  const getPlanetMeshes = useCallback(() => {
    return planetsRef.current.map(p => p.mesh);
  }, []);

  const getPlanetByMesh = useCallback((mesh) => {
    const planet = planetsRef.current.find(p => p.mesh === mesh);
    return planet ? planet.mesh.userData : null;
  }, []);

  const getPlanetByKey = useCallback((key) => {
    const planet = planetsRef.current.find(p => p.mesh.userData.key === key);
    return planet ? planet.mesh : null;
  }, []);

  const getAllPlanets = useCallback(() => {
    const allPlanets = [sunRef.current].filter(Boolean);
    planetsRef.current.forEach(planet => {
      allPlanets.push(planet.mesh);
    });
    return allPlanets;
  }, []);

  const setShowOrbits = useCallback((show) => {
    showOrbitsRef.current = show;
  }, []);

  const setShowLabels = useCallback((show) => {
    showLabelsRef.current = show;
  }, []);

  const setRealisticScale = useCallback((realistic) => {
    realisticScaleRef.current = realistic;
    // Note: In a production app, you would recreate planets with new scale
  }, []);

  // Update ref values when props change
  useEffect(() => {
    showOrbitsRef.current = showOrbits;
  }, [showOrbits]);

  useEffect(() => {
    showLabelsRef.current = showLabels;
  }, [showLabels]);

  useEffect(() => {
    realisticScaleRef.current = realisticScale;
  }, [realisticScale]);

  // Initialize when scene is available
  useEffect(() => {
    if (scene) {
      initialize();
    }
  }, [scene, initialize]);

  return {
    initialize,
    update,
    getPlanetMeshes,
    getPlanetByMesh,
    getPlanetByKey,
    getAllPlanets,
    setShowOrbits,
    setShowLabels,
    setRealisticScale,
    sun: sunRef.current,
    planets: planetsRef.current
  };
};