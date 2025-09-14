# Research Document: GitHub Pages Deployment with URL Parameters

**Feature**: URL Parameter Support for GPS Coordinates  
**Date**: 2025-09-12  
**Branch**: `002-updated-spec-it`

## Executive Summary
Research findings for deploying the interactive map application to GitHub Pages with URL parameter support for GPS coordinate deep-linking.

## 1. GitHub Pages Deployment Configuration

### Decision: GitHub Pages with GitHub Actions
**Rationale**: 
- Zero cost for public repositories
- Automatic deployment on push
- Built-in HTTPS/SSL
- Custom domain support
- No build limits for static sites

**Alternatives Considered**:
- Manual deployment via Settings → Pages: Rejected (requires manual steps)
- Direct branch deployment: Rejected (exposes source files)
- Jekyll integration: Rejected (unnecessary for pure static site)

### Implementation Details:
- Repository must be public or have GitHub Pro/Team for private repos
- Deploy from `gh-pages` branch or `/docs` folder
- Use GitHub Actions for automated deployment
- Enable Pages in repository settings

## 2. URL Parameter Parsing Best Practices

### Decision: URLSearchParams API
**Rationale**:
- Native browser API (no dependencies)
- Clean, readable syntax
- Automatic URL encoding/decoding
- Built-in iteration methods
- 96%+ browser support

**Alternatives Considered**:
- Manual string parsing: Rejected (error-prone, reinventing wheel)
- Query-string library: Rejected (unnecessary dependency)
- Regular expressions: Rejected (complex for edge cases)

### URL Format Decision:
```
Primary: ?coords=lat,lng
Optional: &zoom=15
Example: https://username.github.io/map-play/?coords=40.7128,-74.0060&zoom=15
```

## 3. Browser Compatibility

### URLSearchParams Support:
- Chrome 49+ (2016)
- Firefox 44+ (2016)
- Safari 10.1+ (2017)
- Edge 17+ (2018)
- Mobile browsers: Full support

### Fallback Strategy:
- Feature detection for URLSearchParams
- Graceful degradation to manual input
- Console warning for unsupported browsers

## 4. GitHub Actions Workflow

### Decision: Static HTML Deploy Action
**Rationale**:
- Official GitHub action available
- No build step needed (pure static)
- Automatic on push to main branch
- Preserves git history

**Workflow Configuration**:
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

## 5. Security Considerations

### URL Parameter Validation:
- Sanitize all URL inputs
- Validate coordinate ranges strictly
- Prevent XSS via URL manipulation
- Use Content Security Policy headers

### Implementation:
- Never use `eval()` or `innerHTML` with URL data
- Validate before DOM manipulation
- Escape special characters

## 6. Performance Optimization

### URL Processing:
- Parse parameters once on load
- Cache parsed values
- Debounce URL updates during interaction
- Use `history.pushState()` for URL updates without reload

### Map Loading:
- Initialize map after URL parsing
- Preload tile layers for common zoom levels
- Lazy load markers if multiple points supported later

## 7. User Experience Enhancements

### URL Sharing Features:
- Copy URL button
- QR code generation (future)
- Social media share buttons (future)
- Short URL service integration (future)

### Error Handling:
- Clear error messages for invalid URLs
- Fallback to default view
- Suggest correct format
- Log errors for debugging

## 8. Testing Strategy

### URL Parameter Tests:
1. Valid coordinate formats
2. Invalid coordinate values
3. Missing parameters
4. Malformed URLs
5. Multiple parameter combinations
6. Browser history navigation
7. Bookmark functionality

### Deployment Tests:
1. GitHub Actions workflow execution
2. Page accessibility after deployment
3. Custom domain configuration (if applicable)
4. HTTPS certificate validation

## 9. Documentation Requirements

### User Documentation:
- URL format examples
- Sharing instructions
- Troubleshooting guide
- Browser compatibility notes

### Developer Documentation:
- URL parameter API
- Extension points
- Testing procedures
- Deployment process

## 10. Future Enhancements

### Potential Features:
- Multiple markers: `?points=lat1,lng1;lat2,lng2`
- Route display: `?route=lat1,lng1>lat2,lng2`
- Layer selection: `?layer=satellite`
- Search integration: `?search=Times+Square`
- Measurement tools: `?measure=true`

## Conclusions

All technical decisions have been validated and are ready for implementation. The chosen approaches prioritize:
1. **Simplicity**: Native APIs, no unnecessary dependencies
2. **Compatibility**: Wide browser support with graceful degradation
3. **Security**: Input validation and sanitization
4. **Performance**: Efficient URL parsing and caching
5. **User Experience**: Clear errors, intuitive sharing

## References
- [GitHub Pages Documentation](https://docs.github.com/pages)
- [URLSearchParams MDN](https://developer.mozilla.org/en-US/docs/Web/API/URLSearchParams)
- [GitHub Actions for Pages](https://github.com/actions/deploy-pages)
- [Leaflet URL Hash Plugin](https://github.com/mlevans/leaflet-hash) (inspiration)