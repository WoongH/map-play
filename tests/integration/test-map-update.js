/**
 * Integration tests for map display update
 * Tests the interaction between coordinate validation, map management, and UI updates
 */

const { describe, test, expect, beforeEach } = require('@jest/globals');

describe('Map Display Update Integration', () => {
  let app;
  let inputElement;
  let mapElement;
  let loadingElement;

  beforeEach(() => {
    // Set up DOM elements
    document.body.innerHTML = `
      <div id="coordinates-container">
        <input type="text" id="coordinates" class="coordinate-input" />
        <div id="error-message" class="error-message"></div>
      </div>
      <div id="map"></div>
      <div id="loading-indicator" class="loading-indicator"></div>
    `;

    inputElement = document.getElementById('coordinates');
    mapElement = document.getElementById('map');
    loadingElement = document.getElementById('loading-indicator');

    // Mock the app controller (will fail initially since it doesn't exist)
    try {
      const AppModule = require('../../src/app.js');
      app = new AppModule.App();
      app.initialize();
    } catch (error) {
      // Expected to fail initially - tests should fail first in TDD
      app = null;
    }
  });

  describe('coordinate to map update flow', () => {
    test('should update map location when valid coordinates are entered', async () => {
      expect(app).not.toBeNull();

      const latitude = 40.7128;
      const longitude = -74.0060;
      
      // Mock the map manager methods
      const updateLocationSpy = jest.spyOn(app.mapManager, 'updateLocation');
      const addMarkerSpy = jest.spyOn(app.mapManager, 'addMarker');

      // Enter valid coordinates
      inputElement.value = `${latitude}, ${longitude}`;
      inputElement.dispatchEvent(new Event('input', { bubbles: true }));

      // Wait for debounced validation and map update
      await new Promise(resolve => setTimeout(resolve, 350));

      // Verify map was updated
      expect(updateLocationSpy).toHaveBeenCalledWith(latitude, longitude);
      expect(addMarkerSpy).toHaveBeenCalledWith(
        latitude, 
        longitude, 
        `${latitude}, ${longitude}`
      );
    });

    test('should not update map when invalid coordinates are entered', async () => {
      expect(app).not.toBeNull();

      const updateLocationSpy = jest.spyOn(app.mapManager, 'updateLocation');
      const addMarkerSpy = jest.spyOn(app.mapManager, 'addMarker');

      // Enter invalid coordinates
      inputElement.value = 'invalid coordinates';
      inputElement.dispatchEvent(new Event('input', { bubbles: true }));

      await new Promise(resolve => setTimeout(resolve, 350));

      // Verify map was NOT updated
      expect(updateLocationSpy).not.toHaveBeenCalled();
      expect(addMarkerSpy).not.toHaveBeenCalled();
    });

    test('should replace previous marker when new coordinates are entered', async () => {
      expect(app).not.toBeNull();

      const addMarkerSpy = jest.spyOn(app.mapManager, 'addMarker');
      const removeMarkerSpy = jest.spyOn(app.mapManager, 'removeMarker');

      // Add first location
      inputElement.value = '40.7128, -74.0060';
      inputElement.dispatchEvent(new Event('input', { bubbles: true }));
      await new Promise(resolve => setTimeout(resolve, 350));

      expect(addMarkerSpy).toHaveBeenCalledTimes(1);

      // Add second location
      inputElement.value = '51.5074, -0.1278';
      inputElement.dispatchEvent(new Event('input', { bubbles: true }));
      await new Promise(resolve => setTimeout(resolve, 350));

      // Should have called addMarker twice (which internally handles removal)
      expect(addMarkerSpy).toHaveBeenCalledTimes(2);
      expect(addMarkerSpy).toHaveBeenLastCalledWith(51.5074, -0.1278, '51.5074, -0.1278');
    });

    test('should show loading indicator during map updates', async () => {
      expect(app).not.toBeNull();

      // Mock setLoadingState to verify it's called
      const setLoadingSpy = jest.spyOn(app.mapManager, 'setLoadingState');

      inputElement.value = '40.7128, -74.0060';
      inputElement.dispatchEvent(new Event('input', { bubbles: true }));

      // Loading should be shown immediately
      expect(setLoadingSpy).toHaveBeenCalledWith(true);

      await new Promise(resolve => setTimeout(resolve, 350));

      // Loading should be hidden after update
      expect(setLoadingSpy).toHaveBeenCalledWith(false);
    });

    test('should handle coordinates at boundary values correctly', async () => {
      expect(app).not.toBeNull();

      const updateLocationSpy = jest.spyOn(app.mapManager, 'updateLocation');
      
      const boundaryTestCases = [
        { input: '90, 180', lat: 90, lon: 180 },
        { input: '-90, -180', lat: -90, lon: -180 },
        { input: '0, 0', lat: 0, lon: 0 }
      ];

      for (const testCase of boundaryTestCases) {
        updateLocationSpy.mockClear();
        
        inputElement.value = testCase.input;
        inputElement.dispatchEvent(new Event('input', { bubbles: true }));
        await new Promise(resolve => setTimeout(resolve, 350));

        expect(updateLocationSpy).toHaveBeenCalledWith(testCase.lat, testCase.lon);
      }
    });
  });

  describe('map interaction feedback', () => {
    test('should update coordinates input when map is clicked', async () => {
      expect(app).not.toBeNull();

      // Mock map click event
      const mockEvent = {
        latlng: {
          lat: 40.7128,
          lng: -74.0060
        }
      };

      // Simulate map click through the app's map click handler
      if (app.handleMapClick) {
        app.handleMapClick(mockEvent);
      }

      // Input should be updated with clicked coordinates
      expect(inputElement.value).toBe('40.7128, -74.0060');
    });

    test('should provide visual feedback for successful coordinate entry', async () => {
      expect(app).not.toBeNull();

      inputElement.value = '40.7128, -74.0060';
      inputElement.dispatchEvent(new Event('input', { bubbles: true }));
      await new Promise(resolve => setTimeout(resolve, 350));

      // Input should have visual success state
      expect(inputElement.classList.contains('success')).toBe(true);
      expect(inputElement.getAttribute('aria-invalid')).toBe('false');
    });

    test('should clear success state when input becomes invalid', async () => {
      expect(app).not.toBeNull();

      // First enter valid coordinates
      inputElement.value = '40.7128, -74.0060';
      inputElement.dispatchEvent(new Event('input', { bubbles: true }));
      await new Promise(resolve => setTimeout(resolve, 350));

      expect(inputElement.classList.contains('success')).toBe(true);

      // Then enter invalid coordinates
      inputElement.value = 'invalid';
      inputElement.dispatchEvent(new Event('input', { bubbles: true }));
      await new Promise(resolve => setTimeout(resolve, 350));

      expect(inputElement.classList.contains('success')).toBe(false);
      expect(inputElement.getAttribute('aria-invalid')).toBe('true');
    });
  });

  describe('map performance and responsiveness', () => {
    test('should handle rapid coordinate changes efficiently', async () => {
      expect(app).not.toBeNull();

      const updateLocationSpy = jest.spyOn(app.mapManager, 'updateLocation');
      
      // Rapidly change coordinates
      const coordinates = [
        '40.7128, -74.0060',
        '51.5074, -0.1278', 
        '35.6762, 139.6503',
        '-33.8688, 151.2093'
      ];

      // Enter all coordinates rapidly (should be debounced)
      coordinates.forEach((coord, index) => {
        setTimeout(() => {
          inputElement.value = coord;
          inputElement.dispatchEvent(new Event('input', { bubbles: true }));
        }, index * 50); // 50ms intervals - faster than debounce
      });

      // Wait for debounce to complete
      await new Promise(resolve => setTimeout(resolve, 500));

      // Should only update once with the last coordinate
      expect(updateLocationSpy).toHaveBeenCalledTimes(1);
      expect(updateLocationSpy).toHaveBeenCalledWith(-33.8688, 151.2093);
    });

    test('should handle map resize events correctly', async () => {
      expect(app).not.toBeNull();

      const resizeSpy = jest.spyOn(app.mapManager, 'resize');

      // Simulate window resize
      window.dispatchEvent(new Event('resize'));

      await new Promise(resolve => setTimeout(resolve, 100));

      expect(resizeSpy).toHaveBeenCalled();
    });

    test('should maintain map state during container visibility changes', async () => {
      expect(app).not.toBeNull();

      // Set initial coordinates
      inputElement.value = '40.7128, -74.0060';
      inputElement.dispatchEvent(new Event('input', { bubbles: true }));
      await new Promise(resolve => setTimeout(resolve, 350));

      // Simulate container being hidden and shown (e.g., mobile menu)
      mapElement.style.display = 'none';
      mapElement.style.display = 'block';

      const resizeSpy = jest.spyOn(app.mapManager, 'resize');
      
      // Should trigger resize to maintain map integrity
      window.dispatchEvent(new Event('resize'));
      await new Promise(resolve => setTimeout(resolve, 100));

      expect(resizeSpy).toHaveBeenCalled();
    });
  });

  describe('error recovery and edge cases', () => {
    test('should recover gracefully from network errors during map loading', async () => {
      expect(app).not.toBeNull();

      // Mock network error
      const originalFetch = global.fetch;
      global.fetch = jest.fn(() => Promise.reject(new Error('Network error')));

      inputElement.value = '40.7128, -74.0060';
      inputElement.dispatchEvent(new Event('input', { bubbles: true }));
      await new Promise(resolve => setTimeout(resolve, 350));

      // Should show error state but not crash
      expect(loadingElement.classList.contains('show')).toBe(false);
      
      // Restore original fetch
      global.fetch = originalFetch;
    });

    test('should handle coordinate precision correctly', async () => {
      expect(app).not.toBeNull();

      const updateLocationSpy = jest.spyOn(app.mapManager, 'updateLocation');

      // Test high precision coordinates
      const highPrecisionCoords = '40.7127837, -74.0059413';
      inputElement.value = highPrecisionCoords;
      inputElement.dispatchEvent(new Event('input', { bubbles: true }));
      await new Promise(resolve => setTimeout(resolve, 350));

      expect(updateLocationSpy).toHaveBeenCalledWith(40.7127837, -74.0059413);
    });

    test('should clear map markers when input is cleared', async () => {
      expect(app).not.toBeNull();

      const removeMarkerSpy = jest.spyOn(app.mapManager, 'removeMarker');

      // Add marker
      inputElement.value = '40.7128, -74.0060';
      inputElement.dispatchEvent(new Event('input', { bubbles: true }));
      await new Promise(resolve => setTimeout(resolve, 350));

      // Clear input
      inputElement.value = '';
      inputElement.dispatchEvent(new Event('input', { bubbles: true }));
      await new Promise(resolve => setTimeout(resolve, 350));

      // Marker should be removed
      expect(removeMarkerSpy).toHaveBeenCalled();
    });
  });
});