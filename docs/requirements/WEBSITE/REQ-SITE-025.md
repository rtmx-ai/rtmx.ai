# REQ-SITE-025: Grid containers use not-content

## Status: COMPLETE
## Priority: HIGH
## Phase: 4

## Description
All grid containers shall use not-content class to prevent Starlight margin distortion

## Acceptance Criteria
- [x] No visual distortion on first grid items; not-content class on all grids
      Evidence: `tests/test_website.py::test_grid_alignment` and Playwright `grid alignment (SITE-025)`.

## Test Cases
- `tests/test_website.py::test_grid_alignment`
- `tests/e2e/grid_alignment.spec.ts` — grid alignment (SITE-025)

## Notes
Starlight adjacent sibling margin rule causes first grid item to appear shorter; fixed by adding not-content class
