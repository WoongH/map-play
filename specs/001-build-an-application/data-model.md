# Data Model: Interactive Map Application

**Date**: 2025-09-11  
**Version**: 1.0.0

## Core Entities

### GPSCoordinate
Represents a geographic location with latitude and longitude values.

**Fields**:
- `latitude` (number): Decimal degrees, range -90 to +90
- `longitude` (number): Decimal degrees, range -180 to +180

**Validation Rules**:
- Latitude must be between -90 and 90 (inclusive)
- Longitude must be between -180 and 180 (inclusive)
- Both values must be valid numbers (not NaN, Infinity)
- Precision: Up to 6 decimal places (approximately 11cm accuracy)

**String Representation**:
- Input format: `"latitude, longitude"` (e.g., "40.7128, -74.0060")
- Display format: `"lat, lng"` with up to 6 decimal places
- Accepts variations: comma-separated, space-tolerant

### MapView
Represents the current state of the map display.

**Fields**:
- `center` (GPSCoordinate): Current center point of the map
- `zoomLevel` (number): Current zoom level (2-18)
- `marker` (Marker | null): Currently displayed location marker

**States**:
- `initial`: Default world view, no marker
- `located`: Centered on coordinates with marker
- `error`: Failed to load or display map

### Marker
Represents a pin/marker on the map.

**Fields**:
- `position` (GPSCoordinate): Location of the marker
- `id` (string): Unique identifier for the marker
- `popup` (string | null): Optional popup text

**Properties**:
- Color: Red (default)
- Icon: Standard pin shape
- Draggable: false (in v1)

### UserInput
Represents the text input from the user.

**Fields**:
- `rawText` (string): Unprocessed input string
- `isValid` (boolean): Whether input passes validation
- `errorMessage` (string | null): Validation error if invalid

**Validation Flow**:
1. Trim whitespace
2. Check for coordinate pattern
3. Parse latitude and longitude
4. Validate ranges
5. Return GPSCoordinate or error

## Data Flow

### Input Processing Pipeline
```
User Input (string)
    ↓
Parse & Validate
    ↓
GPSCoordinate | ValidationError
    ↓
Update MapView
    ↓
Place/Update Marker
```

### State Transitions

#### MapView States
```
initial --[valid input]--> located
located --[new input]--> located
located --[invalid input]--> located (keep previous)
any --[map error]--> error
error --[retry]--> initial
```

## Error Types

### ValidationError
- `EMPTY_INPUT`: No coordinates provided
- `INVALID_FORMAT`: Text doesn't match coordinate pattern
- `LATITUDE_OUT_OF_RANGE`: Latitude not in [-90, 90]
- `LONGITUDE_OUT_OF_RANGE`: Longitude not in [-180, 180]
- `NOT_A_NUMBER`: Parsed value is not a valid number

### MapError
- `LOAD_FAILED`: Map library failed to load
- `TILES_UNAVAILABLE`: Map tiles cannot be fetched
- `INITIALIZATION_ERROR`: Map container not found

## API Contracts (Module Interfaces)

### coordinate-validator Module
```javascript
interface CoordinateValidator {
  parse(input: string): GPSCoordinate | null
  validate(coord: GPSCoordinate): ValidationResult
  formatError(errorType: string): string
}

interface ValidationResult {
  isValid: boolean
  error?: string
}
```

### map-manager Module
```javascript
interface MapManager {
  init(containerId: string): MapInstance
  setView(map: MapInstance, coord: GPSCoordinate, zoom: number): void
  addMarker(map: MapInstance, coord: GPSCoordinate): Marker
  removeMarker(map: MapInstance, marker: Marker): void
  clearAllMarkers(map: MapInstance): void
}

interface MapInstance {
  id: string
  leafletMap: L.Map
  markers: Marker[]
}
```

## Storage Schema

**Note**: Version 1.0 has no persistence. This section documents future storage structure.

### Future: LocalStorage Schema
```json
{
  "mapApp": {
    "version": "1.0.0",
    "lastCoordinate": {
      "latitude": 40.7128,
      "longitude": -74.0060
    },
    "history": [
      {
        "coordinate": {"latitude": 40.7128, "longitude": -74.0060},
        "timestamp": "2025-09-11T12:00:00Z",
        "label": "New York"
      }
    ],
    "preferences": {
      "defaultZoom": 15,
      "mapStyle": "streets"
    }
  }
}
```

## Type Definitions (TypeScript)

```typescript
// For future TypeScript migration
type Latitude = number;  // -90 to 90
type Longitude = number; // -180 to 180

interface GPSCoordinate {
  latitude: Latitude;
  longitude: Longitude;
}

interface MapView {
  center: GPSCoordinate;
  zoomLevel: number;
  marker: Marker | null;
}

interface Marker {
  position: GPSCoordinate;
  id: string;
  popup?: string;
}

interface UserInput {
  rawText: string;
  isValid: boolean;
  errorMessage: string | null;
}

type ValidationErrorType = 
  | 'EMPTY_INPUT'
  | 'INVALID_FORMAT'
  | 'LATITUDE_OUT_OF_RANGE'
  | 'LONGITUDE_OUT_OF_RANGE'
  | 'NOT_A_NUMBER';

type MapErrorType =
  | 'LOAD_FAILED'
  | 'TILES_UNAVAILABLE'
  | 'INITIALIZATION_ERROR';
```

## Constraints & Business Rules

1. **Coordinate Precision**: Maximum 6 decimal places (11cm accuracy)
2. **Zoom Levels**: Constrained between 2 (world) and 18 (building)
3. **Single Marker**: Only one location marker at a time in v1
4. **No Authentication**: Public application, no user accounts
5. **No Data Persistence**: Refresh clears all state
6. **Input Rate Limiting**: Debounce validation by 300ms
7. **Error Recovery**: All errors must be recoverable without page reload

## Performance Considerations

- **Coordinate Object**: Keep immutable, create new instances
- **Marker Reuse**: Update position rather than recreate
- **Validation Caching**: Cache recent valid coordinates
- **String Operations**: Use efficient regex patterns

## Future Enhancements

### V2 Data Model Additions
- `Route`: Collection of GPSCoordinates for paths
- `Area`: Polygon defined by GPSCoordinates
- `SavedLocation`: Named coordinate with metadata
- `User`: For multi-user features
- `Session`: For temporary state persistence

### V2 Features Requiring Model Changes
- Multiple markers → `markers: Marker[]`
- Distance calculation → `distance(from: GPSCoordinate, to: GPSCoordinate)`
- Geocoding → `address: string` field
- Sharing → `shareUrl: string` generation