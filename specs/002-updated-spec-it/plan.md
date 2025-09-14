# Implementation Plan: GitHub Pages Deployment with URL Parameters

**Branch**: `002-updated-spec-it` | **Date**: 2025-09-12 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/002-updated-spec-it/spec.md`

## Execution Flow (/plan command scope)
```
1. Load feature spec from Input path
   → If not found: ERROR "No feature spec at {path}"
2. Fill Technical Context (scan for NEEDS CLARIFICATION)
   → Detect Project Type from context (web=frontend+backend, mobile=app+api)
   → Set Structure Decision based on project type
3. Evaluate Constitution Check section below
   → If violations exist: Document in Complexity Tracking
   → If no justification possible: ERROR "Simplify approach first"
   → Update Progress Tracking: Initial Constitution Check
4. Execute Phase 0 → research.md
   → If NEEDS CLARIFICATION remain: ERROR "Resolve unknowns"
5. Execute Phase 1 → contracts, data-model.md, quickstart.md, agent-specific template file (e.g., `CLAUDE.md` for Claude Code, `.github/copilot-instructions.md` for GitHub Copilot, or `GEMINI.md` for Gemini CLI).
6. Re-evaluate Constitution Check section
   → If new violations: Refactor design, return to Phase 1
   → Update Progress Tracking: Post-Design Constitution Check
7. Plan Phase 2 → Describe task generation approach (DO NOT create tasks.md)
8. STOP - Ready for /tasks command
```

**IMPORTANT**: The /plan command STOPS at step 7. Phases 2-4 are executed by other commands:
- Phase 2: /tasks command creates tasks.md
- Phase 3-4: Implementation execution (manual or via tools)

## Summary
Deploy interactive map application to GitHub Pages with URL parameter support for GPS coordinates, enabling direct linking to specific locations via shareable URLs like `https://username.github.io/map-play/?coords=40.7128,-74.0060`.

## Technical Context
**Language/Version**: JavaScript ES6+ / HTML5  
**Primary Dependencies**: Leaflet.js 1.9.4, OpenStreetMap tiles (CDN-based)  
**Storage**: None (client-side only, no persistence)  
**Testing**: Jest (unit), Cypress (E2E)  
**Target Platform**: Modern web browsers (2020+), GitHub Pages static hosting  
**Project Type**: single (static web application)  
**Performance Goals**: Map load time < 2s, coordinate parsing < 100ms  
**Constraints**: Static hosting only, no backend, CDN dependencies  
**Scale/Scope**: Single-page application, ~1000 LOC, 3 modules  
**GitHub Account**: hwoong@gmail.com (for deployment)

**URL Parameter Format Decision**: `?coords=lat,lng` (simple, widely used)  
**Additional Parameters**: `?coords=lat,lng&zoom=15` (optional zoom level)

## Constitution Check
*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

**Simplicity**:
- Projects: 1 (single static web app)
- Using framework directly? YES (Leaflet.js without wrappers)
- Single data model? YES (coordinate data only)
- Avoiding patterns? YES (no unnecessary abstractions)

**Architecture**:
- EVERY feature as library? YES (modular JS files)
- Libraries listed:
  - `url-parser.js` - Parse and validate URL parameters
  - `coordinate-validator.js` - Existing validation module (enhanced)
  - `map-manager.js` - Existing map operations (enhanced)
- CLI per library: N/A (browser-based)
- Library docs: JSDoc format in code

**Testing (NON-NEGOTIABLE)**:
- RED-GREEN-Refactor cycle enforced? YES
- Git commits show tests before implementation? YES
- Order: Contract→Integration→E2E→Unit strictly followed? YES
- Real dependencies used? YES (actual map library)
- Integration tests for: URL parsing, map updates
- FORBIDDEN: Implementation before test, skipping RED phase

**Observability**:
- Structured logging included? Browser console logs
- Frontend logs → backend? N/A (no backend)
- Error context sufficient? YES (user-friendly messages)

**Versioning**:
- Version number assigned? 1.1.0 (adding URL feature)
- BUILD increments on every change? Via git tags
- Breaking changes handled? None (backward compatible)

## Project Structure

### Documentation (this feature)
```
specs/002-updated-spec-it/
├── plan.md              # This file (/plan command output)
├── research.md          # Phase 0 output (/plan command)
├── data-model.md        # Phase 1 output (/plan command)
├── quickstart.md        # Phase 1 output (/plan command)
├── contracts/           # Phase 1 output (/plan command)
└── tasks.md             # Phase 2 output (/tasks command - NOT created by /plan)
```

