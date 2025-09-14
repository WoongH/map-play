/**
 * Map Management Module
 * Handles Leaflet.js map initialization, location updates, and marker management
 * 
 * @author Interactive Map Team
 * @version 1.0.0
 */

/**
 * Manages map operations including initialization, location updates, and markers
 * Uses Leaflet.js with OpenStreetMap tiles
 * 
 * @class MapManager
 */
class MapManager {
    constructor(mapElementId) {
        this.mapElementId = mapElementId;
        this.mapInstance = null;
        this.currentMarker = null;
        this.currentLatitude = 0;
        this.currentLongitude = 0;
        this.currentZoom = 2;
        this.keyboardShortcutsEnabled = false;
        
        // Configuration
        this.DEFAULT_ZOOM = 2;
        this.LOCATION_ZOOM = 15;
        this.MAX_ZOOM = 18;
        this.MIN_ZOOM = 2;
        
        // Validate map element exists
        const mapElement = document.getElementById(mapElementId);
        if (!mapElement) {
            throw new Error(`Map element with ID "${mapElementId}" not found`);
        }
        
        this.mapElement = mapElement;
        
        // Initialize map immediately
        this.initializeMap();
    }

    /**
     * Initializes the Leaflet map with OpenStreetMap tiles
     * Sets up default world view and tile layer
     */
    initializeMap() {
        try {
            // Create Leaflet map instance
            this.mapInstance = L.map(this.mapElementId, {
                zoomControl: true,
                scrollWheelZoom: true,
                doubleClickZoom: true,
                touchZoom: true,
                dragging: true,
                keyboard: true,
                attributionControl: true
            });

            // Set initial view to world coordinates
            this.mapInstance.setView([this.currentLatitude, this.currentLongitude], this.DEFAULT_ZOOM);

            // Add OpenStreetMap tile layer
            const tileLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                maxZoom: this.MAX_ZOOM,
                minZoom: this.MIN_ZOOM,
                attribution: '© OpenStreetMap contributors'
            });

            tileLayer.addTo(this.mapInstance);

            // Hide loading indicator once map is ready
            this.mapInstance.on('load', () => {
                this.setLoadingState(false);
            });

            // Set up map ready state
            this.mapInstance.whenReady(() => {
                this.setLoadingState(false);
            });

