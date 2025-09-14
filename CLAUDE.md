# Interactive Map Application Development Guidelines

Auto-generated from feature plans. Last updated: 2025-09-12

## Active Technologies
- **HTML5** + **JavaScript ES6+** (001-build-an-application)
- **Leaflet.js 1.9+** for map rendering
- **OpenStreetMap** for map tiles
- **Jest** for unit testing
- **Cypress** for E2E testing
- **GitHub Pages** for deployment (002-updated-spec-it)
- **URLSearchParams API** for URL parameter parsing (002-updated-spec-it)

## Project Structure
```
src/
├── coordinate-validator.js  # GPS input validation module
├── map-manager.js           # Map operations module
├── url-parser.js            # URL parameter parsing module (NEW)
└── app.js                   # Main application controller

tests/
├── unit/                    # Jest unit tests
├── integration/             # Integration tests
└── e2e/                     # Cypress E2E tests

index.html                   # Single-page application
.github/
└── workflows/
    └── deploy.yml           # GitHub Actions deployment
```

## Commands
```bash
# Development
open index.html              # Open in browser (macOS)
python3 -m http.server 8000  # Serve locally

# Testing
npm test                     # Run unit tests
npm run test:integration     # Run integration tests
npm run test:e2e            # Run E2E tests
npm run test:all            # Run all tests

# Deployment
git push origin main         # Auto-deploy via GitHub Actions
# Manual: Settings → Pages → Deploy from branch
```

## Code Style
- **JavaScript**: ES6+ features, modular design
- **HTML**: Semantic HTML5, accessibility attributes
- **CSS**: Mobile-responsive, CSS Grid for layout
- **Comments**: JSDoc format for functions
- **Error Handling**: Explicit validation with user-friendly messages

## Architecture Principles
- **Modular Design**: Separate validation, map management, and UI control
- **TDD Approach**: Write tests first, then implementation
- **No Backend**: Client-side only in v1
- **Progressive Enhancement**: Core functionality works without JS frameworks
- **Browser Compatibility**: Support modern browsers (2020+)

## Key Implementation Details

### Coordinate Validation
- Accept decimal degrees format: "latitude, longitude"
- Validate ranges: latitude ±90, longitude ±180
- Provide specific error messages for each validation failure
- Debounce input validation by 300ms

### Map Management
- Initialize with world view (0, 0, zoom 2)
- Update to zoom 15 when showing specific location
- Single marker at a time in v1
- Use red pin markers for visibility

### Error Handling
- Display inline error messages below input
- Clear errors on new valid input
- Handle network failures gracefully
- Provide retry mechanisms for map loading

## Testing Strategy
1. **Contract Tests**: Verify module interfaces
2. **Integration Tests**: Test module interactions
3. **E2E Tests**: Full user journey validation
4. **Performance Tests**: Map load time < 2s

## Recent Changes
- 002-updated-spec-it: Added URL parameter support and GitHub Pages deployment
- 001-build-an-application: Initial implementation with Leaflet.js and OpenStreetMap

## Feature-Specific Notes

### URL Parameter Support (002)
- Parse GPS coordinates from URL: `?coords=lat,lng&zoom=15`
- GitHub Pages deployment with GitHub Actions
- URLSearchParams API for parsing
- Backward compatible with direct navigation
- Shareable/bookmarkable links

### GPS Coordinate Input Feature (001)
- Single HTML file application
- No build process required
- CDN for Leaflet.js to minimize setup
- OpenStreetMap tiles (free, no API key)
- Input format: decimal degrees only in v1
- Future: Add DMS format support, location history, offline mode

<!-- MANUAL ADDITIONS START -->
<!-- Add project-specific notes here that should persist across updates -->
<!-- MANUAL ADDITIONS END -->

## Quick Reference

### Valid Coordinate Examples
- New York: `40.7128, -74.0060`
- London: `51.5074, -0.1278`
- Tokyo: `35.6762, 139.6503`
- Sydney: `-33.8688, 151.2093`

### Common Issues
- **Map not loading**: Check internet connection, verify CDN accessible
- **Invalid coordinates**: Ensure decimal format, check ranges
- **Performance**: Limit zoom levels 2-18, debounce input events

## Dependencies
```html
<!-- Leaflet CSS -->
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />

<!-- Leaflet JS -->
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
```

## Deployment Checklist
- [ ] Test in multiple browsers
- [ ] Verify mobile responsiveness
- [ ] Check error handling
- [ ] Validate coordinate edge cases
- [ ] Test with slow network
- [ ] Add CSP headers if serving from server
- [ ] Include attribution for OpenStreetMap