### Source Code (repository root)
```
# Option 1: Single project (DEFAULT) - SELECTED
src/
├── url-parser.js        # NEW: URL parameter parsing
├── coordinate-validator.js  # EXISTING: Enhanced for URL validation
├── map-manager.js       # EXISTING: Enhanced for URL-based initialization
└── app.js              # EXISTING: Enhanced with URL handling

tests/
├── contract/           # N/A for static site
├── integration/        # URL parameter integration tests
└── unit/              # URL parser unit tests

# GitHub Pages deployment
index.html              # Entry point
.github/
└── workflows/
    └── deploy.yml      # GitHub Actions for deployment
```

**Structure Decision**: Option 1 - Single project (static web application)

## Phase 0: Outline & Research
1. **Extract unknowns from Technical Context** above:
   - GitHub Pages deployment configuration
   - URL parameter parsing best practices
   - Browser compatibility for URLSearchParams
   - GitHub Actions workflow setup

2. **Generate and dispatch research agents**:
   ```
   Task: "Research GitHub Pages deployment for static sites"
   Task: "Find best practices for URL parameter parsing in JavaScript"
   Task: "Research browser support for URLSearchParams API"
   Task: "Find GitHub Actions workflow for Pages deployment"
   ```

3. **Consolidate findings** in `research.md` using format:
   - Decision: [what was chosen]
   - Rationale: [why chosen]
   - Alternatives considered: [what else evaluated]

**Output**: research.md with all deployment and URL handling decisions

## Phase 1: Design & Contracts
*Prerequisites: research.md complete*

1. **Extract entities from feature spec** → `data-model.md`:
   - URL Parameter entity (coords, zoom)
   - Coordinate validation rules
   - State transitions (URL → Input → Map)

2. **Generate API contracts** from functional requirements:
   - URL parameter schema
   - Validation response format
   - Map update interface

3. **Generate contract tests** from contracts:
   - URL parsing tests
   - Coordinate validation tests
   - Map update tests

4. **Extract test scenarios** from user stories:
   - Direct link opening scenario
   - Invalid coordinate handling
   - Backward compatibility test

5. **Update agent file incrementally**:
   - Run `/scripts/update-agent-context.sh claude`
   - Add GitHub Pages deployment info
   - Add URL parameter handling

**Output**: data-model.md, /contracts/*, failing tests, quickstart.md, CLAUDE.md

## Phase 2: Task Planning Approach
*This section describes what the /tasks command will do - DO NOT execute during /plan*

**Task Generation Strategy**:
- Load `/templates/tasks-template.md` as base
- Generate tasks from Phase 1 design docs
- URL parser module creation [P]
- URL parser tests [P]
- Coordinate validator enhancement
- Map manager URL initialization
- App.js URL handling integration
- GitHub Pages configuration
- GitHub Actions workflow setup
- Deployment verification

**Ordering Strategy**:
- TDD order: Tests before implementation
- Dependency order: Parser → Validator → Manager → App
- Deployment tasks after implementation

**Estimated Output**: 15-20 numbered, ordered tasks in tasks.md

**IMPORTANT**: This phase is executed by the /tasks command, NOT by /plan

## Phase 3+: Future Implementation
*These phases are beyond the scope of the /plan command*

**Phase 3**: Task execution (/tasks command creates tasks.md)  
**Phase 4**: Implementation (execute tasks.md following constitutional principles)  
**Phase 5**: Validation (run tests, execute quickstart.md, performance validation)

## Complexity Tracking
*No violations - all constitutional principles followed*

## Progress Tracking
*This checklist is updated during execution flow*

**Phase Status**:
- [x] Phase 0: Research complete (/plan command)
- [x] Phase 1: Design complete (/plan command)
- [x] Phase 2: Task planning complete (/plan command - describe approach only)
- [ ] Phase 3: Tasks generated (/tasks command)
- [ ] Phase 4: Implementation complete
- [ ] Phase 5: Validation passed

**Gate Status**:
- [x] Initial Constitution Check: PASS
- [x] Post-Design Constitution Check: PASS
- [x] All NEEDS CLARIFICATION resolved
- [x] Complexity deviations documented (none)

---
*Based on Constitution v2.1.1 - See `/memory/constitution.md`*