/**
 * Integration Test for Manual Input to URL Update
 * Tests coordinate input updating URL parameters without page reload
 *
 * Following TDD methodology - these tests MUST FAIL initially
 */

// Mock DOM environment
require('../jest.setup.js');

const { URLParser } = require('../../src/url-parser.js');
const { CoordinateValidator } = require('../../src/coordinate-validator.js');
const { MapManager } = require('../../src/map-manager.js');
const { App } = require('../../src/app.js');

describe('Input to URL Integration', () => {
    let app;
    let urlParser;
    let inputElement;
    let mapInstance;

    beforeEach(() => {
        // Create mock DOM elements
        document.body.innerHTML = `
            <div id="map" style="height: 400px; width: 100%;"></div>
            <input id="coordinates" type="text" placeholder="Enter coordinates">
            <div id="error-message" class="error-message"></div>
            <div id="loading-indicator" class="loading-indicator">Loading...</div>
        `;

        // Mock Leaflet
        mapInstance = {
            setView: jest.fn(),
            on: jest.fn(),
            whenReady: jest.fn(),
            keyboard: { enable: jest.fn() },
            remove: jest.fn(),
            getBounds: jest.fn(() => ({
                getNorth: () => 45,
                getSouth: () => 35,
                getEast: () => -70,
                getWest: () => -80
            })),
            invalidateSize: jest.fn(),
            getCenter: jest.fn(() => ({ lat: 40.7128, lng: -74.0060 })),
            getZoom: jest.fn(() => 15)
        };

        global.L = {
            map: jest.fn(() => mapInstance),
            tileLayer: jest.fn(() => ({
                addTo: jest.fn()
            })),
            marker: jest.fn(() => ({
                bindPopup: jest.fn(),
                addTo: jest.fn(),
                remove: jest.fn()
            }))
        };

        // Mock window.location
        Object.defineProperty(window, 'location', {
            value: {
                search: '',
                pathname: '/test',
                origin: 'https://example.com',
                href: 'https://example.com/test'
            },
            writable: true
        });

        // Mock history API
        Object.defineProperty(window, 'history', {
            value: {
                pushState: jest.fn()
            },
            writable: true
        });

        inputElement = document.getElementById('coordinates');
        urlParser = new URLParser();
    });

    afterEach(() => {
        document.body.innerHTML = '';
        if (app) {
            app.destroy();
        }
        jest.clearAllMocks();
    });

    describe('Manual Coordinate Input URL Updates', () => {
        test('should update URL when valid coordinates are entered', () => {
            app = new App();
            app.initialize();
            app.enableURLSync();

            // Simulate user typing coordinates
            inputElement.value = '40.7128, -74.0060';
            inputElement.dispatchEvent(new Event('input'));

            // Wait for debounce
            setTimeout(() => {
                expect(window.history.pushState).toHaveBeenCalledWith(
                    null,
                    '',
                    '/test?coords=40.7128%2C-74.0060'
                );
            }, 350);
        });

        test('should update URL with zoom parameter when map zoom changes', () => {
            app = new App();
            app.initialize();
            app.enableURLSync();

            // Set coordinates first
            inputElement.value = '51.5074, -0.1278';
            inputElement.dispatchEvent(new Event('input'));

            // Simulate zoom change
            mapInstance.getZoom.mockReturnValue(12);

            setTimeout(() => {
                expect(window.history.pushState).toHaveBeenCalledWith(
                    null,
                    '',
                    '/test?coords=51.5074%2C-0.1278&zoom=12'
                );
            }, 350);
        });

        test('should update URL immediately on Enter key press', () => {
            app = new App();
            app.initialize();
            app.enableURLSync();

            inputElement.value = '-33.8688, 151.2093';

            // Simulate Enter key press
            const enterEvent = new KeyboardEvent('keydown', { key: 'Enter' });
            inputElement.dispatchEvent(enterEvent);

            expect(window.history.pushState).toHaveBeenCalledWith(
                null,
                '',
                '/test?coords=-33.8688%2C151.2093'
            );
        });

        test('should preserve existing URL parameters when updating coords', () => {
            window.location.search = '?existing=value&other=param';

            app = new App();
            app.initialize();
            app.enableURLSync();

            inputElement.value = '0, 0';
            inputElement.dispatchEvent(new Event('input'));

            setTimeout(() => {
                expect(window.history.pushState).toHaveBeenCalledWith(
                    null,
                    '',
                    '/test?existing=value&other=param&coords=0%2C0'
                );
            }, 350);
        });

        test('should remove coords parameter when input is cleared', () => {
            window.location.search = '?coords=40.7128,-74.0060&zoom=15';

            app = new App();
            app.initialize();
            app.enableURLSync();

            inputElement.value = '';
            inputElement.dispatchEvent(new Event('input'));

            setTimeout(() => {
                expect(window.history.pushState).toHaveBeenCalledWith(
                    null,
                    '',
                    '/test?zoom=15'
                );
            }, 350);
        });

        test('should not update URL for invalid coordinates', () => {
            app = new App();
            app.initialize();
            app.enableURLSync();

            inputElement.value = 'invalid coordinates';
            inputElement.dispatchEvent(new Event('input'));

            setTimeout(() => {
                expect(window.history.pushState).not.toHaveBeenCalled();
            }, 350);
        });

        test('should handle coordinates at boundary values', () => {
            app = new App();
            app.initialize();
            app.enableURLSync();

            inputElement.value = '90, -180';
            inputElement.dispatchEvent(new Event('input'));

            setTimeout(() => {
                expect(window.history.pushState).toHaveBeenCalledWith(
                    null,
                    '',
                    '/test?coords=90%2C-180'
                );
            }, 350);
        });
    });

    describe('Map Click to URL Update', () => {
        test('should update URL when map is clicked', () => {
            app = new App();
            app.initialize();
            app.enableURLSync();

            // Simulate map click event
            const clickEvent = {
                latlng: {
                    lat: 35.6762,
                    lng: 139.6503
                }
            };

            // Get the map click handler and call it
            const mapClickHandler = mapInstance.on.mock.calls.find(
                call => call[0] === 'click'
            )[1];

            mapClickHandler(clickEvent);

            expect(window.history.pushState).toHaveBeenCalledWith(
                null,
                '',
                '/test?coords=35.6762%2C139.6503'
            );
        });

        test('should update input field and URL when map is clicked', () => {
            app = new App();
            app.initialize();
            app.enableURLSync();

            const clickEvent = {
                latlng: {
                    lat: 48.8566,
                    lng: 2.3522
                }
            };

            const mapClickHandler = mapInstance.on.mock.calls.find(
                call => call[0] === 'click'
            )[1];

            mapClickHandler(clickEvent);

            // Input should be updated
            expect(inputElement.value).toBe('48.8566, 2.3522');

            // URL should be updated
            expect(window.history.pushState).toHaveBeenCalledWith(
                null,
                '',
                '/test?coords=48.8566%2C2.3522'
            );
        });

        test('should handle map click with high precision coordinates', () => {
            app = new App();
            app.initialize();
            app.enableURLSync();

            const clickEvent = {
                latlng: {
                    lat: 40.712812345678,
                    lng: -74.006056789012
                }
            };

            const mapClickHandler = mapInstance.on.mock.calls.find(
                call => call[0] === 'click'
            )[1];

            mapClickHandler(clickEvent);

            // Should format to appropriate precision
            expect(inputElement.value).toMatch(/40\.7128.*-74\.0061/);
            expect(window.history.pushState).toHaveBeenCalled();
        });
    });

    describe('Debounced URL Updates', () => {
        jest.useFakeTimers();

        afterEach(() => {
            jest.useRealTimers();
        });

        test('should debounce rapid input changes', () => {
            app = new App();
            app.initialize();
            app.enableURLSync();

            // Rapid input changes
            inputElement.value = '40.7';
            inputElement.dispatchEvent(new Event('input'));

            inputElement.value = '40.71';
            inputElement.dispatchEvent(new Event('input'));

            inputElement.value = '40.7128, -74';
            inputElement.dispatchEvent(new Event('input'));

            inputElement.value = '40.7128, -74.0060';
            inputElement.dispatchEvent(new Event('input'));

            // Should not update URL yet
            expect(window.history.pushState).not.toHaveBeenCalled();

            // Fast-forward past debounce delay
            jest.advanceTimersByTime(350);

            // Should update URL only once with final value
            expect(window.history.pushState).toHaveBeenCalledTimes(1);
            expect(window.history.pushState).toHaveBeenCalledWith(
                null,
                '',
                '/test?coords=40.7128%2C-74.0060'
            );
        });

        test('should update URL immediately on Enter despite debounce', () => {
            app = new App();
            app.initialize();
            app.enableURLSync();

            inputElement.value = '51.5074, -0.1278';
            inputElement.dispatchEvent(new Event('input'));

            // Before debounce completes, press Enter
            jest.advanceTimersByTime(100);

            const enterEvent = new KeyboardEvent('keydown', { key: 'Enter' });
            inputElement.dispatchEvent(enterEvent);

            // Should update immediately
            expect(window.history.pushState).toHaveBeenCalledWith(
                null,
                '',
                '/test?coords=51.5074%2C-0.1278'
            );

            // Complete debounce timer
            jest.advanceTimersByTime(300);

            // Should not update again
            expect(window.history.pushState).toHaveBeenCalledTimes(1);
        });
    });

    describe('URL Parameter Building', () => {
        test('should build URL parameters with marker state', () => {
            app = new App();
            app.initialize();
            app.enableURLSync();

            // Mock marker visibility
            app.mapManager.currentMarker = { addTo: jest.fn() };

            inputElement.value = '40.7128, -74.0060';
            inputElement.dispatchEvent(new Event('input'));

            setTimeout(() => {
                expect(window.history.pushState).toHaveBeenCalledWith(
                    null,
                    '',
                    '/test?coords=40.7128%2C-74.0060&marker=true'
                );
            }, 350);
        });

        test('should build URL parameters without marker when not visible', () => {
            app = new App();
            app.initialize();
            app.enableURLSync();

            // Ensure no marker
            app.mapManager.currentMarker = null;

            inputElement.value = '40.7128, -74.0060';
            inputElement.dispatchEvent(new Event('input'));

            setTimeout(() => {
                expect(window.history.pushState).toHaveBeenCalledWith(
                    null,
                    '',
                    '/test?coords=40.7128%2C-74.0060&marker=false'
                );
            }, 350);
        });

        test('should handle URL parameter encoding correctly', () => {
            app = new App();
            app.initialize();
            app.enableURLSync();

            // Coordinates with special formatting
            inputElement.value = '40.7128123, -74.0060456';
            inputElement.dispatchEvent(new Event('input'));

            setTimeout(() => {
                const call = window.history.pushState.mock.calls[0];
                const url = call[2];
                expect(url).toContain('coords=40.7128123%2C-74.0060456');
            }, 350);
        });
    });

    describe('Error Handling for URL Updates', () => {
        test('should handle missing history API gracefully', () => {
            delete window.history;

            app = new App();
            app.initialize();
            app.enableURLSync();

            inputElement.value = '40.7128, -74.0060';

            expect(() => {
                inputElement.dispatchEvent(new Event('input'));
            }).not.toThrow();
        });

        test('should handle URL building errors gracefully', () => {
            app = new App();
            app.initialize();
            app.enableURLSync();

            // Mock URLParser to throw error
            jest.spyOn(urlParser, 'build').mockImplementation(() => {
                throw new Error('URL building failed');
            });

            inputElement.value = '40.7128, -74.0060';

            expect(() => {
                inputElement.dispatchEvent(new Event('input'));
            }).not.toThrow();

            expect(window.history.pushState).not.toHaveBeenCalled();
        });

        test('should validate coordinates before updating URL', () => {
            app = new App();
            app.initialize();
            app.enableURLSync();

            // Out of range coordinates
            inputElement.value = '91, -74.0060';
            inputElement.dispatchEvent(new Event('input'));

            setTimeout(() => {
                expect(window.history.pushState).not.toHaveBeenCalled();
            }, 350);
        });

        test('should not update URL when app is not in URL sync mode', () => {
            app = new App();
            app.initialize();
            // Don't enable URL sync

            inputElement.value = '40.7128, -74.0060';
            inputElement.dispatchEvent(new Event('input'));

            setTimeout(() => {
                expect(window.history.pushState).not.toHaveBeenCalled();
            }, 350);
        });
    });

    describe('Multiple Sequential Updates', () => {
        test('should handle multiple coordinate changes correctly', () => {
            app = new App();
            app.initialize();
            app.enableURLSync();

            // First coordinate change
            inputElement.value = '40.7128, -74.0060';
            const enterEvent1 = new KeyboardEvent('keydown', { key: 'Enter' });
            inputElement.dispatchEvent(enterEvent1);

            // Second coordinate change
            inputElement.value = '51.5074, -0.1278';
            const enterEvent2 = new KeyboardEvent('keydown', { key: 'Enter' });
            inputElement.dispatchEvent(enterEvent2);

            expect(window.history.pushState).toHaveBeenCalledTimes(2);
            expect(window.history.pushState).toHaveBeenLastCalledWith(
                null,
                '',
                '/test?coords=51.5074%2C-0.1278'
            );
        });

        test('should handle alternating input and clear operations', () => {
            app = new App();
            app.initialize();
            app.enableURLSync();

            // Set coordinates
            inputElement.value = '40.7128, -74.0060';
            inputElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));

            // Clear input
            inputElement.value = '';
            inputElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));

            // Set different coordinates
            inputElement.value = '51.5074, -0.1278';
            inputElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));

            expect(window.history.pushState).toHaveBeenCalledTimes(3);
        });
    });
});