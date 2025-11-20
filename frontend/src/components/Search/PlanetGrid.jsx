import React, { useState, useCallback, useRef } from 'react';
import { useAppContext } from '../AppContext';
import styles from '../../styles/modules/PlanetGrid.module.css';

const PlanetGrid = ({
  planets,
  searchQuery,
  onPlanetSelect,
  isMobile,
}) => {
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const gridRef = useRef(null);
  const { setSelectedResultIndex } = useAppContext();

  // Handle keyboard navigation
  const handleKeyDown = useCallback((e) => {
    const totalPlanets = planets.length;
    if (totalPlanets === 0) return;

    let newIndex = highlightedIndex;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        newIndex = highlightedIndex + 1;
        if (newIndex >= totalPlanets) {
          newIndex = 0;
        }
        break;
      case 'ArrowUp':
        e.preventDefault();
        newIndex = highlightedIndex - 1;
        if (newIndex < 0) {
          newIndex = totalPlanets - 1;
        }
        break;
      case 'Enter':
        e.preventDefault();
        if (highlightedIndex >= 0 && highlightedIndex < totalPlanets) {
          const planet = planets[highlightedIndex];
          onPlanetSelect(planet, false);
        }
        return;
      default:
        return;
    }

    setHighlightedIndex(newIndex);
    setSelectedResultIndex(newIndex);

    // Ensure highlighted item is visible
    const highlightedElement = gridRef.current?.querySelector(`[data-index="${newIndex}"]`);
    if (highlightedElement) {
      highlightedElement.scrollIntoView({
        block: 'nearest',
        behavior: 'smooth'
      });
    }
  }, [highlightedIndex, planets, onPlanetSelect, setSelectedResultIndex]);

  // Highlight match text
  const highlightMatch = useCallback((text, query) => {
    if (!query) return text;

    const regex = new RegExp(`(${query})`, 'gi');
    return text.replace(regex, '<mark>$1</mark>');
  }, []);

  // Handle mouse enter
  const handleMouseEnter = useCallback((index) => {
    setHighlightedIndex(index);
    setSelectedResultIndex(index);
  }, [setSelectedResultIndex]);

  // Get planet type label
  const getPlanetTypeLabel = useCallback((type) => {
    const typeLabels = {
      'star': 'Star',
      'terrestrial': 'Rocky Planet',
      'gas giant': 'Gas Giant',
      'ice giant': 'Ice Giant',
      'unknown': 'Celestial Body'
    };
    return typeLabels[type.toLowerCase()] || 'Celestial Body';
  }, []);

  // Add keyboard event listener to grid
  React.useEffect(() => {
    const gridElement = gridRef.current;
    if (gridElement) {
      gridElement.addEventListener('keydown', handleKeyDown);
      return () => {
        gridElement.removeEventListener('keydown', handleKeyDown);
      };
    }
  }, [handleKeyDown]);

  if (planets.length === 0 && searchQuery) {
    return (
      <div className={styles.noResults}>
        <div className={styles.noResultsIcon}>🔍</div>
        <h3>No planets found</h3>
        <p>Try adjusting your search terms or use the filters above</p>
      </div>
    );
  }

  return (
    <div
      ref={gridRef}
      className={styles.planetGrid}
      role="listbox"
      aria-label="Search results"
    >
      {planets.map((planet, index) => (
        <div
          key={planet.id}
          data-index={index}
          className={`${styles.planetCard} ${highlightedIndex === index ? styles.highlighted : ''}`}
          onMouseDown={() => onPlanetSelect(planet, false)}
          onMouseEnter={() => handleMouseEnter(index)}
          role="option"
          aria-selected={highlightedIndex === index}
          tabIndex={-1}
        >
          <div className={styles.planetContent}>
            <div className={styles.planetIcon}>{planet.emoji}</div>
            <div className={styles.planetInfo}>
              <h4
                className={styles.planetName}
                dangerouslySetInnerHTML={{
                  __html: highlightMatch(planet.displayName, searchQuery)
                }}
              />
              <p className={styles.planetDescription}>{planet.description}</p>
              <div className={styles.planetMeta}>
                <span className={`${styles.planetTag} ${styles.typeTag}`}>
                  {getPlanetTypeLabel(planet.type)}
                </span>
                <span className={styles.planetTag}>{planet.distance}</span>
                <span className={styles.planetTag}>{planet.period}</span>
                {planet.tags && planet.tags.slice(0, isMobile ? 1 : 2).map((tag, tagIndex) => (
                  <span key={tagIndex} className={styles.planetTag}>
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
          <div className={styles.planetActions}>
            <button
              className={styles.actionButton}
              onClick={(e) => {
                e.stopPropagation();
                onPlanetSelect(planet, false);
              }}
              title="Focus on this planet"
              aria-label={`Focus on ${planet.displayName}`}
            >
              {isMobile ? '📍' : 'Focus'}
            </button>
            <button
              className={styles.actionButton}
              onClick={(e) => {
                e.stopPropagation();
                onPlanetSelect(planet, true);
              }}
              title="Follow this planet"
              aria-label={`Follow ${planet.displayName}`}
            >
              {isMobile ? '🎯' : 'Follow'}
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default PlanetGrid;