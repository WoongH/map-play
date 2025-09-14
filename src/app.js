/**
 * Main Application Controller
 * Orchestrates coordinate validation, map management, and user interface
 * 
 * @author Interactive Map Team
 * @version 1.0.0
 */

/**
 * Main application controller that coordinates all modules
 * Handles user input, validation, and map updates
 * 
 * @class App
 */
class App {
    constructor() {
        this.coordinateValidator = null;
        this.mapManager = null;
        this.urlParser = null;
        this.inputElement = null;
        this.errorElement = null;
        this.debounceTimer = null;
        this.debounceDelay = 300; // ms
        this.urlSyncEnabled = false;

        // Bind methods to preserve 'this' context
        this.handleInput = this.handleInput.bind(this);
        this.handleKeyDown = this.handleKeyDown.bind(this);
        this.handleMapClick = this.handleMapClick.bind(this);
        this.handleWindowResize = this.handleWindowResize.bind(this);
        this.handlePopState = this.handlePopState.bind(this);
    }

    /**
     * Initializes the application
     * Sets up modules, DOM elements, and event handlers
     */
    initialize() {
        try {
            // Initialize modules
            this.coordinateValidator = new CoordinateValidator();
            this.mapManager = new MapManager('map');

            // Initialize URLParser (global or imported)
            const URLParserClass = (typeof window !== 'undefined' && window.URLParser) ? window.URLParser : URLParser;
            this.urlParser = new URLParserClass();

            // Get DOM elements
            this.inputElement = document.getElementById('coordinates');
            this.errorElement = document.getElementById('error-message');

            if (!this.inputElement) {
                throw new Error('Coordinates input element not found');
            }

            if (!this.errorElement) {
                throw new Error('Error message element not found');
            }

            // Set up event handlers
            this.setupEventHandlers();

            // Set up keyboard shortcuts
            this.mapManager.setupKeyboardShortcuts();

            // Initialize from URL parameters
            this.initializeFromURL();

            // Enable URL synchronization
            this.enableURLSync();

            console.log('Interactive Map Application initialized successfully');

        } catch (error) {
            console.error('Failed to initialize application:', error);
            this.showError('Application failed to initialize. Please refresh the page.');
        }
    }

    /**
     * Sets up all event handlers for the application
     */
    setupEventHandlers() {
        // Input event with debouncing
        this.inputElement.addEventListener('input', this.handleInput);

        // Keydown event for Enter key immediate processing
        this.inputElement.addEventListener('keydown', this.handleKeyDown);

        // Paste event
        this.inputElement.addEventListener('paste', (event) => {
            // Give paste event time to complete, then validate
            setTimeout(() => {
                this.handleInput();
            }, 10);
        });

        // Map click event to update coordinates input
        this.mapManager.onMapClick(this.handleMapClick);

        // Window resize event for responsive map
        window.addEventListener('resize', this.handleWindowResize);

        // Focus events for accessibility
        this.inputElement.addEventListener('focus', () => {
            this.inputElement.setAttribute('aria-describedby', 'error-message');
        });
    }

    /**
     * Handles input changes with debouncing
     * 
     * @param {Event} event - Input event
     */
    handleInput(event) {
        // Clear existing debounce timer
        if (this.debounceTimer) {
            clearTimeout(this.debounceTimer);
        }

        // Set new debounce timer
        this.debounceTimer = setTimeout(() => {
            this.validateAndUpdateMap();
        }, this.debounceDelay);
    }

    /**
     * Handles keydown events for immediate processing on Enter
     * 
     * @param {KeyboardEvent} event - Keydown event
     */
    handleKeyDown(event) {
        if (event.key === 'Enter') {
            event.preventDefault();
            
            // Clear debounce timer and validate immediately
            if (this.debounceTimer) {
                clearTimeout(this.debounceTimer);
            }
            
            this.validateAndUpdateMap();
        }
    }

