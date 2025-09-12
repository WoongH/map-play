# Interactive Map Application

A client-side web application for visualizing GPS coordinates on an interactive map using Leaflet.js and OpenStreetMap.

## Features

- **GPS Coordinate Input**: Enter coordinates in decimal degrees format (latitude, longitude)
- **Interactive Map**: Powered by Leaflet.js with OpenStreetMap tiles
- **Real-time Validation**: Input validation with specific error messages
- **Responsive Design**: Works on desktop, tablet, and mobile devices
- **Accessibility**: ARIA attributes and keyboard navigation support
- **Debounced Input**: 300ms debounce for optimal performance
- **Click-to-Coordinate**: Click on map to get coordinates
- **Loading Indicators**: Visual feedback during map updates

## Quick Start

### Option 1: Direct Browser Access
1. Open `index.html` directly in your browser
2. Start entering GPS coordinates in the input field

### Option 2: Local Server (Recommended)
```bash
# Using Python 3
python3 -m http.server 8000

# Using Node.js
npx http-server

# Using PHP
php -S localhost:8000
```

Then navigate to `http://localhost:8000`

## Usage

### Valid Coordinate Formats
- New York: `40.7128, -74.0060`
- London: `51.5074, -0.1278`
- Tokyo: `35.6762, 139.6503`
- Sydney: `-33.8688, 151.2093`

### Coordinate Ranges
- **Latitude**: -90 to 90 degrees
- **Longitude**: -180 to 180 degrees

### Keyboard Shortcuts
- **Enter**: Immediate validation and map update
- **+/=**: Zoom in on map
- **-/_**: Zoom out on map  
- **R**: Refresh/resize map

## Development

### Prerequisites
- Node.js (v16+) for testing
- Modern web browser (2020+)

### Setup
```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

### Testing

#### Unit Tests
```bash
npm run test:unit
```

#### Integration Tests
```bash
npm run test:integration
```

#### End-to-End Tests
```bash
npm run test:e2e
```

#### All Tests
```bash
npm run test:all
```

#### Test Coverage
```bash
npm run test:coverage
```

## Project Structure

```
├── src/
│   ├── coordinate-validator.js  # GPS input validation
│   ├── map-manager.js          # Leaflet map operations
│   └── app.js                  # Main application controller
├── tests/
│   ├── unit/                   # Unit tests (Jest)
│   ├── integration/            # Integration tests (Jest)
│   └── e2e/                    # E2E tests (Cypress)
├── index.html                  # Single-page application
├── package.json                # Dependencies and scripts
└── README.md                   # This file
```

## Architecture

### Modules
- **CoordinateValidator**: Validates GPS coordinates and provides error messages
- **MapManager**: Manages Leaflet map instance, markers, and interactions
- **App**: Main controller coordinating validation, UI, and map updates

### Design Patterns
- **Module Pattern**: Self-contained modules with defined interfaces
- **Observer Pattern**: Event-driven interactions between components
- **Debouncing**: Input validation performance optimization

## Browser Compatibility

- Chrome 80+
- Firefox 75+
- Safari 13+
- Edge 80+

## Technologies

- **HTML5**: Semantic markup and accessibility
- **CSS3**: Responsive design with CSS Grid
- **JavaScript ES6+**: Modern JavaScript features
- **Leaflet.js 1.9.4**: Interactive map library
- **OpenStreetMap**: Free map tiles
- **Jest**: Unit and integration testing
- **Cypress**: End-to-end testing

## Performance

- Map loads in < 2 seconds
- 300ms input debouncing
- Responsive on mobile devices
- Efficient marker management
- Minimal external dependencies

## Accessibility Features

- ARIA attributes for screen readers
- Keyboard navigation support
- High contrast error messages
- Semantic HTML structure
- Focus management
- Descriptive labels and help text

## Error Handling

The application provides specific error messages for:
- Empty input
- Invalid coordinate format
- Latitude out of range (-90 to 90)
- Longitude out of range (-180 to 180)
- Non-numeric values
- Network connectivity issues

## Contributing

1. Fork the repository
2. Create a feature branch
3. Write tests for new functionality
4. Ensure all tests pass
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Attribution

Map data © [OpenStreetMap](https://www.openstreetmap.org/) contributors

## Changelog

### v1.0.0
- Initial release
- GPS coordinate input and validation
- Interactive map with Leaflet.js
- Responsive design
- Comprehensive test suite
- Accessibility features
- Performance optimizations