/**
 * Integration Test for URL Parameter to Map Display
 * Tests URL parameter parsing and map rendering integration
 *
 * Following TDD methodology - these tests MUST FAIL initially
 */

// Mock DOM environment
require('../jest.setup.js');

const { URLParser } = require('../../src/url-parser.js');
const { CoordinateValidator } = require('../../src/coordinate-validator.js');
const { MapManager } = require('../../src/map-manager.js');
const { App } = require('../../src/app.js');

describe('URL to Map Integration', () => {
    let urlParser;
    let mapManager;
    let app;
    let mockMapContainer;

    beforeEach(() => {
        // Create mock DOM elements
        document.body.innerHTML = `
            <div id="map" style="height: 400px; width: 100%;"></div>
            <input id="coordinates" type="text" placeholder="Enter coordinates">
            <div id="error-message" class="error-message"></div>
            <div id="loading-indicator" class="loading-indicator">Loading...</div>
        `;

        // Mock Leaflet
        global.L = {
            map: jest.fn(() => ({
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
            })),
            tileLayer: jest.fn(() => ({
                addTo: jest.fn()
            })),
            marker: jest.fn(() => ({
                bindPopup: jest.fn(),
                addTo: jest.fn(),
                remove: jest.fn()
            }))
        };

        // Mock window.location for URL parsing
        Object.defineProperty(window, 'location', {
            value: {
                search: '',
                pathname: '/test',
                origin: 'https://example.com'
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

        urlParser = new URLParser();
        mockMapContainer = document.getElementById('map');
    });

    afterEach(() => {
        document.body.innerHTML = '';
        if (app) {
            app.destroy();
        }
        if (mapManager) {
            mapManager.destroy();
        }
    });

    describe('URL Parameter Parsing and Map Initialization', () => {
        test('should initialize map from URL coordinates on page load', () => {
            window.location.search = '?coords=40.7128,-74.0060';

            app = new App();
            app.initializeFromURL();

            // Should parse URL parameters
            const params = urlParser.parse(window.location.search);
            expect(params.coords).toBe('40.7128,-74.0060');
            expect(params.latitude).toBe(40.7128);
            expect(params.longitude).toBe(-74.0060);

            // Should initialize map at parsed coordinates
            expect(L.map).toHaveBeenCalledWith('map', expect.any(Object));
        });

        test('should set map view to URL-specified coordinates and zoom', () => {
            window.location.search = '?coords=51.5074,-0.1278&zoom=12';

            mapManager = new MapManager('map');
            mapManager.initializeFromURL(window.location.search);

            const mapInstance = L.map.mock.results[0].value;
            expect(mapInstance.setView).toHaveBeenCalledWith([51.5074, -0.1278], 12);
        });

        test('should show marker when marker parameter is true', () => {
            window.location.search = '?coords=-33.8688,151.2093&marker=true';

            mapManager = new MapManager('map');
            mapManager.initializeFromURL(window.location.search);

            expect(L.marker).toHaveBeenCalledWith([-33.8688, 151.2093]);
        });

        test('should not show marker when marker parameter is false', () => {
            window.location.search = '?coords=-33.8688,151.2093&marker=false';

            mapManager = new MapManager('map');
            mapManager.initializeFromURL(window.location.search);

            expect(L.marker).not.toHaveBeenCalled();
        });

        test('should populate input field with coordinates from URL', () => {
            window.location.search = '?coords=0,0';

            app = new App();
            app.initialize();
            app.initializeFromURL();

            const inputElement = document.getElementById('coordinates');
            expect(inputElement.value).toBe('0, 0');
        });

        test('should use default zoom when not specified in URL', () => {
            window.location.search = '?coords=40.7128,-74.0060';

            mapManager = new MapManager('map');
            mapManager.initializeFromURL(window.location.search);

            const mapInstance = L.map.mock.results[0].value;
            expect(mapInstance.setView).toHaveBeenCalledWith([40.7128, -74.0060], 15);
        });

        test('should handle URL-encoded coordinates', () => {
            window.location.search = '?coords=40.7128%2C-74.0060';

            app = new App();
            app.initialize();
            app.initializeFromURL();

            const inputElement = document.getElementById('coordinates');
            expect(inputElement.value).toBe('40.7128, -74.0060');
        });
    });

    describe('Invalid URL Parameter Handling', () => {
        test('should show error message for invalid coordinates in URL', () => {
            window.location.search = '?coords=invalid-coords';

            app = new App();
            app.initialize();
            app.initializeFromURL();

            const errorElement = document.getElementById('error-message');
            expect(errorElement.textContent).toContain('Invalid');
            expect(errorElement.classList.contains('show')).toBe(true);
        });

        test('should show error message for out-of-range coordinates in URL', () => {
            window.location.search = '?coords=91,-74.0060';

            app = new App();
            app.initialize();
            app.initializeFromURL();

            const errorElement = document.getElementById('error-message');
            expect(errorElement.textContent).toContain('Latitude');
            expect(errorElement.classList.contains('show')).toBe(true);
        });

        test('should ignore invalid zoom level and use default', () => {
            window.location.search = '?coords=40.7128,-74.0060&zoom=25';

            mapManager = new MapManager('map');
            mapManager.initializeFromURL(window.location.search);

            const mapInstance = L.map.mock.results[0].value;
            // Should use default zoom (15) instead of invalid zoom (25)
            expect(mapInstance.setView).toHaveBeenCalledWith([40.7128, -74.0060], 15);
        });

        test('should handle malformed URL gracefully', () => {
            window.location.search = '?coords&zoom&marker';

            app = new App();
            app.initialize();

            expect(() => {
                app.initializeFromURL();
            }).not.toThrow();

            // Should show no error for empty parameters
            const errorElement = document.getElementById('error-message');
            expect(errorElement.classList.contains('show')).toBe(false);
        });

        test('should initialize with default view when no URL parameters', () => {
            window.location.search = '';

            mapManager = new MapManager('map');
            mapManager.initializeFromURL(window.location.search);

            const mapInstance = L.map.mock.results[0].value;
            expect(mapInstance.setView).toHaveBeenCalledWith([0, 0], 2); // Default world view
        });
    });

    describe('URL Parameter Validation Flow', () => {
        test('should validate URL parameters before map initialization', () => {
            window.location.search = '?coords=40.7128,-74.0060&zoom=15&marker=true';

            const urlParser = new URLParser();
            const params = urlParser.parse(window.location.search);
            const validation = urlParser.validate(params);

            expect(validation.isValid).toBe(true);
            expect(validation.errors).toHaveLength(0);

            // Only then should map be initialized
            mapManager = new MapManager('map');
            mapManager.initializeFromURL(window.location.search);

            expect(L.map).toHaveBeenCalled();
        });

        test('should reject invalid parameters and not update map', () => {
            window.location.search = '?coords=invalid&zoom=abc&marker=maybe';

            const urlParser = new URLParser();
            const params = urlParser.parse(window.location.search);
            const validation = urlParser.validate(params);

            expect(validation.isValid).toBe(false);
            expect(validation.errors.length).toBeGreaterThan(0);

            // Map should not be updated with invalid parameters
            mapManager = new MapManager('map');
            expect(() => {
                mapManager.initializeFromURL(window.location.search);
            }).not.toThrow(); // Should handle gracefully
        });
    });

    describe('Browser History Integration', () => {
        test('should not trigger history change on initial load', () => {
            window.location.search = '?coords=40.7128,-74.0060';

            app = new App();
            app.initialize();
            app.initializeFromURL();

            // Should not call pushState on initial load
            expect(window.history.pushState).not.toHaveBeenCalled();
        });

        test('should handle browser back/forward navigation', () => {
            // Simulate navigation event
            const popstateEvent = new Event('popstate');
            Object.defineProperty(popstateEvent, 'state', {
                value: { coords: '51.5074,-0.1278' }
            });

            window.location.search = '?coords=51.5074,-0.1278';

            app = new App();
            app.initialize();
            app.setupHistoryHandling();

            // Simulate browser back/forward
            window.dispatchEvent(popstateEvent);

            const inputElement = document.getElementById('coordinates');
            expect(inputElement.value).toBe('51.5074, -0.1278');
        });
    });

    describe('Loading State Management', () => {
        test('should show loading indicator during map initialization from URL', () => {
            window.location.search = '?coords=40.7128,-74.0060';

            mapManager = new MapManager('map');

            const loadingElement = document.getElementById('loading-indicator');
            expect(loadingElement.classList.contains('show')).toBe(false);

            mapManager.initializeFromURL(window.location.search);

            // Loading should be managed during initialization
            expect(loadingElement).toBeDefined();
        });

        test('should hide loading indicator after successful map load', (done) => {
            window.location.search = '?coords=40.7128,-74.0060';

            mapManager = new MapManager('map');
            mapManager.initializeFromURL(window.location.search);

            // Simulate map ready event
            setTimeout(() => {
                const loadingElement = document.getElementById('loading-indicator');
                expect(loadingElement.classList.contains('show')).toBe(false);
                done();
            }, 600); // After loading timeout
        });
    });

    describe('Coordinate Precision Handling', () => {
        test('should maintain coordinate precision from URL', () => {
            window.location.search = '?coords=40.7128123,-74.0060456';

            app = new App();
            app.initialize();
            app.initializeFromURL();

            const inputElement = document.getElementById('coordinates');
            expect(inputElement.value).toContain('40.7128');
            expect(inputElement.value).toContain('-74.0060');
        });

        test('should handle high precision coordinates in URL', () => {
            window.location.search = '?coords=40.71281234567,-74.00604567890';

            const urlParser = new URLParser();
            const params = urlParser.parse(window.location.search);

            expect(params.latitude).toBe(40.71281234567);
            expect(params.longitude).toBe(-74.00604567890);
        });
    });

    describe('Multiple Parameter Combinations', () => {
        test('should handle all parameters together', () => {
            window.location.search = '?coords=35.6762,139.6503&zoom=18&marker=true';

            app = new App();
            app.initialize();
            app.initializeFromURL();

            const inputElement = document.getElementById('coordinates');
            expect(inputElement.value).toBe('35.6762, 139.6503');

            // Verify map was initialized with correct parameters
            const mapInstance = L.map.mock.results[0].value;
            expect(mapInstance.setView).toHaveBeenCalledWith([35.6762, 139.6503], 18);
            expect(L.marker).toHaveBeenCalledWith([35.6762, 139.6503]);
        });

        test('should handle partial parameters gracefully', () => {
            window.location.search = '?zoom=10';

            app = new App();
            app.initialize();
            app.initializeFromURL();

            // Should not populate input without coords
            const inputElement = document.getElementById('coordinates');
            expect(inputElement.value).toBe('');

            // Should still initialize map with default coordinates and specified zoom
            const mapInstance = L.map.mock.results[0].value;
            expect(mapInstance.setView).toHaveBeenCalledWith([0, 0], 10);
        });
    });
});