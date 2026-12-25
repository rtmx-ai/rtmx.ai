# REQ-SITE-008: Website shall support keyboard navigation and visible focus indicators on all interactive elements

## Status: COMPLETE
## Priority: HIGH
## Phase: 4
## Completed: 2026-12-25

## Description
Website shall support keyboard navigation and visible focus indicators on all interactive elements

## Acceptance Criteria
- [x] Focus rings visible on tab; carousel navigable via arrow keys
      Evidence: `tests/test_website.py::test_keyboard_navigation` and Playwright `SITE-008 AC1 focus rings visible on tab` plus `SITE-008 AC1 carousel navigable via arrow keys`.
      Tab shows a visible focus ring on skip-link, hero CTA, carousel controls, demo video, and newsletter/pricing email inputs. ArrowLeft/ArrowRight change carousel slides.

## Test Cases
- `tests/test_website.py::test_keyboard_navigation`
- Playwright `SITE-008 AC1 focus rings visible on tab`
- Playwright `SITE-008 AC1 carousel navigable via arrow keys`

## Dependencies
- REQ-SITE-001 (Astro framework)

## Notes
Focus-visible styles cover links, buttons, inputs, summaries, video, and iframes. Newsletter and pricing email inputs keep a 2px emerald ring instead of `outline: none`. The terminal carousel is keyboard-focusable and changes slides with arrow keys. Skip-to-content remains available.
