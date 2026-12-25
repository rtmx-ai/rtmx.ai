# REQ-SITE-133: Adoption recommendations UI

## Status: COMPLETE
## Completed: 2026-12-25
## Priority: MEDIUM
## Phase: 15
## External ID: rtmx-ai/REQ-MONO-033f

## Description

Authenticated surfaces SHALL recommend projects already in the Sync adoption
registry (dogfood: `rtmx-ai/rtmx`) and offer affiliation with the hosting
public org.

## Acceptance Criteria

1. [x] Recommendations panel/section fetches registry list
      Evidence: Playwright `SITE-133 AC1 recommendations panel fetches the adoption registry`.
2. [x] Entry for `github.com/rtmx-ai/rtmx` visible when seeded
      Evidence: Playwright `SITE-133 AC2 seeded github.com/rtmx-ai/rtmx entry is visible`.
3. [x] CTA affiliates to `rtmx-ai` public org when not already a member
      Evidence: Playwright `SITE-133 AC3 Join CTA affiliates to rtmx-ai public org when not a member`.
4. [x] Playwright coverage
      Evidence: Playwright `SITE-133 AC4 Playwright covers adoption recommendations and Join CTA` and covering title `adoption recommendations (SITE-133)`.

## Dependencies

- REQ-SITE-132
- rtmx-sync ONBOARD-012

## Test Cases

- Playwright `adoption recommendations (SITE-133)`
- `tests/test_website.py::test_adoption_recommendations`
