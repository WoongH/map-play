/**
 * End-to-End tests for complete user journey
 * Tests the full application workflow from user perspective
 */

describe('Interactive Map Application - User Journey', () => {
  beforeEach(() => {
    // Visit the application
    cy.visit('../../index.html');
    
    // Wait for the page to load completely
    cy.get('#map').should('be.visible');
    cy.get('#coordinates').should('be.visible');
  });

  describe('Initial page load', () => {
    it('should display the application title and interface elements', () => {
      // Check page title and header
      cy.title().should('contain', 'Interactive Map Application');
      cy.get('h1').should('contain', 'Interactive Map Application');
      cy.get('.subtitle').should('contain', 'Enter GPS coordinates to view location on map');

      // Check input elements are present
      cy.get('#coordinates').should('be.visible');
      cy.get('#coordinates').should('have.attr', 'placeholder')
        .and('contain', 'Enter latitude, longitude');

      // Check map container is present
      cy.get('#map').should('be.visible');
      cy.get('#map').should('have.css', 'height', '500px');

      // Check help text is present
      cy.get('.help-text').should('be.visible');
      cy.get('.help-text').should('contain', 'Format: latitude, longitude');
    });

    it('should load the map with default world view', () => {
      // Wait for Leaflet to load
      cy.window().should('have.property', 'L');
      
      // Check that map tiles are loading
      cy.get('#map .leaflet-tile-pane').should('exist');
      
      // Map should be centered on world view initially
      cy.get('#map').should('be.visible');
    });

    it('should have proper responsive design on different screen sizes', () => {
      // Test mobile viewport
      cy.viewport(375, 667);
      cy.get('.container').should('be.visible');
      cy.get('#map').should('have.css', 'height', '350px');

      // Test tablet viewport  
      cy.viewport(768, 1024);
      cy.get('#map').should('have.css', 'height', '400px');

      // Test desktop viewport
      cy.viewport(1200, 800);
      cy.get('#map').should('have.css', 'height', '500px');
    });
  });

  describe('Valid coordinate input journey', () => {
    it('should successfully display New York City location', () => {
      const coordinates = '40.7128, -74.0060';
      
      // Type coordinates into input
      cy.get('#coordinates').clear().type(coordinates);
      
      // Wait for debounced validation (300ms + buffer)
      cy.wait(500);
      
      // Error message should not be visible
      cy.get('#error-message').should('not.have.class', 'show');
      
      // Map should update to show the location
      cy.get('#map .leaflet-marker-pane').should('exist');
      
      // Input should show success state
      cy.get('#coordinates').should('have.class', 'success');
    });

    it('should successfully display multiple international locations', () => {
      const locations = [
        { name: 'London', coords: '51.5074, -0.1278' },
        { name: 'Tokyo', coords: '35.6762, 139.6503' },
        { name: 'Sydney', coords: '-33.8688, 151.2093' }
      ];

      locations.forEach((location) => {
        cy.get('#coordinates').clear().type(location.coords);
        cy.wait(500);
        
        // Should show no error
        cy.get('#error-message').should('not.have.class', 'show');
        
        // Should have marker on map
        cy.get('#map .leaflet-marker-pane').should('exist');
        
        // Input should have success state
        cy.get('#coordinates').should('have.class', 'success');
      });
    });

    it('should handle coordinate entry with Enter key', () => {
      const coordinates = '40.7128, -74.0060';
      
      cy.get('#coordinates').clear().type(coordinates);
      cy.get('#coordinates').type('{enter}');
      
      // Should immediately process without waiting for debounce
      cy.get('#error-message').should('not.have.class', 'show');
      cy.get('#map .leaflet-marker-pane').should('exist');
    });

    it('should show loading indicator during map updates', () => {
      cy.get('#coordinates').clear().type('40.7128, -74.0060');
      
      // Loading indicator should briefly appear
      cy.get('#loading-indicator').should('have.class', 'show');
      
      // Then disappear once loaded
      cy.wait(1000);
      cy.get('#loading-indicator').should('not.have.class', 'show');
    });
  });

  describe('Invalid coordinate input handling', () => {
    it('should show error for invalid format', () => {
      cy.get('#coordinates').clear().type('invalid coordinates');
      cy.wait(500);
      
      cy.get('#error-message').should('have.class', 'show');
      cy.get('#error-message').should('contain', 'Invalid format');
      cy.get('#coordinates').should('have.attr', 'aria-invalid', 'true');
    });

    it('should show specific error for latitude out of range', () => {
      cy.get('#coordinates').clear().type('91.0, -74.0060');
      cy.wait(500);
      
      cy.get('#error-message').should('have.class', 'show');
      cy.get('#error-message').should('contain', 'Latitude must be between -90 and 90');
    });

    it('should show specific error for longitude out of range', () => {
      cy.get('#coordinates').clear().type('40.7128, 181.0');
      cy.wait(500);
      
      cy.get('#error-message').should('have.class', 'show');
      cy.get('#error-message').should('contain', 'Longitude must be between -180 and 180');
    });

    it('should clear errors when valid coordinates are entered after invalid ones', () => {
      // Enter invalid coordinates
      cy.get('#coordinates').clear().type('invalid');
      cy.wait(500);
      cy.get('#error-message').should('have.class', 'show');
      
      // Enter valid coordinates  
      cy.get('#coordinates').clear().type('40.7128, -74.0060');
      cy.wait(500);
      cy.get('#error-message').should('not.have.class', 'show');
      cy.get('#coordinates').should('have.attr', 'aria-invalid', 'false');
    });
  });

  describe('Map interaction', () => {
    it('should update coordinates when map is clicked', () => {
      // First load a location to ensure map is ready
      cy.get('#coordinates').clear().type('40.7128, -74.0060');
      cy.wait(500);
      
      // Click on map (clicking center should work)
      cy.get('#map').click('center');
      
      // Input should be updated with clicked coordinates
      cy.get('#coordinates').should(($input) => {
        const value = $input.val();
        expect(value).to.match(/^-?\d+\.?\d*, -?\d+\.?\d*$/);
      });
    });

    it('should handle zoom and pan interactions', () => {
      cy.get('#coordinates').clear().type('40.7128, -74.0060');
      cy.wait(500);
      
      // Test zoom controls
      cy.get('#map .leaflet-control-zoom-in').click();
      cy.wait(200);
      cy.get('#map .leaflet-control-zoom-out').click();
    });
  });

  describe('Accessibility features', () => {
    it('should support keyboard navigation', () => {
      // Focus the input directly (simulating tab navigation)
      cy.get('#coordinates').focus();
      cy.focused().should('have.id', 'coordinates');
      
      // Type coordinates and press Enter
      cy.focused().type('40.7128, -74.0060{enter}');
      cy.wait(500);
      
      cy.get('#error-message').should('not.have.class', 'show');
    });

    it('should have proper ARIA attributes', () => {
      cy.get('#coordinates').should('have.attr', 'autocomplete', 'off');
      
      // After entering invalid data
      cy.get('#coordinates').clear().type('invalid');
      cy.wait(500);
      
      cy.get('#coordinates').should('have.attr', 'aria-invalid', 'true');
      cy.get('#coordinates').should('have.attr', 'aria-describedby', 'error-message');
    });

    it('should provide screen reader friendly error messages', () => {
      cy.get('#coordinates').clear().type('invalid');
      cy.wait(500);
      
      cy.get('#error-message')
        .should('have.class', 'show')
        .should('be.visible')
        .should('contain.text', 'Invalid format');
    });
  });

  describe('Performance and user experience', () => {
    it('should debounce input validation properly', () => {
      // Type rapidly
      cy.get('#coordinates').clear();
      cy.get('#coordinates').type('4');
      cy.get('#coordinates').type('0');
      cy.get('#coordinates').type('.');
      cy.get('#coordinates').type('7');
      cy.get('#coordinates').type('1');
      
      // Should not validate until debounce period
      cy.get('#error-message').should('not.have.class', 'show');
      
      // Wait for debounce and complete the coordinate
      cy.get('#coordinates').type('28, -74.0060');
      cy.wait(500);
      
      cy.get('#error-message').should('not.have.class', 'show');
    });

    it('should load map tiles within acceptable time', () => {
      const startTime = Date.now();
      
      cy.get('#coordinates').clear().type('40.7128, -74.0060');
      cy.wait(500);
      
      cy.get('#map .leaflet-tile-pane img').should('be.visible').then(() => {
        const loadTime = Date.now() - startTime;
        expect(loadTime).to.be.lessThan(3000); // Less than 3 seconds
      });
    });

    it('should handle multiple rapid coordinate changes gracefully', () => {
      const coordinates = [
        '40.7128, -74.0060',
        '51.5074, -0.1278', 
        '35.6762, 139.6503'
      ];

      coordinates.forEach((coord, index) => {
        cy.get('#coordinates').clear().type(coord);
        if (index < coordinates.length - 1) {
          cy.wait(100); // Rapid changes
        }
      });
      
      cy.wait(500);
      cy.get('#error-message').should('not.have.class', 'show');
      cy.get('#map .leaflet-marker-pane').should('exist');
    });
  });

  describe('Browser compatibility and responsive design', () => {
    it('should work on mobile devices', () => {
      cy.viewport('iphone-6');
      
      cy.get('#coordinates').should('be.visible');
      cy.get('#map').should('be.visible');
      cy.get('#map').should('have.css', 'height', '350px');
      
      cy.get('#coordinates').clear().type('40.7128, -74.0060');
      cy.wait(500);
      
      cy.get('#error-message').should('not.have.class', 'show');
    });

    it('should work on tablet devices', () => {
      cy.viewport('ipad-2');
      
      cy.get('#coordinates').should('be.visible');
      cy.get('#map').should('be.visible');
      cy.get('#map').should('have.css', 'height', '400px');
      
      cy.get('#coordinates').clear().type('40.7128, -74.0060');
      cy.wait(500);
      
      cy.get('#error-message').should('not.have.class', 'show');
    });

    it('should display OpenStreetMap attribution', () => {
      cy.get('.attribution').should('be.visible');
      cy.get('.attribution').should('contain', 'OpenStreetMap');
      cy.get('.attribution a').should('have.attr', 'href')
        .and('contain', 'openstreetmap.org');
    });
  });

  describe('Edge cases and error recovery', () => {
    it('should handle empty input gracefully', () => {
      cy.get('#coordinates').clear();
      cy.wait(500);
      
      // Should not show error for empty input
      cy.get('#error-message').should('not.have.class', 'show');
    });

    it('should handle boundary coordinate values correctly', () => {
      const boundaryCoords = [
        '90, 180',
        '-90, -180', 
        '0, 0'
      ];

      boundaryCoords.forEach(coord => {
        cy.get('#coordinates').clear().type(coord);
        cy.wait(500);
        
        cy.get('#error-message').should('not.have.class', 'show');
        cy.get('#coordinates').should('have.class', 'success');
      });
    });

    it('should recover from network errors gracefully', () => {
      // This would require mocking network in a real implementation
      // For now, just ensure the application doesn't crash with basic error handling
      cy.get('#coordinates').clear().type('40.7128, -74.0060');
      cy.wait(500);
      
      // Application should still be responsive
      cy.get('#coordinates').should('be.visible');
      cy.get('#map').should('be.visible');
    });
  });
});