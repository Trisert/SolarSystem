import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useAppContext } from '../AppContext';
import FilterPills from './FilterPills';
import PlanetGrid from './PlanetGrid';
import styles from '../../styles/modules/SearchDropdown.module.css';

const SearchDropdown = ({
  isVisible,
  searchResults,
  planetData,
  searchQuery,
  solarSystem,
  cameraControls,
  clearSearch,
  hideSearchDropdown,
  showNotification,
  isMobile,
}) => {
  const dropdownRef = useRef(null);
  const backdropRef = useRef(null);
  const {
    activeFilter,
    setActiveFilter,
    setLastHoveredPlanet,
    setSelectedPlanet,
    setFollowing,
    setFollowTarget,
    showPlanetInfo,
  } = useAppContext();

  // Positioning state
  const [position, setPosition] = useState({});

  // Calculate optimal positioning for dropdown
  const calculateOptimalPosition = useCallback(() => {
    if (!dropdownRef.current) return {};

    const searchInput = document.getElementById('planet-search');
    if (!searchInput) return {};

    const searchRect = searchInput.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const viewportWidth = window.innerWidth;

    if (isMobile) {
      // Mobile: anchored positioning
      const availableHeightBelow = viewportHeight - searchRect.bottom - 20;
      const availableHeightAbove = searchRect.top - 20;

      let top, maxHeight;

      if (availableHeightBelow >= 200) {
        top = searchRect.bottom + 8;
        maxHeight = Math.min(availableHeightBelow, viewportHeight * 0.6);
      } else if (availableHeightAbove >= 200) {
        top = searchRect.top - 8;
        maxHeight = Math.min(availableHeightAbove, viewportHeight * 0.6);
      } else {
        top = searchRect.bottom + 8;
        maxHeight = Math.max(availableHeightBelow, 200);
      }

      return {
        position: 'absolute',
        left: Math.max(16, searchRect.left),
        top: top,
        width: Math.min(searchRect.width, viewportWidth - 32),
        maxWidth: viewportWidth - 32,
        maxHeight: maxHeight,
      };
    } else {
      // Desktop: centered modal (CSS handles positioning)
      return {
        position: 'fixed',
        left: '50%',
        top: '50%',
        transform: 'translate(-50%, -50%)',
        width: '90vw',
        maxWidth: '70vw',
        maxHeight: '80vh',
      };
    }
  }, [isMobile]);

  // Handle keyboard navigation
  const handleKeyDown = useCallback((e) => {
    if (!isVisible) return;

    switch (e.key) {
      case 'Escape':
        e.preventDefault();
        hideSearchDropdown();
        document.getElementById('planet-search')?.focus();
        break;
    }
  }, [isVisible, hideSearchDropdown]);

  // Handle click outside
  const handleClickOutside = useCallback((e) => {
    if (!dropdownRef.current?.contains(e.target) && !e.target.closest('#search-container')) {
      hideSearchDropdown();
    }
  }, [hideSearchDropdown]);

  // Handle backdrop click
  const handleBackdropClick = useCallback(() => {
    hideSearchDropdown();
  }, [hideSearchDropdown]);

  // Update positioning when mode changes
  useEffect(() => {
    if (isVisible) {
      const newPosition = calculateOptimalPosition();
      setPosition(newPosition);
    }
  }, [isVisible, isMobile, calculateOptimalPosition]);

  // Set up event listeners
  useEffect(() => {
    if (isVisible) {
      document.addEventListener('keydown', handleKeyDown);
      document.addEventListener('mousedown', handleClickOutside);

      // Focus trap
      if (dropdownRef.current) {
        const focusableElements = dropdownRef.current.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (focusableElements.length > 0) {
          focusableElements[0].focus();
        }
      }

      return () => {
        document.removeEventListener('keydown', handleKeyDown);
        document.removeEventListener('mousedown', handleClickOutside);
      };
    }
  }, [isVisible, handleKeyDown, handleClickOutside]);

  // Select planet (focus or follow)
  const selectPlanet = useCallback((planet, enableFollowMode = false) => {
    clearSearch();

    // Find the planet mesh
    let targetMesh = null;

    if (planet.id === 'sun') {
      targetMesh = solarSystem?.sun;
    } else if (solarSystem?.getPlanetByKey) {
      targetMesh = solarSystem.getPlanetByKey(planet.id);
    }

    if (targetMesh && cameraControls) {
      // Create planet object for focusOnPlanet
      const planetObject = {
        name: planet.displayName,
        position: targetMesh.position,
        userData: targetMesh.userData,
      };

      if (enableFollowMode) {
        // Start following the planet immediately
        const isFollowing = cameraControls.toggleFollowMode?.(planetObject);
        if (isFollowing) {
          setFollowing(isFollowing);
          setFollowTarget(planetObject);
          setLastHoveredPlanet(planetObject);
          showNotification(`Now following ${planet.displayName}`);
        } else {
          showNotification(`Started following ${planet.displayName}`);
        }
      } else {
        // Regular focus behavior
        cameraControls.focusOnPlanet?.(planetObject);
        setSelectedPlanet(planetObject);
        showPlanetInfo();
        showNotification(`Focusing on ${planet.displayName}`);
      }
    } else {
      showNotification(`Could not find ${planet.displayName}`, 3000, 'error');
    }
  }, [
    clearSearch,
    solarSystem,
    cameraControls,
    setFollowing,
    setFollowTarget,
    setLastHoveredPlanet,
    setSelectedPlanet,
    showPlanetInfo,
    showNotification,
  ]);

  // Handle filter changes
  const handleFilterChange = useCallback((filter) => {
    if (activeFilter === filter) {
      setActiveFilter(null);
    } else {
      setActiveFilter(filter);
    }
  }, [activeFilter, setActiveFilter]);

  // Show expand-on-focus content
  const showExpandOnFocusContent = !searchQuery.trim() && !activeFilter;

  if (!isVisible) return null;

  return (
    <>
      {/* Backdrop for desktop mode */}
      {!isMobile && (
        <div
          ref={backdropRef}
          className={`${styles.backdrop} ${isVisible ? styles.show : ''}`}
          onClick={handleBackdropClick}
          aria-hidden="true"
        />
      )}

      {/* Search Dropdown */}
      <div
        ref={dropdownRef}
        className={`${styles.searchDropdown} ${styles[isMobile ? 'mobile' : 'desktop']} ${isVisible ? styles.show : ''}`}
        style={position}
        role="dialog"
        aria-modal="true"
        aria-label="Planet Search"
      >
        <div className={styles.dropdownContent}>
          {/* Filter Pills */}
          <FilterPills
            activeFilter={activeFilter}
            onFilterChange={handleFilterChange}
            planetData={planetData}
            setSearchResults={(results) => { /* This will be handled by parent */ }}
            isMobile={isMobile}
          />

          {/* Search Results or All Planets */}
          {searchQuery.trim() || activeFilter ? (
            <PlanetGrid
              planets={searchResults}
              searchQuery={searchQuery}
              onPlanetSelect={selectPlanet}
              isMobile={isMobile}
            />
          ) : (
            <div className={styles.allPlanetsSection}>
              <h3 className={styles.sectionTitle}>All Celestial Bodies</h3>
              <div className={styles.planetGrid}>
                {planetData.map((planet) => (
                  <div
                    key={planet.id}
                    className={styles.planetCard}
                    onClick={() => selectPlanet(planet, false)}
                  >
                    <div className={styles.planetContent}>
                      <div className={styles.planetIcon}>{planet.emoji}</div>
                      <div className={styles.planetInfo}>
                        <h4 className={styles.planetName}>{planet.displayName}</h4>
                        <p className={styles.planetDescription}>{planet.description}</p>
                        <div className={styles.planetMeta}>
                          <span className={styles.planetTag}>{planet.distance}</span>
                          <span className={styles.planetTag}>{planet.period}</span>
                        </div>
                      </div>
                    </div>
                    <div className={styles.planetActions}>
                      <button
                        className={styles.actionButton}
                        onClick={(e) => {
                          e.stopPropagation();
                          selectPlanet(planet, false);
                        }}
                        title="Focus on this celestial body"
                      >
                        📍
                      </button>
                      <button
                        className={styles.actionButton}
                        onClick={(e) => {
                          e.stopPropagation();
                          selectPlanet(planet, true);
                        }}
                        title="Follow this celestial body"
                      >
                        🎯
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Search Hints */}
          <div className={styles.searchHints}>
            <p>
              Press <kbd>↑</kbd> <kbd>↓</kbd> to navigate • <kbd>Enter</kbd> to select • <kbd>Esc</kbd> to close
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default SearchDropdown;