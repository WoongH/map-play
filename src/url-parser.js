/**
 * URL Parameter Parser Module
 * Handles parsing, validation, and building of URL parameters for GPS coordinates
 *
 * @author Interactive Map Team
 * @version 1.0.0
 */

/**
 * Parses and manages URL parameters for GPS coordinates and map state
 * Supports format: ?coords=lat,lng&zoom=15&marker=true
 *
 * @class URLParser
 */
class URLParser {
    constructor() {
        // URL parameter names
        this.PARAM_NAMES = {
            COORDS: 'coords',
            ZOOM: 'zoom',
            MARKER: 'marker'
        };

        // Default values
        this.DEFAULTS = {
            ZOOM: 15,
            MARKER: true
        };

        // Validation ranges
        this.VALIDATION = {
            MIN_ZOOM: 2,
            MAX_ZOOM: 18,
            MIN_LATITUDE: -90,
            MAX_LATITUDE: 90,
            MIN_LONGITUDE: -180,
            MAX_LONGITUDE: 180
        };
    }

    /**
     * Parses URL parameters from current URL or provided URL string
     *
     * @param {string} urlString - Optional URL string to parse (defaults to window.location)
     * @returns {Object} Parsed parameters object
     */
    parse(urlString = null) {
        try {
            // Handle null, undefined, or empty input
            if (!urlString) {
                // Try to get from browser location if available
                if (typeof window !== 'undefined' && window.location) {
                    urlString = window.location.search;
                } else {
                    return {};
                }
            }

            // Handle empty or malformed URLs
            if (!urlString || typeof urlString !== 'string') {
                return {};
            }

            // Parse URL to get search params
            let searchParams;
            if (this.isURLSearchParamsSupported()) {
                // Use native URLSearchParams if available
                const url = new URL(urlString.startsWith('http') ? urlString : `https://example.com${urlString.startsWith('?') ? urlString : '?' + urlString}`);
                searchParams = url.searchParams;
            } else {
                // Fallback for older browsers
                searchParams = this._parseSearchParamsFallback(urlString);
            }

            const result = {};

            // Parse all parameters
            if (searchParams.forEach) {
                searchParams.forEach((value, key) => {
                    result[key] = value;
                });
            } else {
                // Handle fallback object
                for (const key in searchParams) {
                    if (searchParams.hasOwnProperty(key)) {
                        result[key] = searchParams[key];
                    }
                }
            }

            // Parse coordinates if present
            if (result[this.PARAM_NAMES.COORDS]) {
                const coordsString = this._decodeCoordinateString(result[this.PARAM_NAMES.COORDS]);
                const parsedCoords = this._parseCoordinateString(coordsString);

                if (parsedCoords) {
                    result.latitude = parsedCoords.latitude;
                    result.longitude = parsedCoords.longitude;
                }
            }

            return result;
        } catch (error) {
            console.error('Error parsing URL:', error);
            return {};
        }
    }

    /**
     * Validates URL parameters for correctness
     *
     * @param {Object} params - Parameters object to validate
     * @returns {Object} Validation result with isValid flag and errors
     */
    validate(params) {
        const errors = [];

        if (!params || typeof params !== 'object') {
            return {
                isValid: true,
                errors: []
            };
        }

        // Validate coordinates if present
        if (params[this.PARAM_NAMES.COORDS]) {
            const coordsString = this._decodeCoordinateString(params[this.PARAM_NAMES.COORDS]);
            const parsedCoords = this._parseCoordinateString(coordsString);

            if (!parsedCoords) {
                errors.push('Invalid coordinates format');
            } else {
                // Validate latitude range
                if (parsedCoords.latitude < this.VALIDATION.MIN_LATITUDE || parsedCoords.latitude > this.VALIDATION.MAX_LATITUDE) {
                    errors.push('Latitude out of range');
                }

                // Validate longitude range
                if (parsedCoords.longitude < this.VALIDATION.MIN_LONGITUDE || parsedCoords.longitude > this.VALIDATION.MAX_LONGITUDE) {
                    errors.push('Longitude out of range');
                }
            }
        }

        // Validate zoom level if present
        if (params[this.PARAM_NAMES.ZOOM]) {
            const zoom = parseInt(params[this.PARAM_NAMES.ZOOM]);
            if (isNaN(zoom) || zoom < this.VALIDATION.MIN_ZOOM || zoom > this.VALIDATION.MAX_ZOOM) {
                errors.push('Zoom level out of range');
            }
        }

        // Validate marker parameter if present
        if (params[this.PARAM_NAMES.MARKER]) {
            const validMarkerValues = ['true', 'false', '1', '0'];
            if (!validMarkerValues.includes(params[this.PARAM_NAMES.MARKER])) {
                errors.push('Invalid marker value');
            }
        }

        return {
            isValid: errors.length === 0,
            errors: errors
        };
    }

