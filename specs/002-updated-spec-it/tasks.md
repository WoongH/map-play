# Tasks: URL Parameter Support for GPS Coordinates

**Input**: Design documents from `/specs/002-updated-spec-it/`
**Prerequisites**: plan.md (required), research.md, data-model.md, contracts/

## Execution Flow (main)
```
1. Load plan.md from feature directory
   → If not found: ERROR "No implementation plan found"
   → Extract: tech stack, libraries, structure
2. Load optional design documents:
   → data-model.md: Extract entities → model tasks
   → contracts/: Each file → contract test task
   → research.md: Extract decisions → setup tasks
3. Generate tasks by category:
   → Setup: project init, dependencies, linting
   → Tests: contract tests, integration tests
   → Core: models, services, CLI commands
   → Integration: DB, middleware, logging
   → Polish: unit tests, performance, docs
4. Apply task rules:
   → Different files = mark [P] for parallel
   → Same file = sequential (no [P])
   → Tests before implementation (TDD)
5. Number tasks sequentially (T001, T002...)
6. Generate dependency graph
7. Create parallel execution examples
8. Validate task completeness:
   → All contracts have tests?
   → All entities have models?
   → All endpoints implemented?
9. Return: SUCCESS (tasks ready for execution)
```

## Format: `[ID] [P?] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- Include exact file paths in descriptions

## Path Conventions
- **Single project**: `src/`, `tests/` at repository root
- All paths shown are relative to repository root

## Phase 3.1: Setup & Configuration
- [ ] T001 Create GitHub Actions workflow file at `.github/workflows/deploy.yml`
- [ ] T002 [P] Create URL parser module skeleton at `src/url-parser.js`
- [ ] T003 [P] Configure GitHub repository settings for Pages deployment (manual step)

## Phase 3.2: Tests First (TDD) ⚠️ MUST COMPLETE BEFORE 3.3
**CRITICAL: These tests MUST be written and MUST FAIL before ANY implementation**
- [ ] T004 [P] Write unit tests for URL parser in `tests/unit/test-url-parser.js`
- [ ] T005 [P] Write unit tests for enhanced coordinate validator in `tests/unit/test-coordinate-validator-url.js`
- [ ] T006 [P] Write integration test for URL parameter to map display in `tests/integration/test-url-to-map.js`
- [ ] T007 [P] Write integration test for manual input to URL update in `tests/integration/test-input-to-url.js`
- [ ] T008 [P] Write E2E test for direct link navigation in `cypress/e2e/url-navigation.cy.js`
- [ ] T009 [P] Write E2E test for URL sharing workflow in `cypress/e2e/url-sharing.cy.js`

## Phase 3.3: Core Implementation (ONLY after tests are failing)
- [ ] T010 Implement URL parser module in `src/url-parser.js` with parse(), validate(), and build() methods
- [ ] T011 Enhance coordinate validator in `src/coordinate-validator.js` to support URL validation
- [ ] T012 Enhance map manager in `src/map-manager.js` with initializeFromURL() and updateURL() methods
- [ ] T013 Update app.js to handle URL parameters on page load in `src/app.js`
- [ ] T014 Update app.js to update URL when coordinates change in `src/app.js`
- [ ] T015 Add error handling for invalid URL parameters in `src/app.js`

## Phase 3.4: Integration & Browser Compatibility
- [ ] T016 Add URLSearchParams polyfill detection and fallback in `src/url-parser.js`
- [ ] T017 Implement browser history management (pushState) in `src/app.js`
- [ ] T018 Add URL encoding/decoding for special characters in `src/url-parser.js`
- [ ] T019 Integrate URL state synchronization with map state in `src/map-manager.js`

## Phase 3.5: GitHub Pages Deployment
- [ ] T020 Configure GitHub Actions workflow for automatic deployment
- [ ] T021 Add deployment status badge to README.md
- [ ] T022 Test deployment pipeline with a test commit
- [ ] T023 Verify GitHub Pages site is accessible with URL parameters

## Phase 3.6: Polish & Documentation
- [ ] T024 [P] Add JSDoc comments to all new functions in `src/url-parser.js`
- [ ] T025 [P] Update README.md with URL parameter usage examples
- [ ] T026 [P] Create DEPLOYMENT.md with GitHub Pages setup instructions
- [ ] T027 Add performance logging for URL parsing in `src/url-parser.js`
- [ ] T028 Run all tests and ensure 100% pass rate
- [ ] T029 Manual testing with quickstart.md scenarios
- [ ] T030 Create shareable example URLs for major cities

## Dependencies
- Setup (T001-T003) can start immediately
- Tests (T004-T009) must complete before implementation (T010-T015)
- T010 blocks T011, T012
- T013 depends on T010, T011, T012
- T014 depends on T013
- T016-T019 depend on core implementation (T010-T015)
- Deployment (T020-T023) can start after T001
- Polish (T024-T030) after all implementation

## Parallel Execution Examples

### Test Creation (Phase 3.2)
```bash
# Launch T004-T009 together (all different test files):
Task: "Write unit tests for URL parser in tests/unit/test-url-parser.js"
Task: "Write unit tests for enhanced coordinate validator in tests/unit/test-coordinate-validator-url.js"
Task: "Write integration test for URL to map in tests/integration/test-url-to-map.js"
Task: "Write integration test for input to URL in tests/integration/test-input-to-url.js"
Task: "Write E2E test for direct link navigation in cypress/e2e/url-navigation.cy.js"
Task: "Write E2E test for URL sharing in cypress/e2e/url-sharing.cy.js"
```

### Documentation (Phase 3.6)
```bash
# Launch T024-T026 together (different files):
Task: "Add JSDoc comments to src/url-parser.js"
Task: "Update README.md with URL parameter examples"
Task: "Create DEPLOYMENT.md with GitHub Pages instructions"
```

## Testing Checklist
- [ ] URL parser validates coordinates correctly
- [ ] Invalid URLs show appropriate error messages
- [ ] Map centers on URL-provided coordinates
- [ ] Input field populates from URL
- [ ] URL updates when user enters new coordinates
- [ ] Zoom parameter works correctly
- [ ] Marker parameter controls visibility
- [ ] Browser back/forward navigation works
- [ ] URLs are shareable and bookmarkable
- [ ] GitHub Pages deployment succeeds

## Notes
- [P] tasks = different files, no dependencies
- Verify tests fail before implementing (RED phase of TDD)
- Commit after each task with descriptive message
- Test in multiple browsers before deployment
- Keep URL parsing under 10ms for performance

## Success Criteria
- All tests pass (unit, integration, E2E)
- URL parameters work in all major browsers
- GitHub Pages deployment is automatic
- Performance targets met (<100ms URL processing)
- Documentation complete and accurate