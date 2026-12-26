# REQ-SITE-017: Audience-specific entry points

## Status: COMPLETE
## Completed: 2026-12-26
## Priority: MEDIUM
## Phase: 2

## Description

Website shall provide audience-specific entry points for developers,
enterprise, and defense. Distinct pages live at
`/docs/guides/for-developers`, `/docs/guides/for-enterprise`, and
`/docs/guides/for-defense`, and the docs sidebar lists For Developers,
For Enterprise, and For Defense & Gov. Historical `/for/*` paths are not
the shipped IA.

## Acceptance Criteria

1. [x] Developers audience page exists.
      Evidence: Playwright `SITE-017 AC1 developers audience page exists`.
2. [x] Enterprise audience page exists.
      Evidence: Playwright `SITE-017 AC2 enterprise audience page exists`.
3. [x] Defense audience page exists.
      Evidence: Playwright `SITE-017 AC3 defense audience page exists`.
4. [x] Playwright covers the three audience pages and sidebar links.
      Evidence: Playwright covering title `audience pages (SITE-017)`.

## Dependencies

- REQ-SITE-003

## Test Cases

- Playwright `audience pages (SITE-017)`
- `tests/test_website.py::test_audience_pages`
