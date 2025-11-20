import React, { useEffect, useState } from 'react';
import { useAppContext } from '../AppContext';
import PlanetStats from './PlanetStats';
import OrbitalInfo from './OrbitalInfo';
import styles from '../../styles/modules/PlanetInfoPanel.module.css';

const PlanetInfoPanel = ({ solarSystem }) => {
  const [planetData, setPlanetData] = useState(null);
  const {
    selectedPlanet,
    showPlanetInfo,
    hidePlanetInfo,
  } = useAppContext();

  // Update planet data when selected planet changes
  useEffect(() => {
    if (selectedPlanet && solarSystem) {
      const data = getDetailedPlanetData(selectedPlanet, solarSystem);
      setPlanetData(data);
    } else {
      setPlanetData(null);
    }
  }, [selectedPlanet, solarSystem]);

  // Get detailed planet data
  const getDetailedPlanetData = (planet, solarSystem) => {
    if (!planet) return null;

    // Check if it's the sun
    if (planet.userData?.isSun || planet.name === 'Sun') {
      return {
        name: 'Sun',
        type: 'star',
        radius: '696,340 km',
        distance: 'Center of Solar System',
        orbitalPeriod: 'N/A',
        rotationPeriod: '25-35 Earth days',
        temperature: '5,778 K (surface)',
        mass: '1.989 × 10³⁰ kg',
        composition: 'Hydrogen (73%), Helium (25%)',
        emoji: '☀️',
        description: 'The Sun is the star at the center of our Solar System.',
        facts: [
          'Contains 99.86% of the Solar System\'s mass',
          'Core temperature reaches 15 million °C',
          'Light takes 8 minutes to reach Earth',
          'Produces energy through nuclear fusion'
        ]
      };
    }

    // For planets, use the planet data from solar system
    const planetKey = planet.name?.toLowerCase();
    let planetInfo = null;

    // Try to find the planet in solar system data
    if (solarSystem.planetData) {
      for (const [key, data] of Object.entries(solarSystem.planetData)) {
        if (data.name === planet.name || key === planetKey) {
          planetInfo = {
            name: data.name,
            type: getPlanetType(planetKey),
            radius: data.radius ? `${(data.radius * 6371).toFixed(0)} km` : 'Unknown',
            distance: data.distance ? `${(data.distance * 10).toFixed(1)} million km` : 'Unknown',
            orbitalPeriod: data.orbitalSpeed ? `${(365.25 / data.orbitalSpeed).toFixed(1)} Earth days` : 'Unknown',
            rotationPeriod: data.rotationSpeed ? `${(24 / Math.abs(data.rotationSpeed)).toFixed(1)} hours` : 'Unknown',
            temperature: getPlanetTemperature(planetKey),
            mass: getPlanetMass(planetKey),
            composition: getPlanetComposition(planetKey),
            emoji: getPlanetEmoji(planetKey),
            description: getPlanetDescription(planetKey),
            facts: getPlanetFacts(planetKey)
          };
          break;
        }
      }
    }

    return planetInfo || getDefaultPlanetData(planet);
  };

  // Helper functions for planet information
  const getPlanetType = (planetKey) => {
    const types = {
      mercury: 'terrestrial',
      venus: 'terrestrial',
      earth: 'terrestrial',
      mars: 'terrestrial',
      jupiter: 'gas giant',
      saturn: 'gas giant',
      uranus: 'ice giant',
      neptune: 'ice giant',
    };
    return types[planetKey] || 'unknown';
  };

  const getPlanetEmoji = (planetKey) => {
    const emojis = {
      mercury: '☿️',
      venus: '♀️',
      earth: '🌍',
      mars: '🔴',
      jupiter: '🟠',
      saturn: '🪐',
      uranus: '🔵',
      neptune: '🔷',
    };
    return emojis[planetKey] || '🪐';
  };

  const getPlanetDescription = (planetKey) => {
    const descriptions = {
      mercury: 'The smallest planet in our Solar System and the closest to the Sun.',
      venus: 'The hottest planet in our Solar System with a thick, toxic atmosphere.',
      earth: 'Our home planet, the only known planet with life.',
      mars: 'The Red Planet with the largest dust storms in the Solar System.',
      jupiter: 'The largest planet in our Solar System with a Great Red Spot storm.',
      saturn: 'Famous for its spectacular ring system made of ice and rock.',
      uranus: 'An ice giant tilted on its side, rotating almost perpendicular to its orbit.',
      neptune: 'The windiest planet with speeds reaching up to 2,100 km/h.',
    };
    return descriptions[planetKey] || 'A celestial body in our Solar System.';
  };

  const getPlanetTemperature = (planetKey) => {
    const temperatures = {
      mercury: '167°C (average)',
      venus: '464°C (surface)',
      earth: '15°C (average)',
      mars: '-65°C (average)',
      jupiter: '-108°C (cloud tops)',
      saturn: '-139°C (cloud tops)',
      uranus: '-197°C (cloud tops)',
      neptune: '-201°C (cloud tops)',
    };
    return temperatures[planetKey] || 'Unknown';
  };

  const getPlanetMass = (planetKey) => {
    const masses = {
      mercury: '3.301 × 10²³ kg',
      venus: '4.867 × 10²⁴ kg',
      earth: '5.972 × 10²⁴ kg',
      mars: '6.417 × 10²³ kg',
      jupiter: '1.898 × 10²⁷ kg',
      saturn: '5.683 × 10²⁶ kg',
      uranus: '8.681 × 10²⁵ kg',
      neptune: '1.024 × 10²⁶ kg',
    };
    return masses[planetKey] || 'Unknown';
  };

  const getPlanetComposition = (planetKey) => {
    const compositions = {
      mercury: 'Iron core (70%), Rocky mantle (30%)',
      venus: 'Rocky mantle, Iron core, Thick atmosphere',
      earth: 'Iron core (32%), Rocky mantle (68%), Nitrogen-Oxygen atmosphere',
      mars: 'Iron core, Rocky mantle, Thin atmosphere',
      jupiter: 'Hydrogen (90%), Helium (10%), Trace elements',
      saturn: 'Hydrogen (96%), Helium (3%), Trace elements',
      uranus: 'Water, Methane, Ammonia ices, Hydrogen, Helium',
      neptune: 'Water, Methane, Ammonia ices, Hydrogen, Helium',
    };
    return compositions[planetKey] || 'Unknown';
  };

  const getPlanetFacts = (planetKey) => {
    const facts = {
      mercury: [
        'One day on Mercury lasts 59 Earth days',
        'A year on Mercury is only 88 Earth days',
        'Mercury has no atmosphere',
        'Temperature ranges from -173°C to 427°C'
      ],
      venus: [
        'Rotates backwards compared to most planets',
        'A day on Venus is longer than its year',
        'Surface pressure is 90 times that of Earth',
        'Venus is often called Earth\'s "sister planet"'
      ],
      earth: [
        'The only planet not named after a god',
        'Earth\'s core is as hot as the Sun\'s surface',
        'Earth is the densest planet in the Solar System',
        '71% of Earth\'s surface is covered by water'
      ],
      mars: [
        'Has the largest volcano in the Solar System',
        'Mars has two small moons: Phobos and Deimos',
        'A day on Mars is about 24.6 hours',
        'Mars has polar ice caps made of water and CO₂'
      ],
      jupiter: [
        'The Great Red Spot is a storm larger than Earth',
        'Jupiter has at least 79 known moons',
        'Jupiter acts as a "vacuum cleaner" for the Solar System',
        'Jupiter\'s magnetic field is 14 times stronger than Earth\'s'
      ],
      saturn: [
        'Saturn\'s rings are made mostly of ice particles',
        'Saturn is less dense than water',
        'Has at least 82 known moons',
        'A year on Saturn lasts 29 Earth years'
      ],
      uranus: [
        'Rotates on its side at a 98-degree angle',
        'Has faint rings discovered in 1977',
        'Has 27 known moons',
        'Uranus appears blue-green due to methane in atmosphere'
      ],
      neptune: [
        'Neptune was discovered through mathematical predictions',
        'Has the fastest winds in the Solar System',
        'Neptune\'s largest moon, Triton, orbits backwards',
        'A year on Neptune lasts 165 Earth years'
      ],
    };
    return facts[planetKey] || ['Interesting facts about this celestial body.'];
  };

  const getDefaultPlanetData = (planet) => {
    return {
      name: planet.name || 'Unknown',
      type: 'unknown',
      radius: 'Unknown',
      distance: 'Unknown',
      orbitalPeriod: 'Unknown',
      rotationPeriod: 'Unknown',
      temperature: 'Unknown',
      mass: 'Unknown',
      composition: 'Unknown',
      emoji: '🪐',
      description: 'A celestial body in our Solar System.',
      facts: ['Interesting facts about this celestial body.']
    };
  };

  const handleClose = () => {
    hidePlanetInfo();
  };

  if (!showPlanetInfo || !planetData) {
    return null;
  }

  return (
    <div className={styles.planetInfoPanel} id="info-panel">
      <div className={styles.panelHeader}>
        <button
          className={styles.closeButton}
          onClick={handleClose}
          aria-label="Close planet information"
        >
          ✕
        </button>
      </div>

      <div className={styles.panelContent}>
        {/* Planet Header */}
        <div className={styles.planetHeader}>
          <div className={styles.planetIcon}>{planetData.emoji}</div>
          <h2 className={styles.planetName}>{planetData.name}</h2>
          <span className={`${styles.planetType} ${styles[planetData.type.replace(' ', '-')]}`}>
            {planetData.type.charAt(0).toUpperCase() + planetData.type.slice(1)}
          </span>
        </div>

        {/* Planet Description */}
        <p className={styles.planetDescription}>{planetData.description}</p>

        {/* Planet Stats */}
        <PlanetStats data={planetData} />

        {/* Orbital Information */}
        <OrbitalInfo data={planetData} />

        {/* Interesting Facts */}
        <div className={styles.factsSection}>
          <h3 className={styles.factsTitle}>Interesting Facts</h3>
          <ul className={styles.factsList}>
            {planetData.facts.map((fact, index) => (
              <li key={index} className={styles.factItem}>
                {fact}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default PlanetInfoPanel;