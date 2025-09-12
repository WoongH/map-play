/**
 * GPS Coordinate Validation Module
 * Validates and parses GPS coordinates in decimal degrees format
 * 
 * @author Interactive Map Team
 * @version 1.0.0
 */

/**
 * Validates GPS coordinates in decimal degrees format
 * Supports format: "latitude, longitude" (e.g., "40.7128, -74.0060")
 * 
 * @class CoordinateValidator
 */
class CoordinateValidator {
    constructor() {
        // Configuration constants
        this.MIN_LATITUDE = -90;
        this.MAX_LATITUDE = 90;
        this.MIN_LONGITUDE = -180;
        this.MAX_LONGITUDE = 180;
        
        // Error messages
        this.ERROR_MESSAGES = {
            EMPTY_INPUT: 'Please enter coordinates',
            INVALID_FORMAT: 'Invalid format. Use: latitude, longitude',
            INVALID_NUMBERS: 'Coordinates must be valid numbers',
            LATITUDE_OUT_OF_RANGE: `Latitude must be between ${this.MIN_LATITUDE} and ${this.MAX_LATITUDE} degrees`,
            LONGITUDE_OUT_OF_RANGE: `Longitude must be between ${this.MIN_LONGITUDE} and ${this.MAX_LONGITUDE} degrees`
        };
    }

    /**
     * Validates a coordinate string and returns validation result
     * 
     * @param {string} coordinateString - The coordinate string to validate
     * @returns {Object} Validation result object
     * @property {boolean} isValid - Whether the coordinates are valid
     * @property {number|null} latitude - Parsed latitude (if valid)
     * @property {number|null} longitude - Parsed longitude (if valid)  
     * @property {string|null} error - Error message (if invalid)
     */
    validateCoordinates(coordinateString) {
        // Handle null, undefined, or empty input
        if (!coordinateString || coordinateString.trim() === '') {
            return {
                isValid: false,
                latitude: null,
                longitude: null,
                error: this.ERROR_MESSAGES.EMPTY_INPUT
            };
        }

        // Parse coordinates from string
        const parsed = this.parseCoordinates(coordinateString);
        
        if (!parsed) {
            return {
                isValid: false,
                latitude: null,
                longitude: null,
                error: this.ERROR_MESSAGES.INVALID_FORMAT
            };
        }

        const { latitude, longitude } = parsed;

        // Check if coordinates are valid numbers
        if (isNaN(latitude) || isNaN(longitude)) {
            return {
                isValid: false,
                latitude: null,
                longitude: null,
                error: this.ERROR_MESSAGES.INVALID_NUMBERS
            };
        }

        // Validate latitude range
        if (!this.isValidLatitude(latitude)) {
            return {
                isValid: false,
                latitude: null,
                longitude: null,
                error: this.ERROR_MESSAGES.LATITUDE_OUT_OF_RANGE
            };
        }

        // Validate longitude range
        if (!this.isValidLongitude(longitude)) {
            return {
                isValid: false,
                latitude: null,
                longitude: null,
                error: this.ERROR_MESSAGES.LONGITUDE_OUT_OF_RANGE
            };
        }

        // All validations passed
        return {
            isValid: true,
            latitude: latitude,
            longitude: longitude,
            error: null
        };
    }

    /**
     * Parses coordinate string into latitude and longitude numbers
     * 
     * @param {string} coordinateString - The coordinate string to parse
     * @returns {Object|null} Parsed coordinates or null if invalid format
     * @property {number} latitude - Parsed latitude
     * @property {number} longitude - Parsed longitude
     */
    parseCoordinates(coordinateString) {
        if (!coordinateString || typeof coordinateString !== 'string') {
            return null;
        }

        // Remove extra whitespace and split by comma
        const parts = coordinateString.trim().split(',');
        
        // Must have exactly 2 parts
        if (parts.length !== 2) {
            return null;
        }

        // Parse latitude and longitude
        const latStr = parts[0].trim();
        const lonStr = parts[1].trim();
        
        // Check if parts are empty
        if (latStr === '' || lonStr === '') {
            return null;
        }

        const latitude = parseFloat(latStr);
        const longitude = parseFloat(lonStr);

        // Return parsed values
        return {
            latitude: latitude,
            longitude: longitude
        };
    }

    /**
     * Checks if a latitude value is within valid range
     * 
     * @param {number} latitude - The latitude to validate
     * @returns {boolean} True if latitude is valid
     */
    isValidLatitude(latitude) {
        return !isNaN(latitude) && 
               latitude >= this.MIN_LATITUDE && 
               latitude <= this.MAX_LATITUDE;
    }

    /**
     * Checks if a longitude value is within valid range
     * 
     * @param {number} longitude - The longitude to validate
     * @returns {boolean} True if longitude is valid
     */
    isValidLongitude(longitude) {
        return !isNaN(longitude) && 
               longitude >= this.MIN_LONGITUDE && 
               longitude <= this.MAX_LONGITUDE;
    }

    /**
     * Gets formatted coordinate string from latitude/longitude
     * 
     * @param {number} latitude - Latitude value
     * @param {number} longitude - Longitude value
     * @param {number} precision - Decimal places to include (default: 4)
     * @returns {string} Formatted coordinate string
     */
    formatCoordinates(latitude, longitude, precision = 4) {
        if (!this.isValidLatitude(latitude) || !this.isValidLongitude(longitude)) {
            throw new Error('Invalid coordinates provided for formatting');
        }

        const lat = parseFloat(latitude.toFixed(precision));
        const lon = parseFloat(longitude.toFixed(precision));
        
        return `${lat}, ${lon}`;
    }

    /**
     * Gets coordinate validation error message for specific error type
     * 
     * @param {string} errorType - The error type key
     * @returns {string} Error message
     */
    getErrorMessage(errorType) {
        return this.ERROR_MESSAGES[errorType] || 'Unknown validation error';
    }
}

// Export for both CommonJS (Node.js/Jest) and browser environments
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { CoordinateValidator };
} else if (typeof window !== 'undefined') {
    window.CoordinateValidator = CoordinateValidator;
}