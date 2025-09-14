/**
 * E2E Test for Direct Link Navigation
 * Tests complete user journey for URL-based navigation
 *
 * Following TDD methodology - these tests MUST FAIL initially
 */

describe('URL Navigation E2E Tests', () => {
    const baseUrl = Cypress.config('baseUrl') || 'http://localhost:8000';

    beforeEach(() => {
        // Intercept map tile requests to avoid external dependencies
        cy.intercept('GET', '**/tile.openstreetmap.org/**', { fixture: 'map-tile.png' });
    });

    describe('Direct Link Navigation with Coordinates', () => {
        it('should load map with coordinates from URL', () => {
            // Visit page with coordinates in URL
            cy.visit(`${baseUrl}?coords=40.7128,-74.0060`);

            // Wait for map to initialize
            cy.get('#map').should('be.visible');
            cy.get('#loading-indicator').should('not.have.class', 'show');

            // Verify input field is populated with coordinates
            cy.get('#coordinates')
                .should('have.value', '40.7128, -74.0060')
                .should('have.class', 'success');

            // Verify no error message is shown
            cy.get('#error-message').should('not.have.class', 'show');
        });

        it('should load map with coordinates and zoom from URL', () => {
            cy.visit(`${baseUrl}?coords=51.5074,-0.1278&zoom=12`);

            cy.get('#map').should('be.visible');

            // Verify coordinates are loaded
            cy.get('#coordinates').should('have.value', '51.5074, -0.1278');

            // Verify map zoom level (would need to check actual map instance)
            // This would require exposing map instance to window for testing
            cy.window().then((win) => {
                expect(win.mapApp?.mapManager?.getCurrentZoom()).to.equal(12);
            });
        });

        it('should load map with all URL parameters', () => {
            cy.visit(`${baseUrl}?coords=-33.8688,151.2093&zoom=15&marker=true`);

            cy.get('#map').should('be.visible');
            cy.get('#coordinates').should('have.value', '-33.8688, 151.2093');

            // Verify marker is visible (check map instance)
            cy.window().then((win) => {
                expect(win.mapApp?.mapManager?.currentMarker).to.not.be.null;
            });
        });

        it('should handle coordinates at boundary values', () => {
            cy.visit(`${baseUrl}?coords=90,-180&zoom=2`);

            cy.get('#coordinates').should('have.value', '90, -180');
            cy.get('#error-message').should('not.have.class', 'show');
        });

        it('should handle high precision coordinates', () => {
            const coords = '40.7128123456,-74.0060789012';
            cy.visit(`${baseUrl}?coords=${coords}`);

            // Should display with appropriate precision
            cy.get('#coordinates').should('contain.value', '40.7128');
            cy.get('#coordinates').should('contain.value', '-74.0060');
        });

        it('should load map without marker when marker=false', () => {
            cy.visit(`${baseUrl}?coords=0,0&marker=false`);

            cy.get('#coordinates').should('have.value', '0, 0');

            cy.window().then((win) => {
                expect(win.mapApp?.mapManager?.currentMarker).to.be.null;
            });
        });
    });

    describe('Direct Link Navigation Error Handling', () => {
        it('should show error for invalid coordinates in URL', () => {
            cy.visit(`${baseUrl}?coords=invalid-coords`);

            // Should show error message
            cy.get('#error-message')
                .should('have.class', 'show')
                .should('contain.text', 'Invalid');

            // Input field should show error state
            cy.get('#coordinates').should('have.class', 'error');
        });

        it('should show error for out-of-range latitude', () => {
            cy.visit(`${baseUrl}?coords=91,-74.0060`);

            cy.get('#error-message')
                .should('have.class', 'show')
                .should('contain.text', 'Latitude');
        });

        it('should show error for out-of-range longitude', () => {
            cy.visit(`${baseUrl}?coords=40.7128,-181`);

            cy.get('#error-message')
                .should('have.class', 'show')
                .should('contain.text', 'Longitude');
        });

        it('should ignore invalid zoom level and use default', () => {
            cy.visit(`${baseUrl}?coords=40.7128,-74.0060&zoom=25`);

            // Coordinates should still be loaded
            cy.get('#coordinates').should('have.value', '40.7128, -74.0060');

            // Should use default zoom instead of invalid zoom
            cy.window().then((win) => {
                const zoom = win.mapApp?.mapManager?.getCurrentZoom();
                expect(zoom).to.be.greaterThan(10);
                expect(zoom).to.be.lessThan(20);
            });
        });

        it('should handle malformed URL parameters gracefully', () => {
            cy.visit(`${baseUrl}?coords&zoom&marker`);

            // Should not show error for empty parameters
            cy.get('#error-message').should('not.have.class', 'show');
            cy.get('#coordinates').should('have.value', '');
        });

        it('should load default view when no coordinates in URL', () => {
            cy.visit(`${baseUrl}?zoom=10`);

            // Should load with empty input
            cy.get('#coordinates').should('have.value', '');
            cy.get('#error-message').should('not.have.class', 'show');

            // Map should be at world view with specified zoom
            cy.window().then((win) => {
                expect(win.mapApp?.mapManager?.getCurrentZoom()).to.equal(10);
            });
        });
    });

    describe('URL Encoding and Special Characters', () => {
        it('should handle URL-encoded coordinates', () => {
            cy.visit(`${baseUrl}?coords=40.7128%2C-74.0060`);

            cy.get('#coordinates').should('have.value', '40.7128, -74.0060');
        });

        it('should handle coordinates with URL-encoded spaces', () => {
            cy.visit(`${baseUrl}?coords=40.7128%2C%20-74.0060`);

            cy.get('#coordinates').should('have.value', '40.7128, -74.0060');
        });

        it('should handle plus signs as spaces in coordinates', () => {
            cy.visit(`${baseUrl}?coords=40.7128,+-74.0060`);

            cy.get('#coordinates').should('have.value', '40.7128, -74.0060');
        });

        it('should handle multiple URL encoding levels', () => {
            cy.visit(`${baseUrl}?coords=40.7128%252C-74.0060`);

            cy.get('#coordinates').should('have.value', '40.7128, -74.0060');
        });
    });

    describe('Browser Navigation Integration', () => {
        it('should handle browser back/forward navigation', () => {
            // Start with first location
            cy.visit(`${baseUrl}?coords=40.7128,-74.0060`);
            cy.get('#coordinates').should('have.value', '40.7128, -74.0060');

            // Navigate to second location
            cy.visit(`${baseUrl}?coords=51.5074,-0.1278`);
            cy.get('#coordinates').should('have.value', '51.5074, -0.1278');

            // Go back in browser history
            cy.go('back');
            cy.get('#coordinates').should('have.value', '40.7128, -74.0060');

            // Go forward in browser history
            cy.go('forward');
            cy.get('#coordinates').should('have.value', '51.5074, -0.1278');
        });

        it('should update URL when manually entering coordinates', () => {
            cy.visit(baseUrl);

            // Enter coordinates manually
            cy.get('#coordinates')
                .clear()
                .type('35.6762, 139.6503')
                .type('{enter}');

            // URL should be updated
            cy.url().should('include', 'coords=35.6762%2C139.6503');

            // Map should be updated
            cy.get('#coordinates').should('have.class', 'success');
        });

        it('should preserve URL state on page refresh', () => {
            cy.visit(`${baseUrl}?coords=48.8566,2.3522&zoom=18`);

            // Verify initial state
            cy.get('#coordinates').should('have.value', '48.8566, 2.3522');

            // Refresh page
            cy.reload();

            // State should be preserved
            cy.get('#coordinates').should('have.value', '48.8566, 2.3522');
            cy.window().then((win) => {
                expect(win.mapApp?.mapManager?.getCurrentZoom()).to.equal(18);
            });
        });
    });

    describe('Shareable Links', () => {
        it('should generate shareable link with current coordinates', () => {
            cy.visit(baseUrl);

            // Enter coordinates
            cy.get('#coordinates')
                .type('37.7749, -122.4194')
                .type('{enter}');

            // URL should be updated to shareable format
            cy.url().should('include', 'coords=37.7749%2C-122.4194');

            // Copy URL and visit in new session to verify sharing works
            cy.url().then((url) => {
                cy.visit(url);
                cy.get('#coordinates').should('have.value', '37.7749, -122.4194');
            });
        });

        it('should create bookmarkable links with all parameters', () => {
            const url = `${baseUrl}?coords=55.7558,37.6176&zoom=14&marker=true`;

            cy.visit(url);

            // Verify all parameters are loaded correctly
            cy.get('#coordinates').should('have.value', '55.7558, 37.6176');

            cy.window().then((win) => {
                expect(win.mapApp?.mapManager?.getCurrentZoom()).to.equal(14);
                expect(win.mapApp?.mapManager?.currentMarker).to.not.be.null;
            });

            // URL should remain unchanged (bookmarkable)
            cy.url().should('eq', url);
        });

        it('should handle sharing links with special locations', () => {
            const testCases = [
                { coords: '0,0', name: 'Equator/Prime Meridian' },
                { coords: '90,0', name: 'North Pole' },
                { coords: '-90,0', name: 'South Pole' },
                { coords: '0,180', name: 'International Date Line East' },
                { coords: '0,-180', name: 'International Date Line West' }
            ];

            testCases.forEach((testCase) => {
                cy.visit(`${baseUrl}?coords=${testCase.coords}`);
                cy.get('#coordinates').should('contain.value', testCase.coords.replace(',', ', '));
                cy.get('#error-message').should('not.have.class', 'show');
            });
        });
    });

    describe('Mobile and Responsive Behavior', () => {
        it('should work on mobile viewports', () => {
            cy.viewport('iphone-6');
            cy.visit(`${baseUrl}?coords=40.7128,-74.0060`);

            cy.get('#map').should('be.visible');
            cy.get('#coordinates').should('have.value', '40.7128, -74.0060');
        });

        it('should work on tablet viewports', () => {
            cy.viewport('ipad-2');
            cy.visit(`${baseUrl}?coords=51.5074,-0.1278&zoom=10`);

            cy.get('#coordinates').should('have.value', '51.5074, -0.1278');
            cy.window().then((win) => {
                expect(win.mapApp?.mapManager?.getCurrentZoom()).to.equal(10);
            });
        });
    });

    describe('Performance and Loading', () => {
        it('should load map within reasonable time', () => {
            cy.visit(`${baseUrl}?coords=40.7128,-74.0060`, {
                onBeforeLoad: (win) => {
                    // Mark start time
                    win.performance.mark('url-nav-start');
                }
            });

            cy.get('#loading-indicator').should('not.have.class', 'show');
            cy.get('#coordinates').should('have.value', '40.7128, -74.0060');

            cy.window().then((win) => {
                win.performance.mark('url-nav-end');
                win.performance.measure('url-navigation', 'url-nav-start', 'url-nav-end');

                const measure = win.performance.getEntriesByName('url-navigation')[0];
                expect(measure.duration).to.be.lessThan(5000); // Should load within 5 seconds
            });
        });

        it('should handle slow network gracefully', () => {
            // Simulate slow network
            cy.intercept('GET', '**/tile.openstreetmap.org/**', (req) => {
                req.reply((res) => {
                    res.delay(1000); // 1 second delay
                    res.send({ fixture: 'map-tile.png' });
                });
            });

            cy.visit(`${baseUrl}?coords=40.7128,-74.0060`);

            // Should show loading indicator initially
            cy.get('#loading-indicator').should('have.class', 'show');

            // Should eventually load
            cy.get('#coordinates', { timeout: 10000 }).should('have.value', '40.7128, -74.0060');
            cy.get('#loading-indicator').should('not.have.class', 'show');
        });
    });

    describe('Accessibility with URL Navigation', () => {
        it('should be accessible with screen readers', () => {
            cy.visit(`${baseUrl}?coords=40.7128,-74.0060`);

            // Check ARIA attributes
            cy.get('#coordinates')
                .should('have.attr', 'aria-invalid', 'false')
                .should('not.have.class', 'error');

            cy.get('#map')
                .should('have.attr', 'role', 'img')
                .should('have.attr', 'aria-label');
        });

        it('should support keyboard navigation after URL load', () => {
            cy.visit(`${baseUrl}?coords=40.7128,-74.0060`);

            // Should be able to focus input field
            cy.get('#coordinates').focus().should('have.focus');

            // Should be able to modify coordinates
            cy.get('#coordinates')
                .clear()
                .type('51.5074, -0.1278')
                .type('{enter}');

            cy.get('#coordinates').should('have.value', '51.5074, -0.1278');
        });
    });
});