            // Initially hide loading (for initial render)
            this.setLoadingState(false);

        } catch (error) {
            console.error('Error initializing map:', error);
            this.setLoadingState(false);
            throw new Error(`Failed to initialize map: ${error.message}`);
        }
    }

    /**
     * Updates map location and zoom to specified coordinates
     * 
     * @param {number} latitude - Target latitude
     * @param {number} longitude - Target longitude
     * @param {number} zoom - Optional zoom level (defaults to LOCATION_ZOOM)
     */
    updateLocation(latitude, longitude, zoom = this.LOCATION_ZOOM) {
        // Validate coordinate ranges
        if (latitude < -90 || latitude > 90) {
            throw new Error('Latitude must be between -90 and 90');
        }
        if (longitude < -180 || longitude > 180) {
            throw new Error('Longitude must be between -180 and 180');
        }

        // Update current position
        this.currentLatitude = latitude;
        this.currentLongitude = longitude;
        this.currentZoom = zoom;

        // Show loading indicator
        this.setLoadingState(true);

        // Update map view
        if (this.mapInstance) {
            this.mapInstance.setView([latitude, longitude], zoom);
            
            // Hide loading after a brief delay to show visual feedback
            setTimeout(() => {
                this.setLoadingState(false);
            }, 500);
        }
    }

    /**
     * Adds a marker at specified coordinates
     * Removes any existing marker before adding new one
     * 
     * @param {number} latitude - Marker latitude
     * @param {number} longitude - Marker longitude
     * @param {string} popupContent - Optional popup content
     */
    addMarker(latitude, longitude, popupContent = null) {
        // Remove existing marker first
        this.removeMarker();

        // Create new marker
        this.currentMarker = L.marker([latitude, longitude]);

        // Add popup if content provided
        if (popupContent) {
            this.currentMarker.bindPopup(popupContent);
        }

        // Add marker to map
        if (this.mapInstance) {
            this.currentMarker.addTo(this.mapInstance);
        }
    }

    /**
     * Removes the current marker from the map
     */
    removeMarker() {
        if (this.currentMarker) {
            this.currentMarker.remove();
            this.currentMarker = null;
        }
    }

    /**
     * Removes all markers from the map (in v1, just removes current marker)
     */
    clearMarkers() {
        this.removeMarker();
    }

    /**
     * Gets current map bounds
     * 
     * @returns {Object} Map bounds with north, south, east, west properties
     */
    getMapBounds() {
        if (!this.mapInstance) {
            return null;
        }

        const bounds = this.mapInstance.getBounds();
        return {
            north: bounds.getNorth(),
            south: bounds.getSouth(),
            east: bounds.getEast(),
            west: bounds.getWest()
        };
    }

    /**
     * Invalidates map size for responsive updates
     * Call this after container size changes
     */
    resize() {
        if (this.mapInstance) {
            setTimeout(() => {
                this.mapInstance.invalidateSize();
            }, 100);
        }
    }

    /**
     * Shows or hides loading indicator
     * 
     * @param {boolean} isLoading - Whether to show loading indicator
     */
    setLoadingState(isLoading) {
        const loadingElement = document.getElementById('loading-indicator');
        if (loadingElement) {
            if (isLoading) {
                loadingElement.classList.add('show');
            } else {
                loadingElement.classList.remove('show');
            }
        }
    }

    /**
     * Sets up event handler for map clicks
     * 
     * @param {Function} handler - Click event handler function
     */
    onMapClick(handler) {
        if (this.mapInstance && typeof handler === 'function') {
            this.mapInstance.on('click', handler);
        }
    }

    /**
     * Sets up event handler for when map is ready
     * 
     * @param {Function} handler - Ready event handler function
     */
    onMapReady(handler) {
        if (this.mapInstance && typeof handler === 'function') {
            this.mapInstance.on('load', handler);
        }
    }

    /**
     * Sets up keyboard shortcuts for map navigation
     * Enables keyboard accessibility features
     */
    setupKeyboardShortcuts() {
        if (this.keyboardShortcutsEnabled) return;

        // Enable keyboard navigation on the map
        if (this.mapInstance) {
            this.mapInstance.keyboard.enable();
        }

        // Add custom keyboard shortcuts
        document.addEventListener('keydown', (event) => {
            // Only handle shortcuts when map is focused or no other input is focused
            const activeElement = document.activeElement;
            const isInputFocused = activeElement && (
                activeElement.tagName === 'INPUT' || 
                activeElement.tagName === 'TEXTAREA' ||
                activeElement.isContentEditable
            );

            if (isInputFocused) return;

            switch (event.key) {
                case '+':
                case '=':
                    event.preventDefault();
                    this.mapInstance?.zoomIn();
                    break;
                case '-':
                case '_':
                    event.preventDefault();
                    this.mapInstance?.zoomOut();
                    break;
                case 'r':
                case 'R':
                    event.preventDefault();
                    this.resize();
                    break;
            }
        });

        this.keyboardShortcutsEnabled = true;
    }

    /**
     * Focuses the map for screen reader accessibility
     */
    focusMap() {
        if (this.mapElement) {
            // Make map focusable
            this.mapElement.setAttribute('tabindex', '0');
            this.mapElement.focus();
            
            // Add ARIA label for screen readers
            this.mapElement.setAttribute('role', 'img');
            this.mapElement.setAttribute('aria-label', 'Interactive map showing GPS coordinates location');
        }
    }

    /**
     * Gets current map center coordinates
     * 
     * @returns {Object} Object with lat and lng properties
     */
    getCurrentCenter() {
        if (!this.mapInstance) {
            return { lat: this.currentLatitude, lng: this.currentLongitude };
        }

        const center = this.mapInstance.getCenter();
        return {
            lat: center.lat,
            lng: center.lng
        };
    }

    /**
     * Gets current map zoom level
     * 
     * @returns {number} Current zoom level
     */
    getCurrentZoom() {
        if (!this.mapInstance) {
            return this.currentZoom;
        }

        return this.mapInstance.getZoom();
    }

    /**
     * Initializes map from URL parameters
     *
     * @param {string} urlString - Optional URL string to parse (defaults to window.location)
     */
    initializeFromURL(urlString = null) {
        try {
            // Use global URLParser if available, otherwise create one
            const URLParserClass = (typeof window !== 'undefined' && window.URLParser) ? window.URLParser : URLParser;
            const urlParser = new URLParserClass();
            const params = urlParser.parse(urlString);
            const validation = urlParser.validate(params);

            if (!validation.isValid) {
                console.warn('Invalid URL parameters:', validation.errors);
                return;
            }

            // Initialize map from URL coordinates
            if (params.latitude && params.longitude) {
                const zoom = params.zoom ? parseInt(params.zoom) : this.LOCATION_ZOOM;
                this.updateLocation(params.latitude, params.longitude, zoom);

                // Add marker unless explicitly disabled
                const showMarker = params.marker === undefined || params.marker === 'true' || params.marker === '1';
                if (showMarker) {
                    const popupContent = `${params.latitude}, ${params.longitude}`;
                    this.addMarker(params.latitude, params.longitude, popupContent);
                }
            } else if (params.zoom) {
                // Just zoom without coordinates
                const zoom = parseInt(params.zoom);
                if (zoom >= this.MIN_ZOOM && zoom <= this.MAX_ZOOM) {
                    this.currentZoom = zoom;
                    if (this.mapInstance) {
                        this.mapInstance.setView([this.currentLatitude, this.currentLongitude], zoom);
                    }
                }
            }
        } catch (error) {
            console.error('Error initializing map from URL:', error);
        }
    }

    /**
     * Updates URL with current map state
     *
     * @param {Object} options - Additional options (preserveExisting)
     */
    updateURL(options = {}) {
        if (typeof window === 'undefined' || !window.URLParser) {
            return;
        }

        try {
            const urlParser = new URLParser();

            // Build URL parameters
            const urlOptions = {
                zoom: this.getCurrentZoom(),
                marker: this.currentMarker !== null
            };

            // Update URL
            urlParser.updateURL(this.currentLatitude, this.currentLongitude, urlOptions);
        } catch (error) {
            console.warn('Failed to update URL:', error);
        }
    }

    /**
     * Gets current map state as URL parameters
     *
     * @returns {Object} Current map state parameters
     */
    getCurrentURLState() {
        return {
            latitude: this.currentLatitude,
            longitude: this.currentLongitude,
            zoom: this.getCurrentZoom(),
            marker: this.currentMarker !== null
        };
    }

    /**
     * Destroys the map instance and cleans up resources
     */
    destroy() {
        if (this.currentMarker) {
            this.removeMarker();
        }

        if (this.mapInstance) {
            this.mapInstance.remove();
            this.mapInstance = null;
        }

        this.keyboardShortcutsEnabled = false;
    }
}

// Export for both CommonJS (Node.js/Jest) and browser environments
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { MapManager };
} else if (typeof window !== 'undefined') {
    window.MapManager = MapManager;
}