/**
 * Unit tests for map-manager module
 * These tests define the contract for map initialization and marker management
 */

const { describe, test, expect, beforeEach } = require('@jest/globals');

describe('MapManager', () => {
  let mapManager;
  let mockMapElement;

  beforeEach(() => {
    // Create a mock DOM element for the map
    mockMapElement = document.createElement('div');
    mockMapElement.id = 'map';
    document.body.appendChild(mockMapElement);

    // Import the module (will fail initially since it doesn't exist)
    // This is expected behavior for TDD - write tests first, then implement
    try {
      const module = require('../../src/map-manager.js');
      mapManager = new module.MapManager('map');
    } catch (error) {
      // Expected to fail initially - tests should fail first in TDD
      mapManager = null;
    }
  });

  describe('constructor', () => {
    test('should initialize with default world view', () => {
      expect(mapManager).not.toBeNull();
      
      // Should initialize with default coordinates and zoom
      expect(mapManager.currentLatitude).toBe(0);
      expect(mapManager.currentLongitude).toBe(0);
      expect(mapManager.currentZoom).toBe(2);
      expect(mapManager.mapInstance).toBeDefined();
    });

    test('should throw error if map element not found', () => {
      expect(() => {
        const module = require('../../src/map-manager.js');
        new module.MapManager('non-existent-id');
      }).toThrow('Map element with ID "non-existent-id" not found');
    });
  });

  describe('initializeMap', () => {
    test('should set up Leaflet map with OpenStreetMap tiles', () => {
      expect(mapManager).not.toBeNull();
      
      mapManager.initializeMap();
      
      // Verify Leaflet map was called with correct parameters
      expect(L.map).toHaveBeenCalledWith('map');
      expect(L.tileLayer).toHaveBeenCalledWith(
        'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
        expect.objectContaining({
          maxZoom: 18,
          attribution: '© OpenStreetMap contributors'
        })
      );
    });

    test('should set initial view to world coordinates', () => {
      expect(mapManager).not.toBeNull();
      
      mapManager.initializeMap();
      
      const mockMap = L.map();
      expect(mockMap.setView).toHaveBeenCalledWith([0, 0], 2);
    });
  });

  describe('updateLocation', () => {
    test('should update map view to new coordinates with zoom 15', () => {
      expect(mapManager).not.toBeNull();
      
      const latitude = 40.7128;
      const longitude = -74.0060;
      
      mapManager.updateLocation(latitude, longitude);
      
      expect(mapManager.currentLatitude).toBe(latitude);
      expect(mapManager.currentLongitude).toBe(longitude);
      expect(mapManager.currentZoom).toBe(15);
      
      const mockMap = mapManager.mapInstance;
      expect(mockMap.setView).toHaveBeenCalledWith([latitude, longitude], 15);
    });

    test('should validate coordinate ranges', () => {
      expect(mapManager).not.toBeNull();
      
      expect(() => {
        mapManager.updateLocation(91, 0);
      }).toThrow('Latitude must be between -90 and 90');
      
      expect(() => {
        mapManager.updateLocation(-91, 0);
      }).toThrow('Latitude must be between -90 and 90');
      
      expect(() => {
        mapManager.updateLocation(0, 181);
      }).toThrow('Longitude must be between -180 and 180');
      
      expect(() => {
        mapManager.updateLocation(0, -181);
      }).toThrow('Longitude must be between -180 and 180');
    });
  });

  describe('addMarker', () => {
    test('should add new marker at specified coordinates', () => {
      expect(mapManager).not.toBeNull();
      
      const latitude = 40.7128;
      const longitude = -74.0060;
      
      mapManager.addMarker(latitude, longitude);
      
      expect(L.marker).toHaveBeenCalledWith([latitude, longitude]);
      
      const mockMarker = L.marker();
      expect(mockMarker.addTo).toHaveBeenCalledWith(mapManager.mapInstance);
      expect(mapManager.currentMarker).toBeDefined();
    });

    test('should add marker with popup content', () => {
      expect(mapManager).not.toBeNull();
      
      const latitude = 40.7128;
      const longitude = -74.0060;
      const popupContent = 'New York City';
      
      mapManager.addMarker(latitude, longitude, popupContent);
      
      const mockMarker = L.marker();
      expect(mockMarker.bindPopup).toHaveBeenCalledWith(popupContent);
    });

    test('should remove existing marker before adding new one', () => {
      expect(mapManager).not.toBeNull();
      
      // Add first marker
      mapManager.addMarker(40.7128, -74.0060);
      const firstMarker = mapManager.currentMarker;
      
      // Add second marker
      mapManager.addMarker(51.5074, -0.1278);
      
      // First marker should be removed
      expect(firstMarker.remove).toHaveBeenCalled();
      expect(mapManager.currentMarker).not.toBe(firstMarker);
    });
  });

  describe('removeMarker', () => {
    test('should remove current marker from map', () => {
      expect(mapManager).not.toBeNull();
      
      // Add a marker first
      mapManager.addMarker(40.7128, -74.0060);
      const marker = mapManager.currentMarker;
      
      mapManager.removeMarker();
      
      expect(marker.remove).toHaveBeenCalled();
      expect(mapManager.currentMarker).toBeNull();
    });

    test('should handle case when no marker exists', () => {
      expect(mapManager).not.toBeNull();
      
      // Should not throw error when no marker exists
      expect(() => {
        mapManager.removeMarker();
      }).not.toThrow();
      
      expect(mapManager.currentMarker).toBeNull();
    });
  });

  describe('clearMarkers', () => {
    test('should remove all markers from map', () => {
      expect(mapManager).not.toBeNull();
      
      // Add multiple markers (in v1, only one at a time, but test the interface)
      mapManager.addMarker(40.7128, -74.0060);
      const marker = mapManager.currentMarker;
      
      mapManager.clearMarkers();
      
      expect(marker.remove).toHaveBeenCalled();
      expect(mapManager.currentMarker).toBeNull();
    });
  });

  describe('getMapBounds', () => {
    test('should return current map bounds', () => {
      expect(mapManager).not.toBeNull();
      
      const bounds = mapManager.getMapBounds();
      
      expect(bounds).toBeDefined();
      expect(bounds).toHaveProperty('north');
      expect(bounds).toHaveProperty('south');
      expect(bounds).toHaveProperty('east');
      expect(bounds).toHaveProperty('west');
    });
  });

  describe('resize', () => {
    test('should invalidate map size for responsive updates', () => {
      expect(mapManager).not.toBeNull();
      
      mapManager.resize();
      
      const mockMap = mapManager.mapInstance;
      expect(mockMap.invalidateSize).toHaveBeenCalled();
    });
  });

  describe('setLoadingState', () => {
    test('should show loading indicator when true', () => {
      expect(mapManager).not.toBeNull();
      
      mapManager.setLoadingState(true);
      
      const loadingElement = document.getElementById('loading-indicator');
      expect(loadingElement.classList.contains('show')).toBe(true);
    });

    test('should hide loading indicator when false', () => {
      expect(mapManager).not.toBeNull();
      
      // First show it
      mapManager.setLoadingState(true);
      // Then hide it
      mapManager.setLoadingState(false);
      
      const loadingElement = document.getElementById('loading-indicator');
      expect(loadingElement.classList.contains('show')).toBe(false);
    });
  });

  describe('event handling', () => {
    test('should support map click event handlers', () => {
      expect(mapManager).not.toBeNull();
      
      const clickHandler = jest.fn();
      mapManager.onMapClick(clickHandler);
      
      const mockMap = mapManager.mapInstance;
      expect(mockMap.on).toHaveBeenCalledWith('click', clickHandler);
    });

    test('should support map ready event handlers', () => {
      expect(mapManager).not.toBeNull();
      
      const readyHandler = jest.fn();
      mapManager.onMapReady(readyHandler);
      
      const mockMap = mapManager.mapInstance;
      expect(mockMap.on).toHaveBeenCalledWith('load', readyHandler);
    });
  });

  describe('accessibility and keyboard navigation', () => {
    test('should support keyboard shortcuts setup', () => {
      expect(mapManager).not.toBeNull();
      
      mapManager.setupKeyboardShortcuts();
      
      // Verify keyboard event listeners are set up
      expect(mapManager.keyboardShortcutsEnabled).toBe(true);
    });

    test('should provide method to focus map for screen readers', () => {
      expect(mapManager).not.toBeNull();
      
      expect(() => {
        mapManager.focusMap();
      }).not.toThrow();
    });
  });
});