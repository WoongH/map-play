/**
 * Unit tests for coordinate-validator module
 * These tests define the contract for GPS coordinate validation functionality
 */

const { describe, test, expect, beforeEach } = require('@jest/globals');

describe('CoordinateValidator', () => {
  let validator;

  beforeEach(() => {
    // Import the module (will fail initially since it doesn't exist)
    // This is expected behavior for TDD - write tests first, then implement
    try {
      const module = require('../../src/coordinate-validator.js');
      validator = new module.CoordinateValidator();
    } catch (error) {
      // Expected to fail initially - tests should fail first in TDD
      validator = null;
    }
  });

  describe('validateCoordinates', () => {
    test('should return valid result for correct decimal degrees format', () => {
      expect(validator).not.toBeNull();
      
      const result = validator.validateCoordinates('40.7128, -74.0060');
      
      expect(result.isValid).toBe(true);
      expect(result.latitude).toBe(40.7128);
      expect(result.longitude).toBe(-74.0060);
      expect(result.error).toBeNull();
    });

    test('should handle coordinates with extra whitespace', () => {
      expect(validator).not.toBeNull();
      
      const result = validator.validateCoordinates('  40.7128,   -74.0060  ');
      
      expect(result.isValid).toBe(true);
      expect(result.latitude).toBe(40.7128);
      expect(result.longitude).toBe(-74.0060);
    });

    test('should reject invalid format - missing comma', () => {
      expect(validator).not.toBeNull();
      
      const result = validator.validateCoordinates('40.7128 -74.0060');
      
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Invalid format. Use: latitude, longitude');
    });

    test('should reject invalid format - only one coordinate', () => {
      expect(validator).not.toBeNull();
      
      const result = validator.validateCoordinates('40.7128');
      
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Invalid format. Use: latitude, longitude');
    });

    test('should reject latitude out of range (> 90)', () => {
      expect(validator).not.toBeNull();
      
      const result = validator.validateCoordinates('91.0, -74.0060');
      
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Latitude must be between -90 and 90 degrees');
    });

    test('should reject latitude out of range (< -90)', () => {
      expect(validator).not.toBeNull();
      
      const result = validator.validateCoordinates('-91.0, -74.0060');
      
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Latitude must be between -90 and 90 degrees');
    });

    test('should reject longitude out of range (> 180)', () => {
      expect(validator).not.toBeNull();
      
      const result = validator.validateCoordinates('40.7128, 181.0');
      
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Longitude must be between -180 and 180 degrees');
    });

    test('should reject longitude out of range (< -180)', () => {
      expect(validator).not.toBeNull();
      
      const result = validator.validateCoordinates('40.7128, -181.0');
      
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Longitude must be between -180 and 180 degrees');
    });

    test('should reject non-numeric coordinates', () => {
      expect(validator).not.toBeNull();
      
      const result = validator.validateCoordinates('abc, def');
      
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Coordinates must be valid numbers');
    });

    test('should handle empty string input', () => {
      expect(validator).not.toBeNull();
      
      const result = validator.validateCoordinates('');
      
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Please enter coordinates');
    });

    test('should handle null/undefined input', () => {
      expect(validator).not.toBeNull();
      
      const resultNull = validator.validateCoordinates(null);
      const resultUndefined = validator.validateCoordinates(undefined);
      
      expect(resultNull.isValid).toBe(false);
      expect(resultNull.error).toBe('Please enter coordinates');
      expect(resultUndefined.isValid).toBe(false);
      expect(resultUndefined.error).toBe('Please enter coordinates');
    });

    test('should accept boundary values', () => {
      expect(validator).not.toBeNull();
      
      const testCases = [
        { input: '90, 180', lat: 90, lon: 180 },
        { input: '-90, -180', lat: -90, lon: -180 },
        { input: '0, 0', lat: 0, lon: 0 }
      ];

      testCases.forEach(({ input, lat, lon }) => {
        const result = validator.validateCoordinates(input);
        expect(result.isValid).toBe(true);
        expect(result.latitude).toBe(lat);
        expect(result.longitude).toBe(lon);
      });
    });
  });

  describe('parseCoordinates', () => {
    test('should parse valid coordinate string into numbers', () => {
      expect(validator).not.toBeNull();
      
      const result = validator.parseCoordinates('40.7128, -74.0060');
      
      expect(result.latitude).toBe(40.7128);
      expect(result.longitude).toBe(-74.0060);
    });

    test('should handle whitespace correctly', () => {
      expect(validator).not.toBeNull();
      
      const result = validator.parseCoordinates('  40.7128  ,  -74.0060  ');
      
      expect(result.latitude).toBe(40.7128);
      expect(result.longitude).toBe(-74.0060);
    });

    test('should return null for invalid format', () => {
      expect(validator).not.toBeNull();
      
      const result = validator.parseCoordinates('invalid');
      
      expect(result).toBeNull();
    });
  });

  describe('isValidLatitude', () => {
    test('should accept valid latitudes', () => {
      expect(validator).not.toBeNull();
      
      expect(validator.isValidLatitude(0)).toBe(true);
      expect(validator.isValidLatitude(45.5)).toBe(true);
      expect(validator.isValidLatitude(-45.5)).toBe(true);
      expect(validator.isValidLatitude(90)).toBe(true);
      expect(validator.isValidLatitude(-90)).toBe(true);
    });

    test('should reject invalid latitudes', () => {
      expect(validator).not.toBeNull();
      
      expect(validator.isValidLatitude(90.1)).toBe(false);
      expect(validator.isValidLatitude(-90.1)).toBe(false);
      expect(validator.isValidLatitude(NaN)).toBe(false);
    });
  });

  describe('isValidLongitude', () => {
    test('should accept valid longitudes', () => {
      expect(validator).not.toBeNull();
      
      expect(validator.isValidLongitude(0)).toBe(true);
      expect(validator.isValidLongitude(90.5)).toBe(true);
      expect(validator.isValidLongitude(-90.5)).toBe(true);
      expect(validator.isValidLongitude(180)).toBe(true);
      expect(validator.isValidLongitude(-180)).toBe(true);
    });

    test('should reject invalid longitudes', () => {
      expect(validator).not.toBeNull();
      
      expect(validator.isValidLongitude(180.1)).toBe(false);
      expect(validator.isValidLongitude(-180.1)).toBe(false);
      expect(validator.isValidLongitude(NaN)).toBe(false);
    });
  });
});