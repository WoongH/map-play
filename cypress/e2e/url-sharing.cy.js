/**
 * E2E Test for URL Sharing Workflow
 * Tests complete user journey for sharing URLs with coordinates
 *
 * Following TDD methodology - these tests MUST FAIL initially
 */

describe('URL Sharing Workflow E2E Tests', () => {
    const baseUrl = Cypress.config('baseUrl') || 'http://localhost:8000';

    beforeEach(() => {
        // Intercept map tile requests
        cy.intercept('GET', '**/tile.openstreetmap.org/**', { fixture: 'map-tile.png' });
    });

    describe('Complete URL Sharing User Journey', () => {
        it('should allow user to enter coordinates and share resulting URL', () => {
            // Start with empty page
            cy.visit(baseUrl);

            // User enters coordinates
            cy.get('#coordinates')
                .should('be.visible')
                .type('40.7128, -74.0060')
                .type('{enter}');

            // URL should be updated
            cy.url().should('include', 'coords=40.7128%2C-74.0060');

            // Get the updated URL
            cy.url().then((url) => {
                // Simulate sharing this URL (visit it as if someone else clicked the link)
                cy.visit(url);

                // Shared link should work correctly
                cy.get('#coordinates').should('have.value', '40.7128, -74.0060');
                cy.get('#coordinates').should('have.class', 'success');
                cy.get('#error-message').should('not.have.class', 'show');
            });
        });

        it('should create shareable URLs with zoom level', () => {
            cy.visit(baseUrl);

            // Enter coordinates
            cy.get('#coordinates')
                .type('51.5074, -0.1278')
                .type('{enter}');

            // Wait for map to load and then check zoom
            cy.wait(1000);

            // Get current URL with zoom parameter
            cy.url().then((currentUrl) => {
                // Should include zoom in URL
                expect(currentUrl).to.match(/[?&]zoom=\d+/);

                // Visit the URL in a new session
                cy.visit(currentUrl);

                // Verify coordinates and zoom are preserved
                cy.get('#coordinates').should('have.value', '51.5074, -0.1278');

                cy.window().then((win) => {
                    const zoom = win.mapApp?.mapManager?.getCurrentZoom();
                    expect(zoom).to.be.a('number');
                    expect(zoom).to.be.greaterThan(2);
                });
            });
        });

        it('should create shareable URLs via map click', () => {
            cy.visit(baseUrl);

            // Wait for map to be ready
            cy.get('#map').should('be.visible');
            cy.get('#loading-indicator').should('not.have.class', 'show');

            // Simulate clicking on map (we'll trigger the click handler directly)
            cy.window().then((win) => {
                // Simulate map click at specific coordinates
                const clickEvent = {
                    latlng: {
                        lat: 35.6762,
                        lng: 139.6503
                    }
                };

                // Trigger the map click handler
                win.mapApp?.handleMapClick(clickEvent);
            });

            // URL should be updated with clicked coordinates
            cy.url().should('include', 'coords=35.6762%2C139.6503');

            // Input should be updated
            cy.get('#coordinates').should('contain.value', '35.6762');

            // Get the generated URL and test sharing
            cy.url().then((url) => {
                cy.visit(url);
                cy.get('#coordinates').should('contain.value', '35.6762');
                cy.get('#coordinates').should('contain.value', '139.6503');
            });
        });
    });

    describe('Social Sharing and URL Formatting', () => {
        it('should generate clean URLs suitable for social sharing', () => {
            cy.visit(baseUrl);

            cy.get('#coordinates')
                .type('48.8566, 2.3522')
                .type('{enter}');

            cy.url().then((url) => {
                // URL should be properly encoded
                expect(url).to.include('coords=48.8566%2C2.3522');

                // Should not contain unnecessary parameters
                expect(url).not.to.include('&marker=false');

                // Should include marker=true if marker is shown
                cy.window().then((win) => {
                    if (win.mapApp?.mapManager?.currentMarker) {
                        expect(url).to.include('marker=true');
                    }
                });
            });
        });

        it('should create URLs that work when copied to clipboard', () => {
            const testCoordinates = '37.7749, -122.4194';

            cy.visit(baseUrl);

            cy.get('#coordinates')
                .type(testCoordinates)
                .type('{enter}');

            // Simulate copying URL to clipboard and pasting in new session
            cy.url().then((copiedUrl) => {
                // Simulate what happens when someone pastes the URL
                cy.visit(copiedUrl);

                // Should load correctly
                cy.get('#coordinates').should('have.value', testCoordinates);
                cy.get('#error-message').should('not.have.class', 'show');
            });
        });

        it('should handle URLs shared via different platforms', () => {
            const originalUrl = `${baseUrl}?coords=55.7558,37.6176&zoom=12&marker=true`;

            // Test direct URL sharing
            cy.visit(originalUrl);
            cy.get('#coordinates').should('have.value', '55.7558, 37.6176');

            // Test URL with additional tracking parameters (simulating social media)
            const urlWithTracking = `${originalUrl}&utm_source=twitter&utm_campaign=share`;
            cy.visit(urlWithTracking);

            // Core functionality should still work
            cy.get('#coordinates').should('have.value', '55.7558, 37.6176');
            cy.window().then((win) => {
                expect(win.mapApp?.mapManager?.getCurrentZoom()).to.equal(12);
            });
        });
    });

    describe('Multi-User Sharing Scenarios', () => {
        it('should support multiple users sharing different locations', () => {
            const locations = [
                { coords: '40.7128,-74.0060', name: 'New York' },
                { coords: '51.5074,-0.1278', name: 'London' },
                { coords: '35.6762,139.6503', name: 'Tokyo' }
            ];

            locations.forEach((location, index) => {
                cy.visit(`${baseUrl}?coords=${location.coords}`);

                cy.get('#coordinates').should('contain.value', location.coords.split(',')[0]);
                cy.get('#coordinates').should('contain.value', location.coords.split(',')[1]);
                cy.get('#error-message').should('not.have.class', 'show');
            });
        });

        it('should handle concurrent sharing without conflicts', () => {
            // Simulate rapid URL changes as if multiple users are sharing
            const rapidLocations = [
                '0,0',
                '10,10',
                '20,20',
                '30,30',
                '25.7617,85.3206' // Final location: Kathmandu
            ];

            cy.visit(baseUrl);

            rapidLocations.forEach((coords, index) => {
                cy.get('#coordinates')
                    .clear()
                    .type(coords.replace(',', ', '))
                    .type('{enter}');

                cy.url().should('include', `coords=${encodeURIComponent(coords)}`);
            });

            // Final state should be correct
            cy.get('#coordinates').should('have.value', '25.7617, 85.3206');
        });
    });

    describe('URL Sharing with Different Coordinate Formats', () => {
        it('should share URLs with high precision coordinates', () => {
            const highPrecisionCoords = '40.712812345678, -74.006056789012';

            cy.visit(baseUrl);

            cy.get('#coordinates')
                .type(highPrecisionCoords)
                .type('{enter}');

            cy.url().then((url) => {
                cy.visit(url);

                // Should preserve reasonable precision
                cy.get('#coordinates').should('contain.value', '40.7128');
                cy.get('#coordinates').should('contain.value', '-74.0060');
            });
        });

        it('should share URLs with boundary coordinates', () => {
            const boundaryTests = [
                { coords: '90, 180', name: 'Maximum bounds' },
                { coords: '-90, -180', name: 'Minimum bounds' },
                { coords: '0, 0', name: 'Origin' }
            ];

            boundaryTests.forEach((test) => {
                cy.visit(baseUrl);

                cy.get('#coordinates')
                    .clear()
                    .type(test.coords)
                    .type('{enter}');

                cy.url().then((url) => {
                    cy.visit(url);
                    cy.get('#coordinates').should('have.value', test.coords);
                });
            });
        });

        it('should handle sharing URLs with special coordinate values', () => {
            // Test coordinates that might cause encoding issues
            const specialCoords = [
                { input: '12.345, -67.890', expected: '12.345, -67.890' },
                { input: '0.0001, -0.0001', expected: '0.0001, -0.0001' },
                { input: '-0.5, 0.5', expected: '-0.5, 0.5' }
            ];

            specialCoords.forEach((test) => {
                cy.visit(baseUrl);

                cy.get('#coordinates')
                    .clear()
                    .type(test.input)
                    .type('{enter}');

                cy.url().then((url) => {
                    cy.visit(url);
                    cy.get('#coordinates').should('have.value', test.expected);
                });
            });
        });
    });

    describe('URL Persistence and State Management', () => {
        it('should maintain shared URL state through browser refresh', () => {
            const testUrl = `${baseUrl}?coords=59.3293,18.0686&zoom=14&marker=true`;

            cy.visit(testUrl);
            cy.get('#coordinates').should('have.value', '59.3293, 18.0686');

            // Refresh the page
            cy.reload();

            // State should persist
            cy.get('#coordinates').should('have.value', '59.3293, 18.0686');
            cy.window().then((win) => {
                expect(win.mapApp?.mapManager?.getCurrentZoom()).to.equal(14);
            });
        });

        it('should handle browser history with shared URLs', () => {
            // Visit first shared location
            cy.visit(`${baseUrl}?coords=52.3676,4.9041`); // Amsterdam
            cy.get('#coordinates').should('contain.value', '52.3676');

            // Navigate to second location via manual input
            cy.get('#coordinates')
                .clear()
                .type('41.9028, 12.4964') // Rome
                .type('{enter}');

            cy.url().should('include', 'coords=41.9028%2C12.4964');

            // Test browser back button
            cy.go('back');
            cy.get('#coordinates').should('contain.value', '52.3676');

            // Test browser forward button
            cy.go('forward');
            cy.get('#coordinates').should('contain.value', '41.9028');
        });

        it('should preserve URL parameters when updating coordinates', () => {
            // Start with URL that has additional parameters
            cy.visit(`${baseUrl}?existing=value&coords=40.7128,-74.0060&other=param`);

            // Update coordinates
            cy.get('#coordinates')
                .clear()
                .type('51.5074, -0.1278')
                .type('{enter}');

            // URL should preserve other parameters
            cy.url().should('include', 'existing=value');
            cy.url().should('include', 'other=param');
            cy.url().should('include', 'coords=51.5074%2C-0.1278');
        });
    });

    describe('URL Sharing Error Handling', () => {
        it('should handle sharing URLs with invalid coordinates gracefully', () => {
            const invalidUrl = `${baseUrl}?coords=invalid-data`;

            cy.visit(invalidUrl);

            // Should show error message
            cy.get('#error-message').should('have.class', 'show');

            // User should still be able to enter valid coordinates
            cy.get('#coordinates')
                .clear()
                .type('40.7128, -74.0060')
                .type('{enter}');

            // Should recover and work normally
            cy.get('#error-message').should('not.have.class', 'show');
            cy.url().should('include', 'coords=40.7128%2C-74.0060');
        });

        it('should handle malformed URLs when sharing', () => {
            const malformedUrl = `${baseUrl}?coords=40.7128%2C&zoom=abc&marker=maybe`;

            cy.visit(malformedUrl);

            // Should not crash the application
            cy.get('#map').should('be.visible');

            // Should handle the malformed data gracefully
            cy.get('#error-message').should('exist');
        });

        it('should provide fallback when URL sharing fails', () => {
            cy.visit(baseUrl);

            // Mock history API failure
            cy.window().then((win) => {
                delete win.history.pushState;
            });

            // User should still be able to use the app
            cy.get('#coordinates')
                .type('40.7128, -74.0060')
                .type('{enter}');

            // Map should still work even if URL updating fails
            cy.get('#coordinates').should('have.class', 'success');
            cy.get('#error-message').should('not.have.class', 'show');
        });
    });

    describe('Cross-Platform URL Sharing', () => {
        it('should work when URLs are shared via mobile messaging apps', () => {
            // Simulate mobile viewport
            cy.viewport('iphone-6');

            const mobileSharedUrl = `${baseUrl}?coords=1.3521,103.8198&zoom=16`; // Singapore

            cy.visit(mobileSharedUrl);

            cy.get('#coordinates').should('have.value', '1.3521, 103.8198');
            cy.get('#map').should('be.visible');
        });

        it('should work when URLs are shared via email or messaging', () => {
            // Simulate URL that might be line-wrapped in email
            const emailSharedUrl = `${baseUrl}?coords=64.1466,-21.9426&zoom=11&marker=true`; // Reykjavik

            cy.visit(emailSharedUrl);

            cy.get('#coordinates').should('have.value', '64.1466, -21.9426');
            cy.window().then((win) => {
                expect(win.mapApp?.mapManager?.getCurrentZoom()).to.equal(11);
            });
        });

        it('should handle URLs shared through QR codes', () => {
            // QR codes might have different encoding
            const qrCodeUrl = `${baseUrl}?coords=-41.2865%2C174.7762`; // Wellington

            cy.visit(qrCodeUrl);

            cy.get('#coordinates').should('have.value', '-41.2865, 174.7762');
        });
    });

    describe('Accessibility in URL Sharing Context', () => {
        it('should be accessible when loaded from shared URL', () => {
            cy.visit(`${baseUrl}?coords=60.1699,24.9384`); // Helsinki

            // Check accessibility attributes are correct
            cy.get('#coordinates')
                .should('have.attr', 'aria-invalid', 'false')
                .should('not.have.attr', 'aria-describedby');

            cy.get('#map')
                .should('have.attr', 'role', 'img')
                .should('have.attr', 'aria-label');
        });

        it('should announce coordinate changes for screen readers', () => {
            cy.visit(`${baseUrl}?coords=45.4642,9.1900`); // Milan

            // Input should have proper ARIA state
            cy.get('#coordinates')
                .should('have.class', 'success')
                .should('have.attr', 'aria-invalid', 'false');
        });
    });

    describe('Performance with Shared URLs', () => {
        it('should load shared URLs quickly', () => {
            const performanceUrl = `${baseUrl}?coords=39.9042,116.4074&zoom=13`; // Beijing

            cy.visit(performanceUrl, {
                onBeforeLoad: (win) => {
                    win.performance.mark('shared-url-start');
                }
            });

            cy.get('#coordinates').should('have.value', '39.9042, 116.4074');

            cy.window().then((win) => {
                win.performance.mark('shared-url-end');
                win.performance.measure('shared-url-load', 'shared-url-start', 'shared-url-end');

                const measure = win.performance.getEntriesByName('shared-url-load')[0];
                expect(measure.duration).to.be.lessThan(3000); // Should load within 3 seconds
            });
        });

        it('should handle sharing multiple URLs in sequence efficiently', () => {
            const urls = [
                `${baseUrl}?coords=31.2304,121.4737`, // Shanghai
                `${baseUrl}?coords=19.0760,72.8777`,  // Mumbai
                `${baseUrl}?coords=-26.2041,28.0473`  // Johannesburg
            ];

            urls.forEach((url, index) => {
                cy.visit(url);
                cy.get('#coordinates').should('be.visible');
                // Each load should be reasonably fast
                cy.get('#loading-indicator', { timeout: 5000 }).should('not.have.class', 'show');
            });
        });
    });
});