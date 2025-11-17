import * as THREE from 'three';

export class SolarSystem {
  constructor(scene) {
    this.scene = scene;
    this.planets = [];
    this.sun = null;
    this.showOrbits = true;
    this.showLabels = true;
    this.realisticScale = false;

    // Planet data with relative sizes and distances (scaled for visualization)
    this.planetData = {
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
  }

  async initialize() {
    await this.createSun();
    await this.createPlanets();
  }

  async createSun() {
    const sunGeometry = new THREE.SphereGeometry(5, 32, 32);
    const sunMaterial = new THREE.MeshBasicMaterial({
      color: 0xFFD700,
      emissive: 0xFFD700,
      emissiveIntensity: 1
    });

    this.sun = new THREE.Mesh(sunGeometry, sunMaterial);
    this.sun.userData = {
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
    this.sun.add(glow);

    this.scene.add(this.sun);
  }

  async createPlanets() {
    const textureLoader = new THREE.TextureLoader();

    for (const [key, data] of Object.entries(this.planetData)) {
      // Create planet mesh
      const radius = this.realisticScale ? data.radius * 0.5 : Math.max(data.radius * 0.3, 0.5);
      const geometry = new THREE.SphereGeometry(radius, 32, 32);

      let material;
      try {
        const texture = await this.loadTexture(textureLoader, data.texturePath);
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
        await this.addAtmosphere(planet);
      }

      // Add rings if specified
      if (data.hasRings) {
        await this.addRings(planet);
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
      const label = this.createLabel(data.name);
      label.position.set(0, radius + 1, 0);

      planet.add(label);

      this.planets.push({
        mesh: planet,
        orbitLine: orbitLine,
        label: label
      });

      this.scene.add(planet);
      this.scene.add(orbitLine);
    }
  }

  loadTexture(loader, path) {
    return new Promise((resolve, reject) => {
      loader.load(
        path,
        (texture) => resolve(texture),
        undefined,
        (error) => reject(error)
      );
    });
  }

  async addAtmosphere(planet) {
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
    planet.add(atmosphere);
  }

  async addRings(planet) {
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
    rings.rotation.x = Math.PI / 2;
    planet.add(rings);
  }

  createLabel(text) {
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

    return sprite;
  }

  update(deltaTime) {
    // Rotate sun
    if (this.sun) {
      this.sun.rotation.y += 0.01 * deltaTime;
    }

    // Update planets
    this.planets.forEach(planet => {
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
      label.visible = this.showLabels;
    });

    // Update orbit line visibility
    this.scene.children.forEach(child => {
      if (child.userData.isOrbit) {
        child.visible = this.showOrbits;
      }
    });
  }

  getPlanetMeshes() {
    return this.planets.map(p => p.mesh);
  }

  getPlanetByMesh(mesh) {
    const planet = this.planets.find(p => p.mesh === mesh);
    return planet ? planet.mesh.userData : null;
  }

  getPlanetByKey(key) {
    const planet = this.planets.find(p => p.mesh.userData.key === key);
    return planet ? planet.mesh : null;
  }

  getAllPlanets() {
    const allPlanets = [this.sun];
    this.planets.forEach(planet => {
      allPlanets.push(planet.mesh);
    });
    return allPlanets;
  }

  toggleOrbits(show) {
    this.showOrbits = show;
  }

  toggleLabels(show) {
    this.showLabels = show;
  }

  toggleRealisticScale(realistic) {
    this.realisticScale = realistic;
    // In a real implementation, you would recreate planets with new scale
  }
}