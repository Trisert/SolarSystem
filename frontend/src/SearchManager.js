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

    // Search state
    this.isSearchVisible = false;
    this.selectedIndex = -1;
    this.searchResults = [];
    this.searchTimeout = null;
    this.activeFilter = null;

    // Planet data for search
    this.planetData = this.getPlanetSearchData();

    this.init();
  }

  init() {
    this.setupEventListeners();
    this.setupKeyboardShortcuts();
    this.setupFilterButtons();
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
      if (!e.target.closest('#search-container')) {
        this.hideDropdown();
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

    if (results.length === 0) {
      this.searchSuggestions.innerHTML = `
        <div class="search-no-results">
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

  showDropdown() {
    this.searchDropdown.style.display = 'block';
    // Trigger animation
    requestAnimationFrame(() => {
      this.searchDropdown.classList.add('show');
    });
  }

  hideDropdown() {
    this.searchDropdown.classList.remove('show');
    // Hide all sections after animation
    setTimeout(() => {
      this.searchFilters.style.display = 'none';
      this.searchAllPlanets.style.display = 'none';
      this.searchHints.style.display = 'none';
    }, 300);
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
    div.className = 'search-suggestion';
    div.dataset.index = index;
    div.dataset.planetId = planet.id;

    // Highlight matching text
    const highlightedName = this.highlightMatch(planet.displayName, query);

    // Create tags HTML
    const tagsHtml = planet.tags.map(tag => `<span class="planet-tag">${tag}</span>`).join('');

    div.innerHTML = `
      <div class="suggestion-main">
        <div class="planet-content">
          <div class="planet-icon">${planet.emoji}</div>
          <div class="planet-info">
            <span class="planet-name">${highlightedName}</span>
            <span class="planet-hint">${planet.description}</span>
            <div class="planet-meta">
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

    // Add event listeners for main suggestion click (focus)
    const suggestionMain = div.querySelector('.suggestion-main');
    suggestionMain.addEventListener('click', () => {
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
      e.stopPropagation(); // Prevent main suggestion click
      this.selectPlanet(planet, true); // Follow mode
    });

    div.addEventListener('mouseenter', () => {
      this.highlightResult(index);
    });

    return div;
  }
}