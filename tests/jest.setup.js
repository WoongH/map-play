/**
 * Jest setup file for DOM testing
 * Configures JSDOM environment for testing browser-based JavaScript modules
 */

// Make jest globally available
global.jest = require('@jest/globals').jest;

// Make modules available globally for tests
const { CoordinateValidator } = require('../src/coordinate-validator.js');
const { MapManager } = require('../src/map-manager.js');
const { App } = require('../src/app.js');

global.CoordinateValidator = CoordinateValidator;
global.MapManager = MapManager;
global.App = App;

// Mock Leaflet.js since we're testing in Node environment
global.L = {
  map: jest.fn(() => ({
    setView: jest.fn(),
    addLayer: jest.fn(),
    removeLayer: jest.fn(),
    on: jest.fn(),
    off: jest.fn(),
    invalidateSize: jest.fn(),
    whenReady: jest.fn((callback) => callback && callback()),
    getBounds: jest.fn(() => ({
      getNorth: jest.fn(() => 45),
      getSouth: jest.fn(() => 35),
      getEast: jest.fn(() => -70),
      getWest: jest.fn(() => -80)
    })),
    getCenter: jest.fn(() => ({ lat: 40, lng: -74 })),
    getZoom: jest.fn(() => 10),
    zoomIn: jest.fn(),
    zoomOut: jest.fn(),
    remove: jest.fn(),
    keyboard: {
      enable: jest.fn(),
      disable: jest.fn()
    }
  })),
  tileLayer: jest.fn(() => ({
    addTo: jest.fn()
  })),
  marker: jest.fn(() => ({
    addTo: jest.fn(),
    bindPopup: jest.fn(),
    remove: jest.fn()
  })),
  popup: jest.fn(() => ({
    setLatLng: jest.fn(),
    setContent: jest.fn(),
    openOn: jest.fn()
  }))
};

// Mock window.fetch for any HTTP requests
global.fetch = jest.fn();

// Setup DOM elements that tests might need
beforeEach(() => {
  document.body.innerHTML = '';
  
  // Add common elements that are expected in tests
  const loadingIndicator = document.createElement('div');
  loadingIndicator.id = 'loading-indicator';
  loadingIndicator.className = 'loading-indicator';
  document.body.appendChild(loadingIndicator);
  
  // Reset all mocks
  jest.clearAllMocks();
});

// Clean up after each test
afterEach(() => {
  document.body.innerHTML = '';
});