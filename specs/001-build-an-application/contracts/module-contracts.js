/**
 * Module Contracts for Interactive Map Application
 * Version: 1.0.0
 * 
 * These contracts define the expected interfaces for all modules.
 * Tests should verify that implementations match these contracts.
 */

/**
 * Coordinate Validator Module Contract
 */
const CoordinateValidatorContract = {
  /**
   * Parse coordinate string into latitude and longitude
   * @param {string} input - User input string (e.g., "40.7128, -74.0060")
   * @returns {Object|null} - {latitude: number, longitude: number} or null if invalid
   */
  parse: function(input) {
    // Implementation should:
    // 1. Trim whitespace
    // 2. Split by comma
    // 3. Parse numbers
    // 4. Return null if format invalid
    throw new Error("Not implemented");
  },

  /**
   * Validate a coordinate object
   * @param {Object} coord - {latitude: number, longitude: number}
   * @returns {Object} - {isValid: boolean, error?: string}
   */
  validate: function(coord) {
    // Implementation should:
    // 1. Check latitude range [-90, 90]
    // 2. Check longitude range [-180, 180]
    // 3. Check for NaN, Infinity
    // 4. Return validation result
    throw new Error("Not implemented");
  },

  /**
   * Format error message for display
   * @param {string} errorType - Error type constant
   * @returns {string} - User-friendly error message
   */
  formatError: function(errorType) {
    // Implementation should:
    // 1. Map error types to messages
    // 2. Return clear, actionable message
    throw new Error("Not implemented");
  },

  // Error type constants
  ERROR_TYPES: {
    EMPTY_INPUT: 'EMPTY_INPUT',
    INVALID_FORMAT: 'INVALID_FORMAT',
    LATITUDE_OUT_OF_RANGE: 'LATITUDE_OUT_OF_RANGE',
    LONGITUDE_OUT_OF_RANGE: 'LONGITUDE_OUT_OF_RANGE',
    NOT_A_NUMBER: 'NOT_A_NUMBER'
  }
};

/**
 * Map Manager Module Contract
 */
const MapManagerContract = {
  /**
   * Initialize a new map instance
   * @param {string} containerId - DOM element ID for map container
   * @returns {Object} - Map instance object
   */
  init: function(containerId) {
    // Implementation should:
    // 1. Create Leaflet map instance
    // 2. Set default view (0, 0, zoom 2)
    // 3. Add OpenStreetMap tiles
    // 4. Return map wrapper object
    throw new Error("Not implemented");
  },

  /**
   * Set map view to specific coordinates
   * @param {Object} map - Map instance
   * @param {Object} coord - {latitude: number, longitude: number}
   * @param {number} zoom - Zoom level (2-18)
   */
  setView: function(map, coord, zoom) {
    // Implementation should:
    // 1. Pan to coordinates
    // 2. Set zoom level
    // 3. Animate transition
    throw new Error("Not implemented");
  },

  /**
   * Add a marker to the map
   * @param {Object} map - Map instance
   * @param {Object} coord - {latitude: number, longitude: number}
   * @returns {Object} - Marker instance
   */
  addMarker: function(map, coord) {
    // Implementation should:
    // 1. Create marker at coordinates
    // 2. Add to map
    // 3. Store reference
    // 4. Return marker object
    throw new Error("Not implemented");
  },

  /**
   * Remove a specific marker
   * @param {Object} map - Map instance
   * @param {Object} marker - Marker to remove
   */
  removeMarker: function(map, marker) {
    // Implementation should:
    // 1. Remove from map
    // 2. Clean up references
    throw new Error("Not implemented");
  },

  /**
   * Clear all markers from map
   * @param {Object} map - Map instance
   */
  clearAllMarkers: function(map) {
    // Implementation should:
    // 1. Remove all markers
    // 2. Clear marker array
    throw new Error("Not implemented");
  },

  // Default configuration
  DEFAULTS: {
    INITIAL_ZOOM: 2,
    LOCATION_ZOOM: 15,
    MIN_ZOOM: 2,
    MAX_ZOOM: 18,
    INITIAL_CENTER: {latitude: 0, longitude: 0}
  }
};

/**
 * Application Controller Contract
 * Orchestrates interaction between UI, validator, and map
 */
const AppControllerContract = {
  /**
   * Initialize the application
   */
  init: function() {
    // Implementation should:
    // 1. Initialize map
    // 2. Setup event listeners
    // 3. Display initial state
    throw new Error("Not implemented");
  },

  /**
   * Handle coordinate input from user
   * @param {string} input - User input string
   */
  handleCoordinateInput: function(input) {
    // Implementation should:
    // 1. Validate input
    // 2. Display errors or update map
    // 3. Add marker if valid
    throw new Error("Not implemented");
  },

  /**
   * Display error message to user
   * @param {string} message - Error message
   */
  showError: function(message) {
    // Implementation should:
    // 1. Show error in UI
    // 2. Style appropriately
    // 3. Auto-hide after delay
    throw new Error("Not implemented");
  },

  /**
   * Clear error messages
   */
  clearError: function() {
    // Implementation should:
    // 1. Remove error from UI
    throw new Error("Not implemented");
  }
};

/**
 * DOM Interface Contract
 * Defines expected DOM elements and their interactions
 */
const DOMContract = {
  // Required element IDs
  ELEMENTS: {
    MAP_CONTAINER: 'map',
    COORDINATE_INPUT: 'coordinate-input',
    SUBMIT_BUTTON: 'submit-btn',
    ERROR_DISPLAY: 'error-message',
    LOADING_INDICATOR: 'loading'
  },

  // Required element attributes
  ATTRIBUTES: {
    INPUT_PLACEHOLDER: 'Enter GPS coordinates (e.g., 40.7128, -74.0060)',
    BUTTON_TEXT: 'Show Location',
    MAP_HEIGHT: '500px'
  },

  // Event types
  EVENTS: {
    INPUT_SUBMIT: 'submit',
    INPUT_CHANGE: 'input',
    MAP_READY: 'mapready',
    MARKER_ADDED: 'markeradded'
  }
};

// Export contracts for testing
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    CoordinateValidatorContract,
    MapManagerContract,
    AppControllerContract,
    DOMContract
  };
}