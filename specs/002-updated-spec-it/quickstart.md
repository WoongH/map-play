# Quickstart Guide: URL Parameter Support

**Feature**: URL Parameter Support for GPS Coordinates  
**Date**: 2025-09-12  
**Branch**: `002-updated-spec-it`

## Overview
This guide demonstrates how to use URL parameters to directly link to specific GPS coordinates on the interactive map application.

## Prerequisites
- Web browser (Chrome 49+, Firefox 44+, Safari 10.1+, Edge 17+)
- GitHub account (for deployment)
- Repository with GitHub Pages enabled

## Basic Usage

### 1. Direct Link to Coordinates
Open the application with GPS coordinates in the URL:
```
https://username.github.io/map-play/?coords=40.7128,-74.0060
```

This will:
- Load the map centered on New York City
- Place a red marker at the location
- Populate the coordinate input field
- Set zoom level to 15 (city level)

### 2. Custom Zoom Level
Specify a custom zoom level (2-18):
```
https://username.github.io/map-play/?coords=51.5074,-0.1278&zoom=10
```

Zoom levels:
- 2-5: World/continent view
- 6-10: Country/region view
- 11-15: City/district view
- 16-18: Street/building view

### 3. Hide Marker
Load coordinates without displaying a marker:
```
https://username.github.io/map-play/?coords=35.6762,139.6503&marker=false
```

## Common Examples

### Major Cities
- **New York**: `?coords=40.7128,-74.0060`
- **London**: `?coords=51.5074,-0.1278`
- **Tokyo**: `?coords=35.6762,139.6503`
- **Sydney**: `?coords=-33.8688,151.2093`
- **Paris**: `?coords=48.8566,2.3522`

### Landmarks
- **Statue of Liberty**: `?coords=40.6892,-74.0445&zoom=17`
- **Big Ben**: `?coords=51.5007,-0.1246&zoom=18`
- **Mount Fuji**: `?coords=35.3606,138.7274&zoom=12`
- **Opera House Sydney**: `?coords=-33.8568,151.2153&zoom=16`

## Deployment Steps

### 1. Enable GitHub Pages
1. Go to repository Settings
2. Navigate to Pages section
3. Source: Deploy from a branch
4. Branch: main (or gh-pages)
5. Folder: / (root)
6. Save

### 2. Set Up GitHub Actions
Create `.github/workflows/deploy.yml`:
```yaml
name: Deploy to GitHub Pages
on:
  push:
    branches: [ main ]
permissions:
  contents: read
  pages: write
  id-token: write
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/configure-pages@v3
      - uses: actions/upload-pages-artifact@v2
        with:
          path: '.'
      - uses: actions/deploy-pages@v2
```

### 3. Push Changes
```bash
git add .
git commit -m "Add URL parameter support"
git push origin main
```

### 4. Access Your Site
After deployment (usually 2-5 minutes):
```
https://[username].github.io/[repository-name]/
```

## Testing Checklist

### Functionality Tests
- [ ] Open URL with valid coordinates
- [ ] Verify map centers on location
- [ ] Check marker appears at correct position
- [ ] Confirm input field populated
- [ ] Test zoom parameter
- [ ] Test marker=false parameter
- [ ] Try invalid coordinates (should show error)
- [ ] Test without parameters (should show default view)

### Browser Tests
- [ ] Chrome/Chromium
- [ ] Firefox
- [ ] Safari
- [ ] Edge
- [ ] Mobile browsers

### Sharing Tests
- [ ] Copy URL from address bar
- [ ] Send link via email
- [ ] Share on social media
- [ ] Create QR code (external tool)
- [ ] Save as bookmark

## Troubleshooting

### Map doesn't load at coordinates
1. Check URL format: `?coords=latitude,longitude`
2. Verify latitude is between -90 and 90
3. Verify longitude is between -180 and 180
4. Check browser console for errors

### GitHub Pages not updating
1. Check Actions tab for deployment status
2. Clear browser cache (Ctrl+F5)
3. Wait 5-10 minutes for CDN propagation
4. Verify Pages is enabled in Settings

### URL parameters ignored
1. Ensure URLSearchParams is supported (check browser version)
2. Verify no typos in parameter names
3. Check for URL encoding issues
4. Review browser console for parsing errors

## Advanced Usage

### Programmatic URL Generation
```javascript
function generateMapURL(lat, lng, zoom = 15) {
  const base = 'https://username.github.io/map-play/';
  const params = new URLSearchParams({
    coords: `${lat},${lng}`,
    zoom: zoom.toString()
  });
  return `${base}?${params.toString()}`;
}

// Example
const url = generateMapURL(40.7128, -74.0060, 12);
console.log(url);
// Output: https://username.github.io/map-play/?coords=40.7128%2C-74.0060&zoom=12
```

### Embedding in Other Sites
```html
<iframe 
  src="https://username.github.io/map-play/?coords=40.7128,-74.0060"
  width="600"
  height="400"
  frameborder="0">
</iframe>
```

### Creating Share Buttons
```html
<a href="https://username.github.io/map-play/?coords=40.7128,-74.0060" 
   target="_blank">
  View Location on Map
</a>
```

## Security Notes
- All URL parameters are validated before use
- Coordinates are range-checked
- No script execution from URL content
- XSS protection via input sanitization

## Next Steps
1. Deploy application to GitHub Pages
2. Test URL parameter functionality
3. Share links with coordinates
4. Consider adding features:
   - Multiple markers support
   - Route display
   - Custom marker icons
   - Location search

## Support
For issues or questions:
1. Check browser console for errors
2. Verify URL format matches examples
3. Test with known-good coordinates
4. Review deployment logs in GitHub Actions