    /**
     * Validates current input and updates map if valid
     */
    validateAndUpdateMap() {
        const coordinateString = this.inputElement.value.trim();

        // Handle empty input
        if (coordinateString === '') {
            this.clearError();
            this.clearSuccessState();
            this.mapManager.removeMarker();
            return;
        }

        // Validate coordinates
        const validationResult = this.coordinateValidator.validateCoordinates(coordinateString);

        if (validationResult.isValid) {
            // Valid coordinates - update map
            this.handleValidCoordinates(validationResult.latitude, validationResult.longitude);
        } else {
            // Invalid coordinates - show error
            this.handleInvalidCoordinates(validationResult.error);
        }
    }

    /**
     * Handles valid coordinates by updating map and showing success state
     *
     * @param {number} latitude - Valid latitude
     * @param {number} longitude - Valid longitude
     */
    handleValidCoordinates(latitude, longitude) {
        try {
            // Clear any existing errors
            this.clearError();

            // Show success state
            this.showSuccessState();

            // Update map location
            this.mapManager.updateLocation(latitude, longitude);

            // Add marker with coordinate popup
            const popupContent = `${latitude}, ${longitude}`;
            this.mapManager.addMarker(latitude, longitude, popupContent);

            // Update URL if sync is enabled
            this.updateURL();

        } catch (error) {
            console.error('Error updating map:', error);
            this.showError('Error updating map location');
        }
    }

    /**
     * Handles invalid coordinates by showing error message
     * 
     * @param {string} errorMessage - Error message to display
     */
    handleInvalidCoordinates(errorMessage) {
        this.showError(errorMessage);
        this.clearSuccessState();
    }

    /**
     * Handles map click events to update input field
     *
     * @param {Object} event - Leaflet map click event
     */
    handleMapClick(event) {
        if (event.latlng) {
            const lat = event.latlng.lat;
            const lng = event.latlng.lng;

            // Format coordinates to 4 decimal places
            const formattedCoordinates = this.coordinateValidator.formatCoordinates(lat, lng, 4);

            // Update input field
            this.inputElement.value = formattedCoordinates;

            // Trigger validation
            this.validateAndUpdateMap();
        }
    }

    /**
     * Handles window resize events for responsive map
     */
    handleWindowResize() {
        // Debounce resize events
        if (this.resizeTimer) {
            clearTimeout(this.resizeTimer);
        }

        this.resizeTimer = setTimeout(() => {
            this.mapManager.resize();
        }, 150);
    }

    /**
     * Shows error message and updates input state
     * 
     * @param {string} message - Error message to display
     */
    showError(message) {
        if (this.errorElement) {
            this.errorElement.textContent = message;
            this.errorElement.classList.add('show');
        }

        if (this.inputElement) {
            this.inputElement.setAttribute('aria-invalid', 'true');
            this.inputElement.classList.remove('success');
            this.inputElement.classList.add('error');
        }
    }

    /**
     * Clears error message and updates input state
     */
    clearError() {
        if (this.errorElement) {
            this.errorElement.textContent = '';
            this.errorElement.classList.remove('show');
        }

        if (this.inputElement) {
            this.inputElement.setAttribute('aria-invalid', 'false');
            this.inputElement.classList.remove('error');
        }
    }

    /**
     * Shows success state for valid input
     */
    showSuccessState() {
        if (this.inputElement) {
            this.inputElement.classList.add('success');
            this.inputElement.setAttribute('aria-invalid', 'false');
        }
    }

    /**
     * Clears success state
     */
    clearSuccessState() {
        if (this.inputElement) {
            this.inputElement.classList.remove('success');
        }
    }

    /**
     * Gets current coordinate values from input
     * 
     * @returns {Object|null} Coordinates object or null if invalid
     */
    getCurrentCoordinates() {
        const coordinateString = this.inputElement?.value?.trim();
        if (!coordinateString) return null;

        const validationResult = this.coordinateValidator.validateCoordinates(coordinateString);
        if (validationResult.isValid) {
            return {
                latitude: validationResult.latitude,
                longitude: validationResult.longitude
            };
        }

        return null;
    }

    /**
     * Sets coordinate values in input field
     * 
     * @param {number} latitude - Latitude value
     * @param {number} longitude - Longitude value
     */
    setCoordinates(latitude, longitude) {
        if (this.inputElement && this.coordinateValidator) {
            try {
                const formatted = this.coordinateValidator.formatCoordinates(latitude, longitude);
                this.inputElement.value = formatted;
                this.validateAndUpdateMap();
            } catch (error) {
                console.error('Error setting coordinates:', error);
            }
        }
    }

