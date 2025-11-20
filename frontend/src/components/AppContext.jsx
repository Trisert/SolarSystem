import React, { createContext, useContext, useReducer, useCallback, useMemo } from 'react';

// Initial state
const initialState = {
  // Search state
  searchQuery: '',
  searchResults: [],
  showSearchDropdown: false,
  selectedResultIndex: -1,
  activeFilter: null,

  // Planet selection state
  selectedPlanet: null,
  hoveredPlanet: null,
  showPlanetInfo: false,

  // Follow mode state
  isFollowing: false,
  followTarget: null,
  lastHoveredPlanet: null,

  // UI Controls state
  animationSpeed: 1.0,
  showOrbits: true,
  showLabels: true,
  realisticScale: false,
  isAnimating: true,

  // Viewport state for adaptive UI
  isMobile: false,
  currentMode: 'desktop', // 'desktop' or 'mobile'

  // Loading state
  isLoading: true,

  // Notification state
  notification: null,
};

// Action types
const actionTypes = {
  // Search actions
  SET_SEARCH_QUERY: 'SET_SEARCH_QUERY',
  SET_SEARCH_RESULTS: 'SET_SEARCH_RESULTS',
  SHOW_SEARCH_DROPDOWN: 'SHOW_SEARCH_DROPDOWN',
  HIDE_SEARCH_DROPDOWN: 'HIDE_SEARCH_DROPDOWN',
  SET_SELECTED_RESULT_INDEX: 'SET_SELECTED_RESULT_INDEX',
  SET_ACTIVE_FILTER: 'SET_ACTIVE_FILTER',
  CLEAR_SEARCH: 'CLEAR_SEARCH',

  // Planet selection actions
  SET_SELECTED_PLANET: 'SET_SELECTED_PLANET',
  SET_HOVERED_PLANET: 'SET_HOVERED_PLANET',
  SHOW_PLANET_INFO: 'SHOW_PLANET_INFO',
  HIDE_PLANET_INFO: 'HIDE_PLANET_INFO',

  // Follow mode actions
  SET_FOLLOWING: 'SET_FOLLOWING',
  SET_FOLLOW_TARGET: 'SET_FOLLOW_TARGET',
  SET_LAST_HOVERED_PLANET: 'SET_LAST_HOVERED_PLANET',

  // UI Controls actions
  SET_ANIMATION_SPEED: 'SET_ANIMATION_SPEED',
  SET_SHOW_ORBITS: 'SET_SHOW_ORBITS',
  SET_SHOW_LABELS: 'SET_SHOW_LABELS',
  SET_REALISTIC_SCALE: 'SET_REALISTIC_SCALE',
  SET_ANIMATING: 'SET_ANIMATING',

  // Viewport actions
  SET_MOBILE: 'SET_MOBILE',
  SET_CURRENT_MODE: 'SET_CURRENT_MODE',

  // Loading actions
  SET_LOADING: 'SET_LOADING',

  // Notification actions
  SHOW_NOTIFICATION: 'SHOW_NOTIFICATION',
  HIDE_NOTIFICATION: 'HIDE_NOTIFICATION',
};

// Reducer function
const appReducer = (state, action) => {
  switch (action.type) {
    case actionTypes.SET_SEARCH_QUERY:
      return {
        ...state,
        searchQuery: action.payload,
      };

    case actionTypes.SET_SEARCH_RESULTS:
      return {
        ...state,
        searchResults: action.payload,
        selectedResultIndex: -1,
      };

    case actionTypes.SHOW_SEARCH_DROPDOWN:
      return {
        ...state,
        showSearchDropdown: true,
      };

    case actionTypes.HIDE_SEARCH_DROPDOWN:
      return {
        ...state,
        showSearchDropdown: false,
        selectedResultIndex: -1,
      };

    case actionTypes.SET_SELECTED_RESULT_INDEX:
      return {
        ...state,
        selectedResultIndex: action.payload,
      };

    case actionTypes.SET_ACTIVE_FILTER:
      return {
        ...state,
        activeFilter: action.payload,
      };

    case actionTypes.CLEAR_SEARCH:
      return {
        ...state,
        searchQuery: '',
        searchResults: [],
        selectedResultIndex: -1,
        activeFilter: null,
      };

    case actionTypes.SET_SELECTED_PLANET:
      return {
        ...state,
        selectedPlanet: action.payload,
      };

    case actionTypes.SET_HOVERED_PLANET:
      return {
        ...state,
        hoveredPlanet: action.payload,
      };

    case actionTypes.SHOW_PLANET_INFO:
      return {
        ...state,
        showPlanetInfo: true,
      };

    case actionTypes.HIDE_PLANET_INFO:
      return {
        ...state,
        showPlanetInfo: false,
      };

    case actionTypes.SET_FOLLOWING:
      return {
        ...state,
        isFollowing: action.payload,
      };

    case actionTypes.SET_FOLLOW_TARGET:
      return {
        ...state,
        followTarget: action.payload,
      };

    case actionTypes.SET_LAST_HOVERED_PLANET:
      return {
        ...state,
        lastHoveredPlanet: action.payload,
      };

    case actionTypes.SET_ANIMATION_SPEED:
      return {
        ...state,
        animationSpeed: action.payload,
      };

    case actionTypes.SET_SHOW_ORBITS:
      return {
        ...state,
        showOrbits: action.payload,
      };

    case actionTypes.SET_SHOW_LABELS:
      return {
        ...state,
        showLabels: action.payload,
      };

    case actionTypes.SET_REALISTIC_SCALE:
      return {
        ...state,
        realisticScale: action.payload,
      };

    case actionTypes.SET_ANIMATING:
      return {
        ...state,
        isAnimating: action.payload,
      };

    case actionTypes.SET_MOBILE:
      return {
        ...state,
        isMobile: action.payload,
      };

    case actionTypes.SET_CURRENT_MODE:
      return {
        ...state,
        currentMode: action.payload,
      };

    case actionTypes.SET_LOADING:
      return {
        ...state,
        isLoading: action.payload,
      };

    case actionTypes.SHOW_NOTIFICATION:
      return {
        ...state,
        notification: {
          message: action.payload.message,
          type: action.payload.type || 'info',
          duration: action.payload.duration || 3000,
        },
      };

    case actionTypes.HIDE_NOTIFICATION:
      return {
        ...state,
        notification: null,
      };

    default:
      return state;
  }
};

