/**
 * Integration tests for coordinate input flow
 * Tests the interaction between coordinate validation and user input handling
 */

const { describe, test, expect, beforeEach } = require('@jest/globals');

describe('Coordinate Input Integration', () => {
  let app;
  let inputElement;
  let errorElement;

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
    errorElement = document.getElementById('error-message');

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

  describe('coordinate input validation flow', () => {
    test('should validate coordinates on input and show no errors for valid input', async () => {
      expect(app).not.toBeNull();

      // Simulate user typing valid coordinates
      inputElement.value = '40.7128, -74.0060';
      
      // Trigger input event
      const inputEvent = new Event('input', { bubbles: true });
      inputElement.dispatchEvent(inputEvent);

      // Wait for debounced validation (300ms)
      await new Promise(resolve => setTimeout(resolve, 350));

      // Should show no error message
      expect(errorElement.textContent).toBe('');
      expect(errorElement.classList.contains('show')).toBe(false);
    });

    test('should show error message for invalid coordinate format', async () => {
      expect(app).not.toBeNull();

      // Simulate user typing invalid coordinates
      inputElement.value = '40.7128 -74.0060'; // Missing comma
      
      // Trigger input event
      const inputEvent = new Event('input', { bubbles: true });
      inputElement.dispatchEvent(inputEvent);

      // Wait for debounced validation
      await new Promise(resolve => setTimeout(resolve, 350));

      // Should show error message
      expect(errorElement.textContent).toBe('Invalid format. Use: latitude, longitude');
      expect(errorElement.classList.contains('show')).toBe(true);
    });

    test('should show specific error for latitude out of range', async () => {
      expect(app).not.toBeNull();

      inputElement.value = '91.0, -74.0060'; // Latitude too high
      
      const inputEvent = new Event('input', { bubbles: true });
      inputElement.dispatchEvent(inputEvent);

      await new Promise(resolve => setTimeout(resolve, 350));

      expect(errorElement.textContent).toBe('Latitude must be between -90 and 90 degrees');
      expect(errorElement.classList.contains('show')).toBe(true);
    });

    test('should show specific error for longitude out of range', async () => {
      expect(app).not.toBeNull();

      inputElement.value = '40.7128, 181.0'; // Longitude too high
      
      const inputEvent = new Event('input', { bubbles: true });
      inputElement.dispatchEvent(inputEvent);

      await new Promise(resolve => setTimeout(resolve, 350));

      expect(errorElement.textContent).toBe('Longitude must be between -180 and 180 degrees');
      expect(errorElement.classList.contains('show')).toBe(true);
    });

    test('should clear error message when valid coordinates are entered after invalid ones', async () => {
      expect(app).not.toBeNull();

      // First enter invalid coordinates
      inputElement.value = 'invalid input';
      let inputEvent = new Event('input', { bubbles: true });
      inputElement.dispatchEvent(inputEvent);
      await new Promise(resolve => setTimeout(resolve, 350));

      // Verify error is shown
      expect(errorElement.classList.contains('show')).toBe(true);

      // Then enter valid coordinates
      inputElement.value = '40.7128, -74.0060';
      inputEvent = new Event('input', { bubbles: true });
      inputElement.dispatchEvent(inputEvent);
      await new Promise(resolve => setTimeout(resolve, 350));

      // Error should be cleared
      expect(errorElement.classList.contains('show')).toBe(false);
      expect(errorElement.textContent).toBe('');
    });

    test('should debounce input validation by 300ms', async () => {
      expect(app).not.toBeNull();

      const validateSpy = jest.spyOn(app.coordinateValidator, 'validateCoordinates');

      // Type multiple characters rapidly
      inputElement.value = '4';
      inputElement.dispatchEvent(new Event('input', { bubbles: true }));
      
      inputElement.value = '40';
      inputElement.dispatchEvent(new Event('input', { bubbles: true }));
      
      inputElement.value = '40.';
      inputElement.dispatchEvent(new Event('input', { bubbles: true }));

      // Wait less than debounce time
      await new Promise(resolve => setTimeout(resolve, 200));
      
      // Validation should not have been called yet
      expect(validateSpy).not.toHaveBeenCalled();

      // Wait for full debounce time
      await new Promise(resolve => setTimeout(resolve, 150));
      
      // Now validation should have been called once
      expect(validateSpy).toHaveBeenCalledTimes(1);
    });

    test('should handle empty input gracefully', async () => {
      expect(app).not.toBeNull();

      inputElement.value = '';
      
      const inputEvent = new Event('input', { bubbles: true });
      inputElement.dispatchEvent(inputEvent);

      await new Promise(resolve => setTimeout(resolve, 350));

      // Should not show error for empty input (to avoid annoying users)
      expect(errorElement.classList.contains('show')).toBe(false);
    });

    test('should handle rapid clearing and re-entering of input', async () => {
      expect(app).not.toBeNull();

      // Enter valid coordinates
      inputElement.value = '40.7128, -74.0060';
      inputElement.dispatchEvent(new Event('input', { bubbles: true }));
      await new Promise(resolve => setTimeout(resolve, 350));

      // Clear input
      inputElement.value = '';
      inputElement.dispatchEvent(new Event('input', { bubbles: true }));
      await new Promise(resolve => setTimeout(resolve, 100));

      // Re-enter valid coordinates quickly
      inputElement.value = '51.5074, -0.1278';
      inputElement.dispatchEvent(new Event('input', { bubbles: true }));
      await new Promise(resolve => setTimeout(resolve, 350));

      // Should show no errors
      expect(errorElement.classList.contains('show')).toBe(false);
    });
  });

  describe('user experience flow', () => {
    test('should provide immediate feedback for obviously invalid input', async () => {
      expect(app).not.toBeNull();

      // Enter clearly invalid input
      inputElement.value = 'clearly not coordinates';
      
      const inputEvent = new Event('input', { bubbles: true });
      inputElement.dispatchEvent(inputEvent);

      await new Promise(resolve => setTimeout(resolve, 350));

      expect(errorElement.classList.contains('show')).toBe(true);
      expect(errorElement.textContent).toContain('Invalid format');
    });

    test('should handle paste events correctly', async () => {
      expect(app).not.toBeNull();

      // Simulate pasting coordinates
      inputElement.value = '40.7128, -74.0060';
      
      const pasteEvent = new Event('paste', { bubbles: true });
      inputElement.dispatchEvent(pasteEvent);
      
      // Also trigger input event as browsers do
      const inputEvent = new Event('input', { bubbles: true });
      inputElement.dispatchEvent(inputEvent);

      await new Promise(resolve => setTimeout(resolve, 350));

      expect(errorElement.classList.contains('show')).toBe(false);
    });

    test('should maintain validation state during rapid typing', async () => {
      expect(app).not.toBeNull();

      // Simulate rapid typing of a valid coordinate
      const partialInputs = ['4', '40', '40.', '40.7', '40.71', '40.712', '40.7128'];
      
      for (const partial of partialInputs) {
        inputElement.value = partial;
        inputElement.dispatchEvent(new Event('input', { bubbles: true }));
        await new Promise(resolve => setTimeout(resolve, 50)); // Rapid typing
      }

      // Add comma and longitude
      inputElement.value = '40.7128, -74.0060';
      inputElement.dispatchEvent(new Event('input', { bubbles: true }));
      
      await new Promise(resolve => setTimeout(resolve, 350));

      // Final state should be valid
      expect(errorElement.classList.contains('show')).toBe(false);
    });
  });

  describe('accessibility and keyboard interaction', () => {
    test('should support keyboard navigation and Enter key submission', async () => {
      expect(app).not.toBeNull();

      inputElement.value = '40.7128, -74.0060';
      
      // Simulate Enter key press
      const keydownEvent = new KeyboardEvent('keydown', { 
        key: 'Enter', 
        code: 'Enter',
        bubbles: true 
      });
      inputElement.dispatchEvent(keydownEvent);

      // Should trigger immediate validation and map update
      await new Promise(resolve => setTimeout(resolve, 100));

      expect(errorElement.classList.contains('show')).toBe(false);
    });

    test('should provide proper ARIA attributes for error messages', async () => {
      expect(app).not.toBeNull();

      inputElement.value = 'invalid';
      inputElement.dispatchEvent(new Event('input', { bubbles: true }));
      await new Promise(resolve => setTimeout(resolve, 350));

      // Input should have aria-invalid attribute when there's an error
      expect(inputElement.getAttribute('aria-invalid')).toBe('true');
      expect(inputElement.getAttribute('aria-describedby')).toBe('error-message');
    });
  });
});