    /**
     * Clears all input and map state
     */
    clear() {
        if (this.inputElement) {
            this.inputElement.value = '';
        }

        this.clearError();
        this.clearSuccessState();
        this.mapManager.removeMarker();
    }

    /**
     * Initializes application from URL parameters
     */
    initializeFromURL() {
        if (!this.urlParser) {
            return;
        }

        try {
            const params = this.urlParser.parse();
            const validation = this.urlParser.validate(params);

            if (!validation.isValid) {
                if (validation.errors.length > 0) {
                    this.showError(validation.errors[0]);
                }
                return;
            }

            // Load coordinates from URL
            if (params.latitude && params.longitude) {
                // Format coordinates for display
                const formattedCoords = this.coordinateValidator.formatCoordinates(
                    params.latitude,
                    params.longitude
                );

                // Set input field value
                this.inputElement.value = formattedCoords;

                // Update map
                this.handleValidCoordinates(params.latitude, params.longitude);

                // Set zoom if specified
                if (params.zoom) {
                    const zoom = parseInt(params.zoom);
                    this.mapManager.updateLocation(params.latitude, params.longitude, zoom);
                }
            }
        } catch (error) {
            console.error('Error initializing from URL:', error);
        }
    }

    /**
     * Enables URL synchronization with coordinate changes
     */
    enableURLSync() {
        this.urlSyncEnabled = true;

        // Set up browser history handling
        this.setupHistoryHandling();
    }

    /**
     * Disables URL synchronization
     */
    disableURLSync() {
        this.urlSyncEnabled = false;
    }

    /**
     * Sets up browser history handling for back/forward navigation
     */
    setupHistoryHandling() {
        if (typeof window !== 'undefined' && window.addEventListener) {
            window.addEventListener('popstate', this.handlePopState);
        }
    }

    /**
     * Handles browser back/forward navigation
     *
     * @param {PopStateEvent} event - Browser popstate event
     */
    handlePopState(event) {
        // Temporarily disable URL sync to prevent loops
        const wasEnabled = this.urlSyncEnabled;
        this.urlSyncEnabled = false;

        try {
            // Re-initialize from current URL
            this.initializeFromURL();
        } finally {
            // Re-enable URL sync
            this.urlSyncEnabled = wasEnabled;
        }
    }

    /**
     * Updates URL with current coordinates
     */
    updateURL() {
        if (!this.urlSyncEnabled || !this.urlParser) {
            return;
        }

        const coordinates = this.getCurrentCoordinates();
        if (coordinates) {
            try {
                const zoom = this.mapManager.getCurrentZoom();
                const marker = this.mapManager.currentMarker !== null;

                this.urlParser.updateURL(coordinates.latitude, coordinates.longitude, {
                    zoom: zoom,
                    marker: marker
                });
            } catch (error) {
                console.warn('Failed to update URL:', error);
            }
        }
    }

    /**
     * Destroys the application and cleans up resources
     */
    destroy() {
        // Clear timers
        if (this.debounceTimer) {
            clearTimeout(this.debounceTimer);
        }
        if (this.resizeTimer) {
            clearTimeout(this.resizeTimer);
        }

        // Remove event listeners
        if (this.inputElement) {
            this.inputElement.removeEventListener('input', this.handleInput);
            this.inputElement.removeEventListener('keydown', this.handleKeyDown);
        }

        window.removeEventListener('resize', this.handleWindowResize);
        window.removeEventListener('popstate', this.handlePopState);

        // Destroy map
        if (this.mapManager) {
            this.mapManager.destroy();
        }

        // Clear references
        this.coordinateValidator = null;
        this.mapManager = null;
        this.urlParser = null;
        this.inputElement = null;
        this.errorElement = null;
        this.urlSyncEnabled = false;
    }
}

// Auto-initialize when DOM is ready
if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', () => {
        // Create global app instance
        window.mapApp = new App();
        window.mapApp.initialize();
    });
}

// Export for both CommonJS (Node.js/Jest) and browser environments
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { App };
} else if (typeof window !== 'undefined') {
    window.App = App;
}