    /**
     * Builds URL parameters string from coordinates and options
     *
     * @param {number} latitude - Latitude coordinate
     * @param {number} longitude - Longitude coordinate
     * @param {Object} options - Additional options (zoom, marker)
     * @returns {string} URL parameters string
     */
    build(latitude, longitude, options = {}) {
        // Validate coordinates
        if (latitude < this.VALIDATION.MIN_LATITUDE || latitude > this.VALIDATION.MAX_LATITUDE) {
            throw new Error('Invalid latitude');
        }
        if (longitude < this.VALIDATION.MIN_LONGITUDE || longitude > this.VALIDATION.MAX_LONGITUDE) {
            throw new Error('Invalid longitude');
        }

        const params = [];

        // Add coordinates (URL encoded)
        const coordsString = `${latitude},${longitude}`;
        params.push(`${this.PARAM_NAMES.COORDS}=${encodeURIComponent(coordsString)}`);

        // Add zoom if specified
        if (options.zoom !== undefined) {
            params.push(`${this.PARAM_NAMES.ZOOM}=${options.zoom}`);
        }

        // Add marker if specified
        if (options.marker !== undefined) {
            params.push(`${this.PARAM_NAMES.MARKER}=${options.marker}`);
        }

        return params.join('&');
    }

    /**
     * Updates current URL with new parameters without page reload
     *
     * @param {number} latitude - Latitude coordinate
     * @param {number} longitude - Longitude coordinate
     * @param {Object} options - Additional options (zoom, marker)
     */
    updateURL(latitude, longitude, options = {}) {
        if (typeof window === 'undefined' || !window.history || !window.history.pushState) {
            // Browser doesn't support history API
            return;
        }

        try {
            // Get current URL parameters
            const currentParams = new URLSearchParams(window.location.search);

            // Update coordinates
            currentParams.set(this.PARAM_NAMES.COORDS, `${latitude},${longitude}`);

            // Update zoom if provided
            if (options.zoom !== undefined) {
                currentParams.set(this.PARAM_NAMES.ZOOM, options.zoom.toString());
            }

            // Update marker if provided
            if (options.marker !== undefined) {
                currentParams.set(this.PARAM_NAMES.MARKER, options.marker.toString());
            }

            // Build new URL
            const newUrl = `${window.location.pathname}?${currentParams.toString()}`;

            // Update URL without page reload
            window.history.pushState(null, '', newUrl);
        } catch (error) {
            console.warn('Failed to update URL:', error);
        }
    }

    /**
     * Checks if URLSearchParams is supported with fallback
     *
     * @returns {boolean} True if URLSearchParams is available
     */
    isURLSearchParamsSupported() {
        return typeof URLSearchParams !== 'undefined' && typeof URL !== 'undefined';
    }

    /**
     * Fallback method to parse search parameters for older browsers
     *
     * @private
     * @param {string} urlString - URL string to parse
     * @returns {Object} Parsed parameters object
     */
    _parseSearchParamsFallback(urlString) {
        const params = {};

        // Extract query string
        let queryString = urlString;
        if (queryString.includes('?')) {
            queryString = queryString.split('?')[1];
        }
        if (queryString.includes('#')) {
            queryString = queryString.split('#')[0];
        }

        if (!queryString) {
            return params;
        }

        // Parse key-value pairs
        const pairs = queryString.split('&');
        for (const pair of pairs) {
            if (pair) {
                const [key, value = ''] = pair.split('=');
                if (key) {
                    params[decodeURIComponent(key)] = decodeURIComponent(value);
                }
            }
        }

        return params;
    }

    /**
     * Decodes a URL-encoded coordinate string
     *
     * @private
     * @param {string} coordsString - URL-encoded coordinate string
     * @returns {string} Decoded coordinate string
     */
    _decodeCoordinateString(coordsString) {
        if (!coordsString || typeof coordsString !== 'string') {
            return '';
        }

        try {
            // Handle multiple levels of encoding
            let decoded = coordsString;
            let previousDecoded = '';

            // Keep decoding until no more changes occur
            while (decoded !== previousDecoded) {
                previousDecoded = decoded;
                decoded = decodeURIComponent(decoded);
            }

            // Handle plus signs as spaces
            decoded = decoded.replace(/\+/g, ' ');

            return decoded;
        } catch (error) {
            console.warn('Failed to decode coordinate string:', error);
            return coordsString; // Return original if decoding fails
        }
    }

    /**
     * Parses a coordinate string into latitude and longitude
     *
     * @private
     * @param {string} coordsString - Coordinate string to parse
     * @returns {Object|null} Parsed coordinates or null if invalid
     */
    _parseCoordinateString(coordsString) {
        if (!coordsString || typeof coordsString !== 'string') {
            return null;
        }

        // Split by comma
        const parts = coordsString.trim().split(',');
        if (parts.length !== 2) {
            return null;
        }

        const latStr = parts[0].trim();
        const lngStr = parts[1].trim();

        if (!latStr || !lngStr) {
            return null;
        }

        const latitude = parseFloat(latStr);
        const longitude = parseFloat(lngStr);

        if (isNaN(latitude) || isNaN(longitude)) {
            return null;
        }

        return {
            latitude: latitude,
            longitude: longitude
        };
    }
}

// Export for both CommonJS (Node.js/Jest) and browser environments
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { URLParser };
} else if (typeof window !== 'undefined') {
    window.URLParser = URLParser;
}