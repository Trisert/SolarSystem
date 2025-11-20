import React, { useRef, useEffect, useCallback, useState } from 'react';
import { useAppContext } from '../AppContext';
import SearchDropdown from './SearchDropdown';
import styles from '../../styles/modules/SearchContainer.module.css';

const SearchContainer = ({ solarSystem, cameraControls }) => {
  const searchInputRef = useRef(null);
  const containerRef = useRef(null);
  const {
    searchQuery,
    searchResults,
    showSearchDropdown,
    setSearchQuery,
    setSearchResults,
    showSearchDropdown: showDropdown,
    hideSearchDropdown,
    clearSearch,
    showNotification,
    isMobile,
    setCurrentMode,
  } = useAppContext();

  // Planet data for search (similar to original SearchManager)
  const [planetData, setPlanetData] = useState([]);

  // Initialize planet data
  useEffect(() => {
    if (solarSystem) {
      const data = getPlanetSearchData(solarSystem);
      setPlanetData(data);
    }
  }, [solarSystem]);

  // Update viewport mode
  useEffect(() => {
    const updateViewportMode = () => {
      const viewportWidth = window.innerWidth;
      const newIsMobile = viewportWidth < 768;
      const newMode = newIsMobile ? 'mobile' : 'desktop';

      setCurrentMode(newMode);
    };

    updateViewportMode();

    // Add resize listener with debouncing
    let resizeTimeout;
    const handleResize = () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(updateViewportMode, 100);
    };

    window.addEventListener('resize', handleResize);

    // Handle orientation change for mobile
    window.addEventListener('orientationchange', () => {
      setTimeout(updateViewportMode, 200);
    });

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', updateViewportMode);
    };
  }, [setCurrentMode]);

  // Get planet search data
  const getPlanetSearchData = useCallback((solarSystem) => {
    const planets = [];

    // Add Sun
    planets.push({
      id: 'sun',
      name: 'Sun',
      displayName: 'Sun',
      emoji: '☀️',
      keywords: ['sun', 'star', 'center'],
      description: 'The center of our solar system',
      distance: '0 AU',
      period: 'N/A',
      type: 'star',
      tags: ['star', 'center'],
      filters: ['closest'],
    });

    // Add planets from solar system
    if (solarSystem.planetData) {
      for (const [key, data] of Object.entries(solarSystem.planetData)) {
        const planetInfo = getDetailedPlanetInfo(key, data);
        planets.push({
          id: key,
          name: data.name,
          displayName: data.name,
          emoji: planetInfo.emoji,
          keywords: [key.toLowerCase(), data.name.toLowerCase(), ...planetInfo.keywords],
          description: planetInfo.description,
          distance: planetInfo.distance,
          period: planetInfo.period,
          type: planetInfo.type,
          tags: planetInfo.tags,
          filters: planetInfo.filters,
        });
      }
    }

    return planets;
  }, []);

  // Get detailed planet info
  const getDetailedPlanetInfo = useCallback((key, data) => {
    const planetDetails = {
      'mercury': {
        emoji: '☿️',
        keywords: ['closest', 'small', 'rocky', 'terrestrial'],
        description: 'Closest planet to the Sun',
        distance: '0.39 AU',
        period: '88 days',
        type: 'terrestrial',
        tags: ['Rocky', 'Closest'],
        filters: ['closest', 'habitable']
      },
      'venus': {
        emoji: '♀️',
        keywords: ['hottest', 'earth-size', 'rocky', 'terrestrial'],
        description: 'Hottest planet in our solar system',
        distance: '0.72 AU',
        period: '225 days',
        type: 'terrestrial',
        tags: ['Rocky', 'Hottest'],
        filters: ['closest', 'habitable']
      },
      'earth': {
        emoji: '🌍',
        keywords: ['home', 'life', 'blue', 'habitable', 'rocky', 'terrestrial'],
        description: 'Our home planet with life',
        distance: '1.0 AU',
        period: '365 days',
        type: 'terrestrial',
        tags: ['Habitable', 'Life'],
        filters: ['habitable', 'closest']
      },
      'mars': {
        emoji: '🔴',
        keywords: ['red', 'desert', 'rocky', 'terrestrial', 'dwarf candidate'],
        description: 'The Red Planet with polar ice caps',
        distance: '1.52 AU',
        period: '687 days',
        type: 'terrestrial',
        tags: ['Red Planet', 'Rocky'],
        filters: ['closest', 'habitable']
      },
      'jupiter': {
        emoji: '🟠',
        keywords: ['largest', 'gas giant', 'storm', 'red spot', 'bands'],
        description: 'Largest planet with the Great Red Spot',
        distance: '5.2 AU',
        period: '12 years',
        type: 'gas giant',
        tags: ['Largest', 'Gas Giant'],
        filters: ['largest', 'rings']
      },
      'saturn': {
        emoji: '🪐',
        keywords: ['rings', 'gas giant', 'beautiful', 'system'],
        description: 'Famous for its spectacular ring system',
        distance: '9.5 AU',
        period: '29 years',
        type: 'gas giant',
        tags: ['Rings', 'Gas Giant'],
        filters: ['largest', 'rings']
      },
      'uranus': {
        emoji: '🔵',
        keywords: ['tilted', 'ice giant', 'cold', 'blue-green'],
        description: 'Tilted on its side, an ice giant',
        distance: '19.2 AU',
        period: '84 years',
        type: 'ice giant',
        tags: ['Ice Giant', 'Tilted'],
        filters: ['rings']
      },
      'neptune': {
        emoji: '🔷',
        keywords: ['windiest', 'ice giant', 'deep blue', 'cold'],
        description: 'Windiest planet in our solar system',
        distance: '30.0 AU',
        period: '165 years',
        type: 'ice giant',
        tags: ['Windiest', 'Ice Giant'],
        filters: ['rings']
      }
    };

    return planetDetails[key.toLowerCase()] || {
      emoji: '🪐',
      keywords: ['planet'],
      description: 'Planet in our solar system',
      distance: 'Unknown',
      period: 'Unknown',
      type: 'unknown',
      tags: ['Planet'],
      filters: []
    };
  }, []);

  // Perform search with debouncing
  const performSearch = useCallback((query) => {
    const trimmedQuery = query.trim().toLowerCase();

    if (!trimmedQuery) {
      setSearchResults([]);
      return;
    }

    // Search for matching planets
    const results = planetData.filter(planet => {
      const searchTerms = [
        planet.name.toLowerCase(),
        planet.displayName.toLowerCase(),
        ...planet.keywords
      ];

      return searchTerms.some(term => term.includes(trimmedQuery));
    });

    setSearchResults(results);
  }, [planetData, setSearchResults]);

  // Handle search input changes
  const handleSearchInput = useCallback((e) => {
    const value = e.target.value;
    setSearchQuery(value);

    // Debounce search
    if (searchInputRef.current) {
      clearTimeout(searchInputRef.current.searchTimeout);
      searchInputRef.current.searchTimeout = setTimeout(() => {
        performSearch(value);
      }, 150);
    }
  }, [setSearchQuery, performSearch]);

  // Handle focus
  const handleFocus = useCallback(() => {
    showDropdown();
    if (searchQuery.trim()) {
      performSearch(searchQuery);
    }
  }, [showDropdown, searchQuery, performSearch]);

  // Handle blur
  const handleBlur = useCallback(() => {
    // Delay hiding to allow clicking on suggestions
    setTimeout(() => {
      hideSearchDropdown();
    }, 150);
  }, [hideSearchDropdown]);

  // Handle keyboard shortcuts
  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
    }
  }, []);

  // Public method to focus search input
  const focusSearch = useCallback(() => {
    if (searchInputRef.current) {
      searchInputRef.current.focus();
      searchInputRef.current.select();
      showDropdown();
    }
  }, [showDropdown]);

  // Expose focusSearch method for parent components
  useEffect(() => {
    if (searchInputRef.current && containerRef.current) {
      containerRef.current.focusSearch = focusSearch;
    }
  }, [focusSearch]);

  return (
    <div ref={containerRef} className={styles.searchContainer} id="search-container">
      <input
        ref={searchInputRef}
        type="text"
        id="planet-search"
        className={styles.searchInput}
        placeholder="Search planets... (Press /)"
        autoComplete="off"
        value={searchQuery}
        onChange={handleSearchInput}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        aria-label="Search planets"
        aria-expanded={showSearchDropdown}
        aria-haspopup="listbox"
        aria-autocomplete="list"
      />

      <SearchDropdown
        isVisible={showSearchDropdown}
        searchResults={searchResults}
        planetData={planetData}
        searchQuery={searchQuery}
        solarSystem={solarSystem}
        cameraControls={cameraControls}
        clearSearch={clearSearch}
        hideSearchDropdown={hideSearchDropdown}
        showNotification={showNotification}
        isMobile={isMobile}
      />
    </div>
  );
};

export default SearchContainer;