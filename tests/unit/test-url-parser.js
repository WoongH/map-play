/**
 * Unit Tests for URL Parser Module
 * Tests URL parameter parsing, validation, and building functionality
 *
 * Following TDD methodology - these tests MUST FAIL initially
 */

const { URLParser } = require('../../src/url-parser.js');

describe('URLParser', () => {
    let urlParser;

    beforeEach(() => {
        urlParser = new URLParser();
    });

    describe('Constructor', () => {
        test('should initialize with correct default values', () => {
            expect(urlParser.PARAM_NAMES.COORDS).toBe('coords');
            expect(urlParser.PARAM_NAMES.ZOOM).toBe('zoom');
            expect(urlParser.PARAM_NAMES.MARKER).toBe('marker');
            expect(urlParser.DEFAULTS.ZOOM).toBe(15);
            expect(urlParser.DEFAULTS.MARKER).toBe(true);
        });

        test('should initialize with correct validation ranges', () => {
            expect(urlParser.VALIDATION.MIN_ZOOM).toBe(2);
            expect(urlParser.VALIDATION.MAX_ZOOM).toBe(18);
            expect(urlParser.VALIDATION.MIN_LATITUDE).toBe(-90);
            expect(urlParser.VALIDATION.MAX_LATITUDE).toBe(90);
            expect(urlParser.VALIDATION.MIN_LONGITUDE).toBe(-180);
            expect(urlParser.VALIDATION.MAX_LONGITUDE).toBe(180);
        });
    });

    describe('parse()', () => {
        test('should parse valid URL with coords parameter', () => {
            const url = 'https://example.com?coords=40.7128,-74.0060';
            const result = urlParser.parse(url);

            expect(result.coords).toBe('40.7128,-74.0060');
            expect(result.latitude).toBe(40.7128);
            expect(result.longitude).toBe(-74.0060);
        });

        test('should parse URL with coords and zoom parameters', () => {
            const url = 'https://example.com?coords=51.5074,-0.1278&zoom=12';
            const result = urlParser.parse(url);

            expect(result.coords).toBe('51.5074,-0.1278');
            expect(result.zoom).toBe('12');
            expect(result.latitude).toBe(51.5074);
            expect(result.longitude).toBe(-0.1278);
        });

        test('should parse URL with all parameters', () => {
            const url = 'https://example.com?coords=-33.8688,151.2093&zoom=15&marker=true';
            const result = urlParser.parse(url);

            expect(result.coords).toBe('-33.8688,151.2093');
            expect(result.zoom).toBe('15');
            expect(result.marker).toBe('true');
            expect(result.latitude).toBe(-33.8688);
            expect(result.longitude).toBe(151.2093);
        });

        test('should return empty object for URL without parameters', () => {
            const url = 'https://example.com';
            const result = urlParser.parse(url);

            expect(result).toEqual({});
        });

        test('should handle URL with no coords parameter', () => {
            const url = 'https://example.com?zoom=10&marker=false';
            const result = urlParser.parse(url);

            expect(result.zoom).toBe('10');
            expect(result.marker).toBe('false');
            expect(result.coords).toBeUndefined();
            expect(result.latitude).toBeUndefined();
            expect(result.longitude).toBeUndefined();
        });

        test('should handle malformed coords parameter', () => {
            const url = 'https://example.com?coords=invalid';
            const result = urlParser.parse(url);

            expect(result.coords).toBe('invalid');
            expect(result.latitude).toBeUndefined();
            expect(result.longitude).toBeUndefined();
        });

        test('should parse negative coordinates correctly', () => {
            const url = 'https://example.com?coords=-90,-180';
            const result = urlParser.parse(url);

            expect(result.latitude).toBe(-90);
            expect(result.longitude).toBe(-180);
        });

        test('should handle URL with fragment and other parameters', () => {
            const url = 'https://example.com?coords=0,0&other=value#fragment';
            const result = urlParser.parse(url);

            expect(result.coords).toBe('0,0');
            expect(result.other).toBe('value');
            expect(result.latitude).toBe(0);
            expect(result.longitude).toBe(0);
        });
    });

    describe('validate()', () => {
        test('should validate valid parameters', () => {
            const params = {
                coords: '40.7128,-74.0060',
                zoom: '15',
                marker: 'true'
            };

            const result = urlParser.validate(params);

            expect(result.isValid).toBe(true);
            expect(result.errors).toHaveLength(0);
        });

        test('should invalidate parameters with invalid coords format', () => {
            const params = {
                coords: 'invalid-coords',
                zoom: '15'
            };

            const result = urlParser.validate(params);

            expect(result.isValid).toBe(false);
            expect(result.errors).toContain('Invalid coordinates format');
        });

        test('should invalidate parameters with out-of-range latitude', () => {
            const params = {
                coords: '91.0,-74.0060',
                zoom: '15'
            };

            const result = urlParser.validate(params);

            expect(result.isValid).toBe(false);
            expect(result.errors).toContain('Latitude out of range');
        });

        test('should invalidate parameters with out-of-range longitude', () => {
            const params = {
                coords: '40.7128,-181.0',
                zoom: '15'
            };

            const result = urlParser.validate(params);

            expect(result.isValid).toBe(false);
            expect(result.errors).toContain('Longitude out of range');
        });

        test('should invalidate parameters with invalid zoom level', () => {
            const params = {
                coords: '40.7128,-74.0060',
                zoom: '20'
            };

            const result = urlParser.validate(params);

            expect(result.isValid).toBe(false);
            expect(result.errors).toContain('Zoom level out of range');
        });

        test('should validate parameters without coords (optional)', () => {
            const params = {
                zoom: '10',
                marker: 'false'
            };

            const result = urlParser.validate(params);

            expect(result.isValid).toBe(true);
            expect(result.errors).toHaveLength(0);
        });

        test('should validate marker parameter values', () => {
            const validMarkerValues = ['true', 'false', '1', '0'];

            validMarkerValues.forEach(markerValue => {
                const params = {
                    coords: '40.7128,-74.0060',
                    marker: markerValue
                };

                const result = urlParser.validate(params);
                expect(result.isValid).toBe(true);
            });
        });

        test('should invalidate invalid marker parameter values', () => {
            const params = {
                coords: '40.7128,-74.0060',
                marker: 'invalid'
            };

            const result = urlParser.validate(params);

            expect(result.isValid).toBe(false);
            expect(result.errors).toContain('Invalid marker value');
        });

        test('should validate empty parameters object', () => {
            const params = {};

            const result = urlParser.validate(params);

            expect(result.isValid).toBe(true);
            expect(result.errors).toHaveLength(0);
        });
    });

    describe('build()', () => {
        test('should build URL parameters string with coordinates only', () => {
            const result = urlParser.build(40.7128, -74.0060);

            expect(result).toMatch(/coords=40\.7128%2C-74\.006\d*/);
        });

        test('should build URL parameters string with coordinates and zoom', () => {
            const result = urlParser.build(51.5074, -0.1278, { zoom: 12 });

            expect(result).toBe('coords=51.5074%2C-0.1278&zoom=12');
        });

        test('should build URL parameters string with all options', () => {
            const result = urlParser.build(-33.8688, 151.2093, {
                zoom: 15,
                marker: true
            });

            expect(result).toBe('coords=-33.8688%2C151.2093&zoom=15&marker=true');
        });

        test('should build URL parameters string with marker disabled', () => {
            const result = urlParser.build(0, 0, { marker: false });

            expect(result).toBe('coords=0%2C0&marker=false');
        });

        test('should handle precision for coordinates', () => {
            const result = urlParser.build(40.712812345, -74.006012345);

            // Should maintain reasonable precision
            expect(result).toMatch(/coords=40\.7128\d*%2C-74\.0060\d*/);
        });

        test('should throw error for invalid latitude', () => {
            expect(() => {
                urlParser.build(91, -74.0060);
            }).toThrow('Invalid latitude');
        });

        test('should throw error for invalid longitude', () => {
            expect(() => {
                urlParser.build(40.7128, -181);
            }).toThrow('Invalid longitude');
        });

        test('should handle edge case coordinates', () => {
            const result = urlParser.build(-90, -180);
            expect(result).toBe('coords=-90%2C-180');
        });
    });

    describe('updateURL()', () => {
        // Mock window.history for testing
        beforeEach(() => {
            Object.defineProperty(window, 'history', {
                value: {
                    pushState: jest.fn()
                },
                writable: true
            });

            Object.defineProperty(window, 'location', {
                value: {
                    pathname: '/test',
                    search: '',
                    origin: 'https://example.com'
                },
                writable: true
            });
        });

        test('should update URL using pushState', () => {
            urlParser.updateURL(40.7128, -74.0060);

            expect(window.history.pushState).toHaveBeenCalledWith(
                null,
                '',
                expect.stringMatching(/\/test\?coords=40\.7128%2C-74\.006\d*/)
            );
        });

        test('should update URL with zoom parameter', () => {
            urlParser.updateURL(51.5074, -0.1278, { zoom: 12 });

            expect(window.history.pushState).toHaveBeenCalledWith(
                null,
                '',
                '/test?coords=51.5074%2C-0.1278&zoom=12'
            );
        });

        test('should preserve existing unrelated parameters', () => {
            window.location.search = '?existing=value';

            urlParser.updateURL(0, 0);

            expect(window.history.pushState).toHaveBeenCalledWith(
                null,
                '',
                '/test?existing=value&coords=0%2C0'
            );
        });

        test('should handle missing history API gracefully', () => {
            delete window.history;

            expect(() => {
                urlParser.updateURL(40.7128, -74.0060);
            }).not.toThrow();
        });
    });

    describe('isURLSearchParamsSupported()', () => {
        test('should return true when URLSearchParams is available', () => {
            // URLSearchParams should be available in jsdom test environment
            const result = urlParser.isURLSearchParamsSupported();
            expect(result).toBe(true);
        });

        test('should return false when URLSearchParams is not available', () => {
            const originalURLSearchParams = global.URLSearchParams;
            delete global.URLSearchParams;

            const result = urlParser.isURLSearchParamsSupported();
            expect(result).toBe(false);

            // Restore for other tests
            global.URLSearchParams = originalURLSearchParams;
        });
    });

    describe('Edge Cases and Error Handling', () => {
        test('should handle null URL in parse', () => {
            const result = urlParser.parse(null);
            expect(result).toEqual({});
        });

        test('should handle undefined URL in parse', () => {
            const result = urlParser.parse(undefined);
            expect(result).toEqual({});
        });

        test('should handle empty string URL in parse', () => {
            const result = urlParser.parse('');
            expect(result).toEqual({});
        });

        test('should handle URL with no query parameters', () => {
            const result = urlParser.parse('https://example.com');
            expect(result).toEqual({});
        });

        test('should handle URL with only question mark', () => {
            const result = urlParser.parse('https://example.com?');
            expect(result).toEqual({});
        });
    });
});