// Create context
const AppContext = createContext();

// Provider component
export const AppProvider = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Action creators (memoized for performance)
  const actions = useMemo(() => ({
    // Search actions
    setSearchQuery: (query) => dispatch({ type: actionTypes.SET_SEARCH_QUERY, payload: query }),
    setSearchResults: (results) => dispatch({ type: actionTypes.SET_SEARCH_RESULTS, payload: results }),
    showSearchDropdown: () => dispatch({ type: actionTypes.SHOW_SEARCH_DROPDOWN }),
    hideSearchDropdown: () => dispatch({ type: actionTypes.HIDE_SEARCH_DROPDOWN }),
    setSelectedResultIndex: (index) => dispatch({ type: actionTypes.SET_SELECTED_RESULT_INDEX, payload: index }),
    setActiveFilter: (filter) => dispatch({ type: actionTypes.SET_ACTIVE_FILTER, payload: filter }),
    clearSearch: () => dispatch({ type: actionTypes.CLEAR_SEARCH }),

    // Planet selection actions
    setSelectedPlanet: (planet) => dispatch({ type: actionTypes.SET_SELECTED_PLANET, payload: planet }),
    setHoveredPlanet: (planet) => dispatch({ type: actionTypes.SET_HOVERED_PLANET, payload: planet }),
    showPlanetInfo: () => dispatch({ type: actionTypes.SHOW_PLANET_INFO }),
    hidePlanetInfo: () => dispatch({ type: actionTypes.HIDE_PLANET_INFO }),

    // Follow mode actions
    setFollowing: (isFollowing) => dispatch({ type: actionTypes.SET_FOLLOWING, payload: isFollowing }),
    setFollowTarget: (target) => dispatch({ type: actionTypes.SET_FOLLOW_TARGET, payload: target }),
    setLastHoveredPlanet: (planet) => dispatch({ type: actionTypes.SET_LAST_HOVERED_PLANET, payload: planet }),

    // UI Controls actions
    setAnimationSpeed: (speed) => dispatch({ type: actionTypes.SET_ANIMATION_SPEED, payload: speed }),
    setShowOrbits: (show) => dispatch({ type: actionTypes.SET_SHOW_ORBITS, payload: show }),
    setShowLabels: (show) => dispatch({ type: actionTypes.SET_SHOW_LABELS, payload: show }),
    setRealisticScale: (show) => dispatch({ type: actionTypes.SET_REALISTIC_SCALE, payload: show }),
    setAnimating: (isAnimating) => dispatch({ type: actionTypes.SET_ANIMATING, payload: isAnimating }),

    // Viewport actions
    setMobile: (isMobile) => dispatch({ type: actionTypes.SET_MOBILE, payload: isMobile }),
    setCurrentMode: (mode) => dispatch({ type: actionTypes.SET_CURRENT_MODE, payload: mode }),

    // Loading actions
    setLoading: (isLoading) => dispatch({ type: actionTypes.SET_LOADING, payload: isLoading }),

    // Notification actions
    showNotification: (message, type = 'info', duration = 3000) =>
      dispatch({ type: actionTypes.SHOW_NOTIFICATION, payload: { message, type, duration } }),
    hideNotification: () => dispatch({ type: actionTypes.HIDE_NOTIFICATION }),
  }), [dispatch]);

  // Combined value
  const value = useMemo(() => ({
    ...state,
    ...actions,
  }), [state, actions]);

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};

// Custom hook to use the context
export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};

// Action types export for use in components
export { actionTypes };