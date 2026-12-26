# REQ-SITE-006: Website shall use dark mode by default

## Status: COMPLETE
## Completed: 2026-12-26
## Priority: LOW
## Phase: 1

## Description

Website shall use dark mode by default. The shipped site is dark-only:
ThemeProvider forces `data-theme="dark"`, ThemeSelect is suppressed, and
body background is `rgb(10, 10, 10)` on product and docs pages.

## Acceptance Criteria

1. [x] Dark theme active.
      Evidence: Playwright `SITE-006 AC1 dark theme is active by default`.
2. [x] Playwright covers the dark theme default.
      Evidence: Playwright covering title `dark theme default (SITE-006)`.

## Dependencies

- REQ-SITE-001

## Test Cases

- Playwright `dark theme default (SITE-006)`
- `tests/test_website.py::test_dark_theme`

## Notes

Custom CSS with forced dark mode and emerald accent palette. Later
dark-only work removed the theme picker; dark remains the default.
