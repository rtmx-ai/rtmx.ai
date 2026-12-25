# REQ-SITE-015: Landing page shall display social proof including testimonials or GitHub metrics

## Status: COMPLETE
## Priority: HIGH
## Phase: 2
## Completed: 2026-12-25

## Description
Landing page shall display social proof including testimonials or GitHub metrics

## Acceptance Criteria
- [x] Social proof section visible on landing page
      Evidence: `tests/test_website.py::test_social_proof` and Playwright `SITE-015 AC1 social proof section is visible on the landing page`.
      `/` renders the social proof strip with a GitHub link and trust metrics.

## Test Cases
- `tests/test_website.py::test_social_proof`
- Playwright `SITE-015 AC1 social proof section is visible on the landing page`

## Dependencies
- REQ-SITE-003 (landing page)

## Notes
Social proof strip with GitHub link and trust metrics between the feature grid and comparison table. Testimonials are optional because the requirement allows GitHub metrics.
Live https://rtmx.ai/ serves the same strip.
