# Quick Start Guide: Interactive Map Application

**Version**: 1.0.0  
**Last Updated**: 2025-09-11

## Prerequisites

- Modern web browser (Chrome 90+, Firefox 88+, Safari 14+, or Edge 90+)
- Internet connection (for map tiles)
- Text editor (for development)

## Installation

### Option 1: Use Directly (No Installation)
1. Open `index.html` in your web browser
2. The application loads immediately

### Option 2: Local Development
```bash
# Clone or download the project
git clone <repository-url>
cd map-application

# Open in browser
open index.html  # macOS
# OR
start index.html  # Windows
# OR
xdg-open index.html  # Linux
```

### Option 3: Serve Locally
```bash
# Using Python (if installed)
python3 -m http.server 8000
# Then open http://localhost:8000

# Using Node.js (if installed)
npx serve .
# Then open http://localhost:3000
```

## Basic Usage

### 1. Viewing the Default Map
- Open the application
- You'll see a world map centered at coordinates (0, 0)
- Use mouse/trackpad to pan and zoom

### 2. Entering GPS Coordinates
- Locate the input field at the top of the page
- Enter coordinates in decimal format: `latitude, longitude`
- Example: `40.7128, -74.0060` (New York City)
- Press Enter or click "Show Location"

### 3. Understanding Coordinate Format
Valid formats:
- `40.7128, -74.0060` (standard)
- `40.7128,-74.0060` (no space)
- `-33.8688, 151.2093` (negative values)

Invalid formats:
- `40.7128` (missing longitude)
- `New York` (not coordinates)
- `91, 180` (out of range)

## Feature Walkthrough

### Test Scenario 1: Valid Coordinates
1. Enter: `51.5074, -0.1278` (London)
2. Expected: Map centers on London with a red marker
3. Zoom controls appear on the left
4. You can pan and zoom freely

### Test Scenario 2: Invalid Input
1. Enter: `invalid text`
2. Expected: Error message "Invalid coordinate format"
3. Map remains at previous location
4. Error clears when you start typing again

### Test Scenario 3: Out of Range
1. Enter: `91, 0` (latitude > 90)
2. Expected: Error "Latitude must be between -90 and 90"
3. Previous valid location remains

### Test Scenario 4: Edge Cases
1. North Pole: `90, 0`
2. South Pole: `-90, 0`
3. International Date Line: `0, 180`
4. Null Island: `0, 0`

## Keyboard Shortcuts

- `Enter` - Submit coordinates (when input focused)
- `+` - Zoom in (when map focused)
- `-` - Zoom out (when map focused)
- Arrow keys - Pan map (when map focused)

## Common Locations for Testing

| Location | Coordinates | Description |
|----------|-------------|-------------|
| New York | `40.7128, -74.0060` | Times Square area |
| London | `51.5074, -0.1278` | Near Big Ben |
| Tokyo | `35.6762, 139.6503` | Tokyo Tower area |
| Sydney | `-33.8688, 151.2093` | Opera House area |
| Paris | `48.8566, 2.3522` | Eiffel Tower area |
| Cairo | `30.0444, 31.2357` | Pyramids area |
| Rio | `-22.9068, -43.1729` | Christ Redeemer area |
| Moscow | `55.7558, 37.6173` | Red Square area |

## Troubleshooting

### Map Not Loading
1. Check internet connection
2. Refresh the page (F5 or Cmd+R)
3. Check browser console for errors (F12)
4. Try a different browser

### Coordinates Not Working
1. Verify format: `latitude, longitude`
2. Check ranges: latitude ±90, longitude ±180
3. Ensure no extra characters or spaces
4. Use decimal degrees (not minutes/seconds)

### Performance Issues
1. Clear browser cache
2. Close unnecessary tabs
3. Disable browser extensions
4. Use a modern browser

## Development Quick Start

### Project Structure
```
map-application/
├── index.html          # Main application file
├── src/
│   ├── coordinate-validator.js  # Input validation
│   └── map-manager.js          # Map operations
├── tests/
│   ├── unit/           # Unit tests
│   ├── integration/    # Integration tests
│   └── e2e/           # End-to-end tests
└── docs/
    └── quickstart.md   # This file
```

### Running Tests
```bash
# Unit tests
npm test

# Integration tests
npm run test:integration

# E2E tests
npm run test:e2e

# All tests
npm run test:all
```

### Making Changes
1. Edit source files in `src/`
2. Refresh browser to see changes
3. Run tests to verify functionality
4. Check browser console for errors

## API Reference (For Developers)

### CoordinateValidator
```javascript
// Parse user input
const coords = CoordinateValidator.parse("40.7128, -74.0060");
// Returns: {latitude: 40.7128, longitude: -74.0060} or null

// Validate coordinates
const result = CoordinateValidator.validate(coords);
// Returns: {isValid: true} or {isValid: false, error: "..."}
```

### MapManager
```javascript
// Initialize map
const map = MapManager.init('map-container');

// Update location
MapManager.setView(map, {latitude: 40.7128, longitude: -74.0060}, 15);

// Add marker
const marker = MapManager.addMarker(map, coords);

// Clear markers
MapManager.clearAllMarkers(map);
```

## Deployment

### GitHub Pages
1. Push to GitHub repository
2. Enable Pages in Settings
3. Select branch and folder
4. Access at: `https://[username].github.io/[repo-name]`

### Netlify
1. Drag project folder to Netlify
2. Automatic deployment
3. Custom domain optional

### Local Network
```bash
# Share on local network
python3 -m http.server --bind 0.0.0.0 8000
# Access from other devices: http://[your-ip]:8000
```

## Support

- Report issues: [GitHub Issues](link)
- Documentation: [Project Wiki](link)
- Email: support@example.com

## License

MIT License - See LICENSE file for details