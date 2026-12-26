# REQ-SITE-024: Header navigation Astro component

## Status: COMPLETE
## Completed: 2026-12-26
## Priority: MEDIUM
## Phase: 3

## Description

Header navigation shall be a proper Astro component instead of an inline
script in config. Navigation renders from `HeaderNav.astro` through the
Starlight `Header.astro` override. `astro.config.mjs` has no innerHTML
navigation script.

## Acceptance Criteria

1. [x] Home header renders HeaderNav from the Header override.
      Evidence: Playwright `SITE-024 AC1 Header override renders HeaderNav`.
2. [x] Docs header renders the same HeaderNav component.
      Evidence: Playwright `SITE-024 AC2 docs header renders HeaderNav`.
3. [x] HeaderNav lists Sync, Docs, Blog, and Pricing.
      Evidence: Playwright `SITE-024 AC3 HeaderNav lists Sync Docs Blog Pricing`.
4. [x] Playwright covers the HeaderNav component on home and docs.
      Evidence: Playwright covering title `header nav component (SITE-024)`.

## Dependencies

- REQ-SITE-001

## Test Cases

- Playwright `header nav component (SITE-024)`
- `tests/test_website.py::test_header_nav_component`
