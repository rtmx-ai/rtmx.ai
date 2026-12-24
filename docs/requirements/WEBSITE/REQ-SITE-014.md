# REQ-SITE-014: Website shall include an About page with team and company information

## Status: COMPLETE
## Priority: HIGH
## Phase: 2
## Completed: 2026-12-23

## Description
Website shall include an About page with team and company information

## Acceptance Criteria
- [x] /about page accessible with team bios and company info
      Evidence: `tests/test_website.py::test_about_page` and Playwright `footer About link reaches /about with company and founder bio`.

## Test Cases
- `tests/test_website.py::test_about_page`
- `tests/e2e/about.spec.ts` — About page (SITE-014)

## Dependencies
- REQ-SITE-001 (Astro framework)

## Notes
About lives at /about with ioTACTICAL LLC company copy and a founder bio.
The product footer links to About; header nav stays Sync, Docs, Blog, Pricing.
