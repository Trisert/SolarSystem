export class SearchManager {
  constructor(app, solarSystem) {
    this.app = app;
    this.solarSystem = solarSystem;

    // DOM elements
    this.searchInput = document.getElementById('planet-search');
    this.searchDropdown = document.getElementById('search-dropdown');
    this.searchSuggestions = document.getElementById('search-suggestions');
    this.searchFilters = document.getElementById('search-filters');
    this.searchAllPlanets = document.getElementById('search-all-planets');
    this.allPlanetsContainer = document.getElementById('all-planets-container');
    this.searchHints = document.getElementById('search-hints');

    // Create modal backdrop
    this.searchBackdrop = this.createBackdrop();

    // Search state
    this.isSearchVisible = false;
    this.selectedIndex = -1;
    this.searchResults = [];
    this.searchTimeout = null;
    this.activeFilter = null;

    // Positioning state
    this.viewportCheckTimeout = null;
    this.lastViewportCheck = 0;

    // Adaptive positioning state
    this.isMobile = false;
    this.currentMode = 'desktop'; // 'desktop' or 'mobile'
    this.adaptiveUpdateTimeout = null;

    // Planet data for search
    this.planetData = this.getPlanetSearchData();

    this.init();
  }

  init() {
    this.setupEventListeners();
    this.setupKeyboardShortcuts();
    this.setupFilterButtons();
    this.setupModalBehavior();
    this.setupViewportHandling();
    this.setupAdaptivePositioning();
  }

  createBackdrop() {
    const backdrop = document.createElement('div');
    backdrop.className = 'search-backdrop mobile-only';
    backdrop.setAttribute('aria-hidden', 'true');
    document.body.appendChild(backdrop);
    return backdrop;
  }

  setupModalBehavior() {
    // Handle backdrop clicks to close dropdown
    this.searchBackdrop.addEventListener('click', () => {
      this.hideDropdown();
    });

    // Handle escape key for modal closing
    const handleEscape = (e) => {
      if (e.key === 'Escape' && this.isSearchVisible) {
        e.preventDefault();
        this.hideDropdown();
      }
    };

    document.addEventListener('keydown', handleEscape);

    // Focus management
    this.searchDropdown.addEventListener('transitionend', (e) => {
      if (e.propertyName === 'opacity' && this.isSearchVisible) {
        // Focus trap - cycle focus within the dropdown
        this.trapFocus();
      }
    });
  }

  trapFocus() {
    if (!this.isSearchVisible) return;

    const focusableElements = this.searchDropdown.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );

    if (focusableElements.length > 0) {
      focusableElements[0].focus();
    }

    // Add enhanced touch support for mobile
    if (this.currentMode === 'mobile') {
      this.addTouchSupport();
    }
  }

  addTouchSupport() {
    // Add touch event listeners for better mobile experience
    const suggestions = this.searchDropdown.querySelectorAll('.search-suggestion');

    suggestions.forEach((suggestion, index) => {
      // Handle touch start for immediate visual feedback
      suggestion.addEventListener('touchstart', (e) => {
        requestAnimationFrame(() => {
          this.highlightResult(index);
        });
      }, { passive: true });

      // Handle touch end for selection
      suggestion.addEventListener('touchend', (e) => {
        e.preventDefault(); // Prevent mouse events
        const planetId = suggestion.dataset.planetId;
        if (planetId) {
          const planet = this.planetData.find(p => p.id === planetId);
          if (planet) {
            // Small delay for visual feedback
            setTimeout(() => {
              this.selectPlanet(planet, false);
            }, 100);
          }
        }
      });
    });

    // Add swipe to dismiss on mobile
    let touchStartY = 0;
    let touchEndY = 0;

    this.searchDropdown.addEventListener('touchstart', (e) => {
      touchStartY = e.changedTouches[0].screenY;
    }, { passive: true });

    this.searchDropdown.addEventListener('touchend', (e) => {
      touchEndY = e.changedTouches[0].screenY;
      const swipeDistance = touchStartY - touchEndY;

      // Swipe down to dismiss
      if (Math.abs(swipeDistance) > 50 && swipeDistance > 0) {
        this.hideDropdown();
      }
    }, { passive: true });
  }

  getPlanetSearchData() {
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
      mesh: this.solarSystem.sun
    });

    // Add planets from solar system
    for (const [key, data] of Object.entries(this.solarSystem.planetData)) {
      const planetInfo = this.getDetailedPlanetInfo(key, data);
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
        mesh: null // Will be set after planets are created
      });
    }

    return planets;
  }

  getDetailedPlanetInfo(key, data) {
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
  }

  // getPlanetDescription is now handled by getDetailedPlanetInfo method
  // Keeping this for backward compatibility
  getPlanetDescription(data) {
    const details = this.getDetailedPlanetInfo(data.name?.toLowerCase() || '', data);
    return details.description;
  }

  // Adaptive positioning methods

  calculateOptimalPosition() {
    const searchRect = this.searchInput.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const viewportWidth = window.innerWidth;
    const isMobile = viewportWidth < 768;

    if (isMobile) {
      // Mobile: anchored positioning
      const availableHeightBelow = viewportHeight - searchRect.bottom - 20; // 20px margin
      const availableHeightAbove = searchRect.top - 20;

      let top, maxHeight;

      // Prefer positioning below, but if there's not enough space, position above
      if (availableHeightBelow >= 200) {
        top = searchRect.bottom + 8; // 8px gap
        maxHeight = Math.min(availableHeightBelow, viewportHeight * 0.6);
      } else if (availableHeightAbove >= 200) {
        top = searchRect.top - 8; // Position above
        maxHeight = Math.min(availableHeightAbove, viewportHeight * 0.6);
      } else {
        // Fallback: position below with scroll
        top = searchRect.bottom + 8;
        maxHeight = Math.max(availableHeightBelow, 200);
      }

      return {
        position: 'anchored',
        left: Math.max(16, searchRect.left), // Minimum 16px from left edge
        top: top,
        width: Math.min(searchRect.width, viewportWidth - 32), // Max width with margins
        maxWidth: viewportWidth - 32,
        maxHeight: maxHeight,
        mode: 'mobile'
      };
    } else {
      // Desktop: centered modal
      return {
        position: 'centered',
        left: '50%',
        top: '50%',
        width: '90vw',
        maxWidth: '70vw',
        height: '70vh',
        maxHeight: '80vh',
        mode: 'desktop'
      };
    }
  }

  updateAdaptivePosition() {
    // Clear any pending updates
    if (this.adaptiveUpdateTimeout) {
      clearTimeout(this.adaptiveUpdateTimeout);
    }

    // Debounce position updates with requestAnimationFrame for smooth performance
    this.adaptiveUpdateTimeout = setTimeout(() => {
      requestAnimationFrame(() => {
        const viewportWidth = window.innerWidth;
        const newIsMobile = viewportWidth < 768;

        // Only update if mode changed
        if (newIsMobile !== this.isMobile) {
          this.isMobile = newIsMobile;
          this.currentMode = this.isMobile ? 'mobile' : 'desktop';

          // Update CSS classes
          this.updateAdaptiveClasses();

          // If dropdown is visible, reposition it
          if (this.isSearchVisible) {
            this.repositionDropdown();
          }
        }
      });
    }, 150); // 150ms debounce delay
  }

  updateAdaptiveClasses() {
    // Remove existing adaptive classes
    this.searchDropdown.classList.remove('adaptive', 'desktop', 'mobile');
    this.searchBackdrop.classList.remove('mobile-only', 'show-desktop');
    this.searchSuggestions.classList.remove('adaptive-content');
    this.allPlanetsContainer.classList.remove('adaptive-content');

    // Add current adaptive classes BEFORE showing dropdown to ensure proper timing
    this.searchDropdown.classList.add('adaptive', this.currentMode);

    if (this.currentMode === 'desktop') {
      this.searchBackdrop.classList.add('mobile-only', 'show-desktop');
    } else {
      this.searchBackdrop.classList.add('mobile-only');
    }

    // Add adaptive content classes to containers
    this.searchSuggestions.classList.add('adaptive-content');
    this.allPlanetsContainer.classList.add('adaptive-content');

    // Update suggestion elements with adaptive item class
    const suggestions = this.searchSuggestions.querySelectorAll('.search-suggestion');
    suggestions.forEach(suggestion => {
      suggestion.classList.add('adaptive-item');
    });
  }

  repositionDropdown() {
    // CSS handles all desktop positioning automatically
    // Only apply JavaScript positioning for mobile anchored mode
    if (this.currentMode === 'mobile') {
      const position = this.calculateOptimalPosition();

      if (position.position === 'anchored') {
        // Mobile anchored positioning - JavaScript control
        this.searchDropdown.style.position = 'absolute';
        this.searchDropdown.style.left = `${position.left}px`;
        this.searchDropdown.style.top = `${position.top}px`;
        this.searchDropdown.style.width = `${position.width}px`;
        this.searchDropdown.style.maxWidth = `${position.maxWidth}px`;
        this.searchDropdown.style.maxHeight = `${position.maxHeight}px`;
        this.searchDropdown.style.height = 'auto';
      }
    } else {
      // Desktop mode - let CSS handle all positioning
      // Remove any inline styles that might interfere with CSS positioning
      this.searchDropdown.style.removeProperty('position');
      this.searchDropdown.style.removeProperty('left');
      this.searchDropdown.style.removeProperty('top');
      this.searchDropdown.style.removeProperty('width');
      this.searchDropdown.style.removeProperty('max-width');
      this.searchDropdown.style.removeProperty('height');
      this.searchDropdown.style.removeProperty('max-height');
      this.searchDropdown.style.removeProperty('transform');
    }
  }

  setupAdaptivePositioning() {
    // Initialize current mode
    this.updateAdaptivePosition();

    // Add window resize listener with debouncing
    let resizeTimeout;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        this.updateAdaptivePosition();

        // If dropdown is visible, reposition it immediately
        if (this.isSearchVisible) {
          this.repositionDropdown();
        }
      }, 100);
    });

    // Add orientation change listener for mobile devices
    window.addEventListener('orientationchange', () => {
      setTimeout(() => {
        this.updateAdaptivePosition();
        if (this.isSearchVisible) {
          this.repositionDropdown();
        }
      }, 200); // Allow time for orientation change to complete
    });

    // Handle viewport size changes (useful for mobile browsers with dynamic viewport)
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', () => {
        this.updateAdaptivePosition();
        if (this.isSearchVisible) {
          this.repositionDropdown();
        }
      });
    }

    // Handle scroll events for mobile anchored positioning
    window.addEventListener('scroll', () => {
      if (this.isSearchVisible && this.currentMode === 'mobile') {
        // Debounce scroll updates
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
          this.repositionDropdown();
        }, 50);
      }
    }, { passive: true });
  }

  setupEventListeners() {
    // Search input events
    this.searchInput.addEventListener('input', (e) => {
      this.handleSearchInput(e.target.value);
    });

    this.searchInput.addEventListener('focus', () => {
      this.isSearchVisible = true;
      this.showExpandOnFocusContent();
      if (this.searchInput.value.trim()) {
        this.performSearch(this.searchInput.value);
      }
    });

    this.searchInput.addEventListener('blur', () => {
      // Delay hiding to allow clicking on suggestions
      setTimeout(() => {
        this.isSearchVisible = false;
        this.hideDropdown();
      }, 150);
    });

    // Click outside to close
    document.addEventListener('click', (e) => {
      // On desktop, close when clicking outside the search container
      // On mobile, only close when clicking outside both search container and dropdown
      if (this.currentMode === 'desktop') {
        if (!e.target.closest('#search-container')) {
          this.hideDropdown();
        }
      } else {
        // Mobile: more forgiving - only close if clicking outside both areas
        if (!e.target.closest('#search-container') && !e.target.closest('#search-dropdown')) {
          this.hideDropdown();
        }
      }
    });

    // Prevent form submission on Enter
    this.searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
      }
    });
  }

  setupKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
      // Focus search on '/' key (when not typing in another input)
      if (e.key === '/' && document.activeElement !== this.searchInput) {
        e.preventDefault();
        this.focusSearch();
        return;
      }

      // Only handle search shortcuts when search is focused
      if (document.activeElement === this.searchInput) {
        switch (e.key) {
          case 'ArrowDown':
            e.preventDefault();
            this.navigateResults(1);
            break;
          case 'ArrowUp':
            e.preventDefault();
            this.navigateResults(-1);
            break;
          case 'Enter':
            e.preventDefault();
            this.selectHighlightedResult();
            break;
          case 'Escape':
            e.preventDefault();
            this.clearSearch();
            break;
        }
      }

      // Handle escape key when dropdown is visible (for mobile accessibility)
      if (e.key === 'Escape' && this.isSearchVisible && document.activeElement !== this.searchInput) {
        e.preventDefault();
        this.hideDropdown();
        this.searchInput.focus();
      }
    });
  }

  focusSearch() {
    this.searchInput.focus();
    this.searchInput.select();
  }

  handleSearchInput(query) {
    // Debounce search to improve performance
    clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(() => {
      this.performSearch(query);
    }, 150);
  }

  performSearch(query) {
    const trimmedQuery = query.trim().toLowerCase();

    if (!trimmedQuery) {
      this.hideDropdown();
      return;
    }

    // Search for matching planets
    this.searchResults = this.planetData.filter(planet => {
      const searchTerms = [
        planet.name.toLowerCase(),
        planet.displayName.toLowerCase(),
        ...planet.keywords
      ];

      return searchTerms.some(term => term.includes(trimmedQuery));
    });

    this.displaySearchResults(this.searchResults, trimmedQuery);
  }

  displaySearchResults(results, query) {
    this.searchSuggestions.innerHTML = '';
    this.selectedIndex = -1;

    // Hide expand-on-focus content when searching
    this.searchAllPlanets.style.display = 'none';
    this.searchHints.style.display = 'none';

    // Show filters if we have results or a query
    if (results.length > 0 || query.trim()) {
      this.searchFilters.style.display = 'flex';
    }

    // Ensure adaptive classes are applied
    this.updateAdaptiveClasses();

    if (results.length === 0) {
      this.searchSuggestions.innerHTML = `
        <div class="search-no-results adaptive-item">
          No planets found for "${query}"
        </div>
      `;
    } else {
      results.forEach((planet, index) => {
        const suggestionElement = this.createSuggestionElement(planet, query, index);
        this.searchSuggestions.appendChild(suggestionElement);
      });
    }

    this.showDropdown();
  }

  createSuggestionElement(planet, query, index) {
    const div = document.createElement('div');
    div.className = 'search-suggestion';
    div.dataset.index = index;
    div.dataset.planetId = planet.id;

    // Highlight matching text
    const highlightedName = this.highlightMatch(planet.displayName, query);

    div.innerHTML = `
      <div class="suggestion-main">
        <span class="planet-name">${highlightedName}</span>
        <span class="planet-hint">${planet.description}</span>
      </div>
      <div class="suggestion-actions">
        <button class="follow-from-search" data-planet-id="${planet.id}" title="Follow this planet">
          Follow
        </button>
      </div>
    `;

    // Add event listeners for main suggestion click (focus)
    const suggestionMain = div.querySelector('.suggestion-main');
    suggestionMain.addEventListener('click', () => {
      this.selectPlanet(planet, false); // Regular focus mode
    });

    // Add event listener for follow button
    const followButton = div.querySelector('.follow-from-search');
    followButton.addEventListener('click', (e) => {
      e.stopPropagation(); // Prevent main suggestion click
      this.selectPlanet(planet, true); // Follow mode
    });

    div.addEventListener('mouseenter', () => {
      this.highlightResult(index);
    });

    return div;
  }

  highlightMatch(text, query) {
    if (!query) return text;

    const regex = new RegExp(`(${query})`, 'gi');
    return text.replace(regex, '<mark>$1</mark>');
  }

  navigateResults(direction) {
    const suggestions = this.searchSuggestions.querySelectorAll('.search-suggestion');

    if (suggestions.length === 0) return;

    // Remove current highlight
    if (this.selectedIndex >= 0 && this.selectedIndex < suggestions.length) {
      suggestions[this.selectedIndex].classList.remove('highlighted');
    }

    // Calculate new index
    this.selectedIndex += direction;

    if (this.selectedIndex < 0) {
      this.selectedIndex = suggestions.length - 1;
    } else if (this.selectedIndex >= suggestions.length) {
      this.selectedIndex = 0;
    }

    // Add new highlight
    suggestions[this.selectedIndex].classList.add('highlighted');

    // Ensure highlighted item is visible
    suggestions[this.selectedIndex].scrollIntoView({
      block: 'nearest',
      behavior: 'smooth'
    });
  }

  highlightResult(index) {
    const suggestions = this.searchSuggestions.querySelectorAll('.search-suggestion');

    // Remove current highlight
    suggestions.forEach(suggestion => {
      suggestion.classList.remove('highlighted');
    });

    // Add new highlight
    if (index >= 0 && index < suggestions.length) {
      suggestions[index].classList.add('highlighted');
      this.selectedIndex = index;
    }
  }

  selectHighlightedResult() {
    if (this.selectedIndex >= 0 && this.selectedIndex < this.searchResults.length) {
      const planet = this.searchResults[this.selectedIndex];
      this.selectPlanet(planet);
    }
  }

  selectPlanet(planet, enableFollowMode = false) {
    this.clearSearch();

    // Find the planet mesh
    let targetMesh = null;

    if (planet.id === 'sun') {
      targetMesh = this.solarSystem.sun;
    } else {
      // Use the new getPlanetByKey method for cleaner code
      targetMesh = this.solarSystem.getPlanetByKey(planet.id);
    }

    if (targetMesh) {
      // Create planet object for focusOnPlanet that matches the expected format
      const planetObject = {
        name: planet.displayName,
        position: targetMesh.position,
        userData: targetMesh.userData
      };

      if (enableFollowMode) {
        // Start following the planet immediately
        const isFollowing = this.app.toggleFollowMode(planetObject);
        if (isFollowing) {
          // Update UI button state
          this.app.uiController.updateFollowButton(true);
          this.showNotification(`Now following ${planet.displayName}`);
        } else {
          this.showNotification(`Started following ${planet.displayName}`);
        }
      } else {
        // Regular focus behavior
        this.app.focusOnPlanet(planetObject);
        this.showNotification(`Focusing on ${planet.displayName}`);
      }
    } else {
      this.showNotification(`Could not find ${planet.displayName}`, 3000, 'error');
    }
  }

  clearSearch() {
    this.searchInput.value = '';
    this.activeFilter = null;

    // Clear active filter state
    const filterPills = this.searchFilters.querySelectorAll('.filter-pill');
    filterPills.forEach(pill => pill.classList.remove('active'));

    this.hideDropdown();
    this.searchInput.blur();
  }

  
  showNotification(message, duration = 2000, type = 'success') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `search-notification ${type}`;
    notification.textContent = message;
    notification.style.cssText = `
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      background: ${type === 'error' ? 'rgba(220, 53, 69, 0.9)' : 'rgba(40, 167, 69, 0.9)'};
      color: white;
      padding: 12px 24px;
      border-radius: 6px;
      z-index: 10000;
      font-size: 16px;
      font-weight: 500;
      pointer-events: none;
      transition: opacity 0.3s ease;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
    `;

    document.body.appendChild(notification);

    // Fade in
    setTimeout(() => {
      notification.style.opacity = '1';
    }, 10);

    // Remove after duration
    setTimeout(() => {
      notification.style.opacity = '0';
      setTimeout(() => {
        if (document.body.contains(notification)) {
          document.body.removeChild(notification);
        }
      }, 300);
    }, duration);
  }

  // Update planet meshes after solar system initialization
  updatePlanetMeshes() {
    this.planetData = this.planetData.map(planet => {
      if (planet.id !== 'sun') {
        planet.mesh = this.solarSystem.getPlanetByKey(planet.id);
      }
      return planet;
    });
  }

  // Public method to get search suggestions for external use
  getSearchSuggestions(query) {
    const trimmedQuery = query.trim().toLowerCase();
    if (!trimmedQuery) return [];

    return this.planetData.filter(planet => {
      const searchTerms = [
        planet.name.toLowerCase(),
        planet.displayName.toLowerCase(),
        ...planet.keywords
      ];

      return searchTerms.some(term => term.includes(trimmedQuery));
    });
  }

  // New methods for enhanced functionality

  setupFilterButtons() {
    const filterPills = this.searchFilters.querySelectorAll('.filter-pill');

    filterPills.forEach(pill => {
      pill.addEventListener('click', () => {
        const filter = pill.dataset.filter;
        this.toggleFilter(filter, pill);
      });
    });
  }

  toggleFilter(filter, pillElement) {
    const filterPills = this.searchFilters.querySelectorAll('.filter-pill');

    // Remove active class from all pills
    filterPills.forEach(pill => pill.classList.remove('active'));

    if (this.activeFilter === filter) {
      // Clear filter if clicking the same filter again
      this.activeFilter = null;
      this.hideFilters();
      this.showExpandOnFocusContent();
    } else {
      // Activate new filter
      this.activeFilter = filter;
      pillElement.classList.add('active');
      this.applyFilter(filter);
    }
  }

  applyFilter(filter) {
    const filterMap = {
      'habitable': ['earth', 'mars', 'venus'],
      'largest': ['jupiter', 'saturn', 'uranus', 'neptune'],
      'closest': ['sun', 'mercury', 'venus', 'earth', 'mars'],
      'rings': ['saturn', 'jupiter', 'uranus', 'neptune'],
      'dwarfs': ['pluto'] // Assuming Pluto is in planetData
    };

    const filterIds = filterMap[filter] || [];
    const filteredPlanets = this.planetData.filter(planet =>
      filterIds.includes(planet.id)
    );

    this.displaySearchResults(filteredPlanets, '');
    this.showFilters();
  }

  showExpandOnFocusContent() {
    this.searchFilters.style.display = 'flex';
    this.searchAllPlanets.style.display = 'block';
    this.searchHints.style.display = 'block';

    // Ensure adaptive classes are applied
    this.updateAdaptiveClasses();

    this.populateAllPlanets();
    this.showDropdown();
  }

  showFilters() {
    this.searchFilters.style.display = 'flex';
    this.searchAllPlanets.style.display = 'none';
    this.searchHints.style.display = 'none';
    this.showDropdown();
  }

  hideFilters() {
    this.searchFilters.style.display = 'none';
    this.searchAllPlanets.style.display = 'none';
    this.searchHints.style.display = 'none';
  }

  populateAllPlanets() {
    this.allPlanetsContainer.innerHTML = '';

    this.planetData.forEach(planet => {
      const allPlanetElement = this.createAllPlanetElement(planet);
      this.allPlanetsContainer.appendChild(allPlanetElement);
    });
  }

  createAllPlanetElement(planet) {
    const div = document.createElement('div');
    div.className = 'all-planet-item';
    div.dataset.planetId = planet.id;

    const planetTypeLabel = this.getPlanetTypeLabel(planet.type);

    div.innerHTML = `
      <div class="all-planet-content">
        <div class="all-planet-icon">${planet.emoji}</div>
        <div class="all-planet-info">
          <span class="all-planet-name">${planet.displayName}</span>
          <span class="all-planet-type">${planetTypeLabel}</span>
          <span class="all-planet-description">${planet.description}</span>
          <span class="all-planet-distance">${planet.distance}</span>
        </div>
      </div>
      <div class="all-planet-actions">
        <button class="focus-from-search" data-planet-id="${planet.id}" title="Focus on this celestial body">
          Focus
        </button>
        <button class="follow-from-search" data-planet-id="${planet.id}" title="Follow this celestial body">
          Follow
        </button>
      </div>
    `;

    // Add event listener for main planet click (focus)
    const planetContent = div.querySelector('.all-planet-content');
    planetContent.addEventListener('click', () => {
      this.selectPlanet(planet, false); // Regular focus mode
    });

    // Add event listener for focus button
    const focusButton = div.querySelector('.focus-from-search');
    focusButton.addEventListener('click', (e) => {
      e.stopPropagation();
      this.selectPlanet(planet, false);
    });

    // Add event listener for follow button
    const followButton = div.querySelector('.follow-from-search');
    followButton.addEventListener('click', (e) => {
      e.stopPropagation();
      this.selectPlanet(planet, true); // Follow mode
    });

    return div;
  }

  getPlanetTypeLabel(type) {
    const typeLabels = {
      'star': 'Star',
      'terrestrial': 'Rocky Planet',
      'gas giant': 'Gas Giant',
      'ice giant': 'Ice Giant',
      'unknown': 'Celestial Body'
    };
    return typeLabels[type.toLowerCase()] || 'Celestial Body';
  }

  createSuggestionElement(planet, query, index) {
    const div = document.createElement('div');
    div.className = 'search-suggestion adaptive-item';
    div.dataset.index = index;
    div.dataset.planetId = planet.id;

    // Highlight matching text
    const highlightedName = this.highlightMatch(planet.displayName, query);

    // Create adaptive content based on current mode
    const adaptiveContent = this.createAdaptiveSuggestionContent(planet, highlightedName, query);

    div.innerHTML = adaptiveContent;

    // Add event listeners for main suggestion click (focus)
    const suggestionMain = div.querySelector('.suggestion-main');
    suggestionMain.addEventListener('click', () => {
      this.selectPlanet(planet, false); // Regular focus mode
    });

    // Add event listener for focus button
    const focusButton = div.querySelector('.focus-from-search');
    if (focusButton) {
      focusButton.addEventListener('click', (e) => {
        e.stopPropagation();
        this.selectPlanet(planet, false);
      });
    }

    // Add event listener for follow button
    const followButton = div.querySelector('.follow-from-search');
    if (followButton) {
      followButton.addEventListener('click', (e) => {
        e.stopPropagation(); // Prevent main suggestion click
        this.selectPlanet(planet, true); // Follow mode
      });
    }

    div.addEventListener('mouseenter', () => {
      this.highlightResult(index);
    });

    return div;
  }

  createAdaptiveSuggestionContent(planet, highlightedName, query) {
    if (this.currentMode === 'mobile') {
      // Mobile: Icon, Name, Distance, Action buttons only
      return `
        <div class="suggestion-main">
          <div class="planet-content">
            <div class="planet-icon">${planet.emoji}</div>
            <div class="planet-info">
              <span class="planet-name">${highlightedName}</span>
              <span class="planet-hint">${planet.description}</span>
              <div class="planet-distance-mobile">${planet.distance}</div>
            </div>
          </div>
        </div>
        <div class="suggestion-actions">
          <button class="focus-from-search" data-planet-id="${planet.id}" title="Focus">
            📍
          </button>
          <button class="follow-from-search" data-planet-id="${planet.id}" title="Follow">
            🎯
          </button>
        </div>
      `;
    } else if (this.currentMode === 'desktop') {
      // Desktop: Full details including orbital period, tags, descriptions
      const tagsHtml = planet.tags.map(tag => `<span class="planet-tag">${tag}</span>`).join('');
      const typeLabel = this.getPlanetTypeLabel(planet.type);

      return `
        <div class="suggestion-main">
          <div class="planet-content">
            <div class="planet-icon">${planet.emoji}</div>
            <div class="planet-info">
              <span class="planet-name">${highlightedName}</span>
              <span class="planet-hint">${planet.description}</span>
              <div class="planet-meta">
                <span class="planet-tag type-tag">${typeLabel}</span>
                <span class="planet-tag">${planet.distance}</span>
                <span class="planet-tag">${planet.period}</span>
                ${tagsHtml}
              </div>
            </div>
          </div>
        </div>
        <div class="suggestion-actions">
          <button class="focus-from-search" data-planet-id="${planet.id}" title="Focus on this planet">
            Focus
          </button>
          <button class="follow-from-search" data-planet-id="${planet.id}" title="Follow this planet">
            Follow
          </button>
        </div>
      `;
    } else {
      // Tablet (fallback to full desktop content but slightly simplified)
      const tagsHtml = planet.tags.slice(0, 2).map(tag => `<span class="planet-tag">${tag}</span>`).join('');
      const typeLabel = this.getPlanetTypeLabel(planet.type);

      return `
        <div class="suggestion-main">
          <div class="planet-content">
            <div class="planet-icon">${planet.emoji}</div>
            <div class="planet-info">
              <span class="planet-name">${highlightedName}</span>
              <span class="planet-hint">${planet.description}</span>
              <div class="planet-meta">
                <span class="planet-tag type-tag">${typeLabel}</span>
                <span class="planet-tag">${planet.distance}</span>
                ${tagsHtml}
              </div>
            </div>
          </div>
        </div>
        <div class="suggestion-actions">
          <button class="focus-from-search" data-planet-id="${planet.id}" title="Focus">
            Focus
          </button>
          <button class="follow-from-search" data-planet-id="${planet.id}" title="Follow">
            Follow
          </button>
        </div>
      `;
    }
  }

  // Viewport handling methods - simplified for modal centering
  setupViewportHandling() {
    // Add window resize listener for responsive adjustments
    let resizeTimeout;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        if (this.isSearchVisible) {
          // CSS handles responsive sizing automatically
          // Just ensure proper scroll behavior
          this.ensureDropdownVisibility();
        }
      }, 100);
    });

    // Add orientation change listener for mobile devices
    window.addEventListener('orientationchange', () => {
      setTimeout(() => {
        if (this.isSearchVisible) {
          this.ensureDropdownVisibility();
        }
      }, 200); // Allow time for orientation change to complete
    });

    // Handle viewport size changes (useful for mobile browsers)
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', () => {
        if (this.isSearchVisible) {
          this.ensureDropdownVisibility();
        }
      });
    }
  }

  ensureDropdownVisibility() {
    // Ensure dropdown remains properly centered and sized
    // Most positioning is handled by CSS with fixed positioning and transforms
    // This method ensures the modal remains accessible on viewport changes

    if (!this.searchDropdown || !this.isSearchVisible) return;

    // Force a reflow to ensure CSS media queries are applied
    this.searchDropdown.offsetHeight;

    // For desktop mode, CSS handles backdrop positioning completely
    // For mobile mode, ensure backdrop covers entire viewport
    if (this.currentMode === 'mobile') {
      this.searchBackdrop.style.width = `${window.innerWidth}px`;
      this.searchBackdrop.style.height = `${window.innerHeight}px`;
    } else {
      // Remove any inline styles that might interfere with CSS backdrop positioning
      this.searchBackdrop.style.removeProperty('width');
      this.searchBackdrop.style.removeProperty('height');
    }
  }

  showDropdown() {
    // Ensure desktop classes are applied BEFORE any positioning to prevent conflicts
    this.updateAdaptivePosition();
    this.updateAdaptiveClasses();

    // Position the dropdown (only affects mobile mode)
    this.repositionDropdown();

    // Show dropdown container first (but keep it hidden/invisible)
    this.searchDropdown.style.display = 'flex';

    // Synchronized backdrop and dropdown animation with proper timing
    if (this.currentMode === 'desktop') {
      // For desktop: Show backdrop first, then dropdown with smooth transition
      this.searchBackdrop.classList.add('show');

      // Use double requestAnimationFrame to ensure backdrop transition is visible
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          this.searchDropdown.classList.add('show');
        });
      });
    } else {
      // For mobile: Show dropdown immediately (no backdrop timing needed)
      requestAnimationFrame(() => {
        this.searchDropdown.classList.add('show');
      });
    }

    // Set ARIA attributes for accessibility
    this.searchDropdown.setAttribute('aria-modal', 'true');
    this.searchDropdown.setAttribute('role', 'dialog');
    this.searchDropdown.setAttribute('aria-label', 'Planet Search');

    this.isSearchVisible = true;
  }

  hideDropdown() {
    // Remove show class from dropdown and backdrop simultaneously for smooth transition
    this.searchDropdown.classList.remove('show');
    this.searchBackdrop.classList.remove('show');

    // Remove ARIA attributes immediately
    this.searchDropdown.removeAttribute('aria-modal');
    this.searchDropdown.removeAttribute('role');
    this.searchDropdown.removeAttribute('aria-label');

    this.isSearchVisible = false;

    // Hide all sections and dropdown after CSS transition completes
    // Using requestAnimationFrame for better timing precision
    requestAnimationFrame(() => {
      setTimeout(() => {
        this.searchFilters.style.display = 'none';
        this.searchAllPlanets.style.display = 'none';
        this.searchHints.style.display = 'none';
        this.searchDropdown.style.display = 'none';
      }, 300); // Match CSS transition duration
    });
  }
}