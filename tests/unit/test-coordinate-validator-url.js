/**
 * Unit Tests for Enhanced Coordinate Validator (URL Support)
 * Tests URL-specific validation functionality for coordinate validator
 *
 * Following TDD methodology - these tests MUST FAIL initially
 */

const { CoordinateValidator } = require('../../src/coordinate-validator.js');

describe('CoordinateValidator URL Support', () => {
    let validator;

    beforeEach(() => {
        validator = new CoordinateValidator();
    });

    describe('validateURLCoordinates()', () => {
        test('should validate URL-decoded coordinate string', () => {
            const result = validator.validateURLCoordinates('40.7128,-74.0060');

            expect(result.isValid).toBe(true);
            expect(result.latitude).toBe(40.7128);
            expect(result.longitude).toBe(-74.0060);
            expect(result.error).toBeNull();
        });

        test('should validate URL-encoded coordinate string with %2C', () => {
            const result = validator.validateURLCoordinates('40.7128%2C-74.0060');

            expect(result.isValid).toBe(true);
            expect(result.latitude).toBe(40.7128);
            expect(result.longitude).toBe(-74.0060);
            expect(result.error).toBeNull();
        });

        test('should validate coordinates with spaces (URL decoded)', () => {
            const result = validator.validateURLCoordinates('40.7128, -74.0060');

            expect(result.isValid).toBe(true);
            expect(result.latitude).toBe(40.7128);
            expect(result.longitude).toBe(-74.0060);
        });

        test('should validate coordinates with URL-encoded spaces %20', () => {
            const result = validator.validateURLCoordinates('40.7128%2C%20-74.0060');

            expect(result.isValid).toBe(true);
            expect(result.latitude).toBe(40.7128);
            expect(result.longitude).toBe(-74.0060);
        });

        test('should handle multiple URL encoding levels', () => {
            // Double encoded comma: %252C
            const result = validator.validateURLCoordinates('40.7128%252C-74.0060');

            expect(result.isValid).toBe(true);
            expect(result.latitude).toBe(40.7128);
            expect(result.longitude).toBe(-74.0060);
        });

        test('should reject invalid URL-encoded coordinates', () => {
            const result = validator.validateURLCoordinates('invalid%2Ccoords');

            expect(result.isValid).toBe(false);
            expect(result.error).toContain('valid numbers');
        });

        test('should handle plus signs as spaces (URL encoding)', () => {
            const result = validator.validateURLCoordinates('40.7128,+-74.0060');

            expect(result.isValid).toBe(true);
            expect(result.latitude).toBe(40.7128);
            expect(result.longitude).toBe(-74.0060);
        });

        test('should validate negative coordinates in URL format', () => {
            const result = validator.validateURLCoordinates('-33.8688%2C151.2093');

            expect(result.isValid).toBe(true);
            expect(result.latitude).toBe(-33.8688);
            expect(result.longitude).toBe(151.2093);
        });

        test('should handle empty or null input', () => {
            expect(validator.validateURLCoordinates('').isValid).toBe(false);
            expect(validator.validateURLCoordinates(null).isValid).toBe(false);
            expect(validator.validateURLCoordinates(undefined).isValid).toBe(false);
        });
    });

    describe('parseURLCoordinates()', () => {
        test('should parse URL-encoded coordinate string', () => {
            const result = validator.parseURLCoordinates('51.5074%2C-0.1278');

            expect(result.latitude).toBe(51.5074);
            expect(result.longitude).toBe(-0.1278);
        });

        test('should parse coordinate string with URL-encoded spaces', () => {
            const result = validator.parseURLCoordinates('51.5074%2C%20-0.1278');

            expect(result.latitude).toBe(51.5074);
            expect(result.longitude).toBe(-0.1278);
        });

        test('should parse normal comma-separated coordinates', () => {
            const result = validator.parseURLCoordinates('0,0');

            expect(result.latitude).toBe(0);
            expect(result.longitude).toBe(0);
        });

        test('should return null for malformed URL coordinates', () => {
            const result = validator.parseURLCoordinates('malformed%2Ccoords%2Cextra');

            expect(result).toBeNull();
        });

        test('should handle URL decoding errors gracefully', () => {
            const result = validator.parseURLCoordinates('40.7128%');

            // Should either return null or handle gracefully
            expect(result === null || typeof result === 'object').toBe(true);
        });
    });

    describe('formatCoordinatesForURL()', () => {
        test('should format coordinates for URL with proper encoding', () => {
            const result = validator.formatCoordinatesForURL(40.7128, -74.0060);

            expect(result).toMatch(/40\.7128%2C-74\.006\d*/);
        });

        test('should format with specified precision', () => {
            const result = validator.formatCoordinatesForURL(40.712812345, -74.006012345, 2);

            expect(result).toBe('40.71%2C-74.01');
        });

        test('should handle edge case coordinates', () => {
            const result = validator.formatCoordinatesForURL(-90, -180);

            expect(result).toBe('-90%2C-180');
        });

        test('should throw error for invalid coordinates', () => {
            expect(() => {
                validator.formatCoordinatesForURL(91, -74.0060);
            }).toThrow('Invalid coordinates provided for URL formatting');

            expect(() => {
                validator.formatCoordinatesForURL(40.7128, -181);
            }).toThrow('Invalid coordinates provided for URL formatting');
        });

        test('should handle zero coordinates', () => {
            const result = validator.formatCoordinatesForURL(0, 0);

            expect(result).toBe('0%2C0');
        });

        test('should maintain precision for small numbers', () => {
            const result = validator.formatCoordinatesForURL(0.0001, -0.0001, 4);

            expect(result).toBe('0.0001%2C-0.0001');
        });
    });

    describe('isValidURLCoordinateFormat()', () => {
        test('should validate URL-encoded coordinate format', () => {
            expect(validator.isValidURLCoordinateFormat('40.7128%2C-74.0060')).toBe(true);
        });

        test('should validate normal coordinate format', () => {
            expect(validator.isValidURLCoordinateFormat('40.7128,-74.0060')).toBe(true);
        });

        test('should validate coordinates with spaces', () => {
            expect(validator.isValidURLCoordinateFormat('40.7128, -74.0060')).toBe(true);
        });

        test('should validate coordinates with URL-encoded spaces', () => {
            expect(validator.isValidURLCoordinateFormat('40.7128%2C%20-74.0060')).toBe(true);
        });

        test('should reject malformed formats', () => {
            expect(validator.isValidURLCoordinateFormat('40.7128')).toBe(false);
            expect(validator.isValidURLCoordinateFormat('40.7128,-74.0060,extra')).toBe(false);
            expect(validator.isValidURLCoordinateFormat('not-coords')).toBe(false);
        });

        test('should handle empty input', () => {
            expect(validator.isValidURLCoordinateFormat('')).toBe(false);
            expect(validator.isValidURLCoordinateFormat(null)).toBe(false);
            expect(validator.isValidURLCoordinateFormat(undefined)).toBe(false);
        });
    });

    describe('decodeURLCoordinateString()', () => {
        test('should decode URL-encoded coordinate string', () => {
            const result = validator.decodeURLCoordinateString('40.7128%2C-74.0060');

            expect(result).toBe('40.7128,-74.0060');
        });

        test('should decode coordinate string with spaces', () => {
            const result = validator.decodeURLCoordinateString('40.7128%2C%20-74.0060');

            expect(result).toBe('40.7128, -74.0060');
        });

        test('should handle already decoded strings', () => {
            const result = validator.decodeURLCoordinateString('40.7128,-74.0060');

            expect(result).toBe('40.7128,-74.0060');
        });

        test('should handle plus signs as spaces', () => {
            const result = validator.decodeURLCoordinateString('40.7128,+-74.0060');

            expect(result).toBe('40.7128, -74.0060');
        });

        test('should handle multiple encoding levels', () => {
            const result = validator.decodeURLCoordinateString('40.7128%252C-74.0060');

            expect(result).toBe('40.7128,-74.0060');
        });

        test('should handle malformed URL encoding gracefully', () => {
            const result = validator.decodeURLCoordinateString('40.7128%');

            // Should return original string if decoding fails
            expect(typeof result).toBe('string');
        });

        test('should handle empty input', () => {
            expect(validator.decodeURLCoordinateString('')).toBe('');
            expect(validator.decodeURLCoordinateString(null)).toBe('');
            expect(validator.decodeURLCoordinateString(undefined)).toBe('');
        });
    });

    describe('Integration with existing methods', () => {
        test('should maintain backward compatibility with validateCoordinates()', () => {
            // Test that existing functionality still works
            const result = validator.validateCoordinates('40.7128, -74.0060');

            expect(result.isValid).toBe(true);
            expect(result.latitude).toBe(40.7128);
            expect(result.longitude).toBe(-74.0060);
        });

        test('should work with formatCoordinates() unchanged', () => {
            const result = validator.formatCoordinates(40.7128, -74.0060, 4);

            expect(result).toMatch(/40\.7128, -74\.006\d*/);
        });

        test('should preserve existing error messages', () => {
            const result = validator.validateCoordinates('91, -74.0060');

            expect(result.isValid).toBe(false);
            expect(result.error).toContain('Latitude must be between');
        });
    });

    describe('URL coordinate validation edge cases', () => {
        test('should handle coordinates at boundary values via URL', () => {
            const validCases = [
                '90%2C180',    // Maximum valid
                '-90%2C-180',  // Minimum valid
                '0%2C0'        // Zero coordinates
            ];

            validCases.forEach(coords => {
                const result = validator.validateURLCoordinates(coords);
                expect(result.isValid).toBe(true);
            });
        });

        test('should reject coordinates beyond boundaries via URL', () => {
            const invalidCases = [
                '91%2C-74.0060',   // Latitude too high
                '-91%2C-74.0060',  // Latitude too low
                '40.7128%2C181',   // Longitude too high
                '40.7128%2C-181'   // Longitude too low
            ];

            invalidCases.forEach(coords => {
                const result = validator.validateURLCoordinates(coords);
                expect(result.isValid).toBe(false);
            });
        });

        test('should handle high precision coordinates', () => {
            const result = validator.validateURLCoordinates('40.7128123456%2C-74.0060654321');

            expect(result.isValid).toBe(true);
            expect(result.latitude).toBe(40.7128123456);
            expect(result.longitude).toBe(-74.0060654321);
        });
    });
});