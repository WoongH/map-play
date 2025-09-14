# Data Model: URL Parameter Support

**Feature**: URL Parameter Support for GPS Coordinates  
**Date**: 2025-09-12  
**Branch**: `002-updated-spec-it`

## Entity Definitions

### 1. URLParameters
Represents parsed URL query parameters for map initialization.

**Fields**:
| Field | Type | Required | Validation | Description |
|-------|------|----------|------------|-------------|
| coords | string | No | Regex: `-?\d+\.?\d*,-?\d+\.?\d*` | Comma-separated latitude,longitude |
| zoom | number | No | Range: 2-18 | Map zoom level |
| marker | boolean | No | true/false | Show marker at coordinates |

**Parsed Structure**:
```javascript
{
  latitude: number,   // -90 to 90
  longitude: number,  // -180 to 180
  zoom: number,       // 2 to 18
  showMarker: boolean // default: true
}
```

### 2. CoordinateData
Enhanced coordinate entity with URL source tracking.

**Fields**:
| Field | Type | Required | Validation | Description |
|-------|------|----------|------------|-------------|
| latitude | number | Yes | -90 ≤ n ≤ 90 | Decimal degrees latitude |
| longitude | number | Yes | -180 ≤ n ≤ 180 | Decimal degrees longitude |
| source | string | Yes | 'url' \| 'input' \| 'click' | Origin of coordinates |
| timestamp | Date | Yes | Valid date | When coordinates were set |
| valid | boolean | Yes | true/false | Validation status |

### 3. MapState
Current state of the map including URL-driven changes.

**Fields**:
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| center | {lat, lng} | Yes | Current map center point |
| zoom | number | Yes | Current zoom level |
| marker | {lat, lng} \| null | No | Marker position if displayed |
| urlSynced | boolean | Yes | Whether state matches URL |
| initialized | boolean | Yes | Map initialization status |

## State Transitions

### URL → Map Initialization Flow
```
1. Page Load
   ↓
2. Parse URL Parameters
   ↓
3. Validate Coordinates
   ↓
4. Initialize Map State
   ↓
5. Update Input Field
   ↓
6. Display Map with Marker
```

### User Input → URL Update Flow
```
1. User Enters Coordinates
   ↓
2. Validate Input
   ↓
3. Update Map Display
   ↓
4. Update URL (history.pushState)
   ↓
5. Mark State as Synced
```

## Validation Rules

### Coordinate Validation
1. **Format**: Must match pattern `number,number`
2. **Latitude Range**: -90 ≤ latitude ≤ 90
3. **Longitude Range**: -180 ≤ longitude ≤ 180
4. **Precision**: Maximum 6 decimal places
5. **Required Pairing**: Both lat and lng must be present

### Zoom Validation
1. **Range**: 2 ≤ zoom ≤ 18
2. **Type**: Must be integer
3. **Default**: 15 (when coordinates provided)
4. **Fallback**: 2 (world view when no coordinates)

### URL Parameter Validation
1. **Encoding**: Must be URL-encoded
2. **Length**: Maximum 2000 characters (browser limit)
3. **Special Characters**: Properly escaped
4. **Injection Prevention**: No script or HTML tags

## Error States

### Invalid URL Parameters
```javascript
{
  error: 'INVALID_COORDINATES',
  message: 'Invalid GPS coordinates in URL',
  details: 'Expected format: ?coords=latitude,longitude',
  fallback: 'DEFAULT_VIEW'
}
```

### Validation Failure
```javascript
{
  error: 'VALIDATION_FAILED',
  field: 'latitude' | 'longitude' | 'zoom',
  value: any,
  constraint: string,
  message: string
}
```

## Data Flow Interfaces

### URL Parser Interface
```javascript
interface URLParser {
  parse(url: string): URLParameters
  validate(params: URLParameters): ValidationResult
  build(coords: CoordinateData, zoom?: number): string
}
```

### Coordinate Validator Interface (Enhanced)
```javascript
interface CoordinateValidator {
  validateCoordinates(input: string): ValidationResult
  validateFromURL(params: URLParameters): ValidationResult
  formatCoordinates(lat: number, lng: number): string
}
```

### Map Manager Interface (Enhanced)
```javascript
interface MapManager {
  initializeFromURL(params: URLParameters): void
  updateURL(state: MapState): void
  syncWithURL(): boolean
}
```

## Storage Considerations
- No persistent storage required
- All state is ephemeral (session-based)
- URL serves as state persistence mechanism
- Browser history maintains navigation state

## Performance Constraints
- URL parsing: < 10ms
- Validation: < 5ms
- Map update: < 100ms
- Total initialization: < 500ms

## Security Model
- All URL inputs treated as untrusted
- Validation before any DOM manipulation
- No execution of URL content
- CSP headers prevent inline script execution
- XSS protection via input sanitization

## Backward Compatibility
- Support both new URL parameters and direct navigation
- Graceful degradation when parameters absent
- Maintain existing coordinate input functionality
- No breaking changes to current API