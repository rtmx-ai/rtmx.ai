# REQ-SITE-005: Project roadmap page

## Status: COMPLETE
## Completed: 2026-12-26
## Priority: MEDIUM
## Phase: 1

## Description

Website shall display the project roadmap. `/roadmap` renders phase progress
with status indicators. Live WebSocket overlay is REQ-SITE-007; when
`PUBLIC_RTMX_SYNC_URL` is unset the page keeps the static phase baseline.

## Acceptance Criteria

1. [x] Roadmap page exists.
      Evidence: Playwright `SITE-005 AC1 roadmap page exists`.
2. [x] Phase progress visualization with status indicators.
      Evidence: Playwright `SITE-005 AC2 phase progress visualization with status indicators`.
3. [x] Static baseline remains when the live overlay is unconfigured.
      Evidence: Playwright `SITE-005 AC3 static baseline remains when live overlay is unconfigured`.
4. [x] Playwright covers the roadmap page.
      Evidence: Playwright covering title `roadmap page (SITE-005)`.

## Dependencies

- REQ-SITE-001

## Test Cases

- Playwright `roadmap page (SITE-005)`
- `tests/test_website.py::test_roadmap_page`
