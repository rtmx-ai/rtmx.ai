# REQ-SITE-020: Terminal carousel keyboard and ARIA live regions

## Status: COMPLETE
## Completed: 2026-12-26
## Priority: MEDIUM
## Phase: 4

## Description

Terminal carousel shall support keyboard arrow navigation and ARIA live
regions.

## Acceptance Criteria

1. [x] Arrow keys change carousel slides.
      Evidence: Playwright `SITE-020 AC1 arrow keys change carousel slides`.
2. [x] aria-live announces slide changes.
      Evidence: Playwright `SITE-020 AC2 aria-live announces carousel slide changes`.
3. [x] Dots expose tablist/tab roles and aria-selected updates; slides use tabpanel.
      Evidence: Playwright `SITE-020 AC3 dots expose tablist roles and aria-selected`.
4. [x] Playwright covers keyboard navigation and live announcements.
      Evidence: Playwright covering title `carousel accessibility (SITE-020)`.

## Dependencies

- REQ-SITE-008

## Test Cases

- Playwright `carousel accessibility (SITE-020)`
- `tests/test_website.py::test_carousel_accessibility`
