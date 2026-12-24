# REQ-SITE-013: Landing page shall include email capture for newsletter and product updates

## Status: COMPLETE
## Priority: HIGH
## Phase: 2
## Completed: 2026-12-24

## Description
Landing page shall include email capture for newsletter and product updates

## Acceptance Criteria
- [x] Email form renders on landing page with privacy note
      Evidence: `tests/test_website.py::test_email_capture`.
      `/` renders Stay in the Loop, `#newsletter-form`, and
      `No spam. Unsubscribe anytime.`

## Test Cases
- `tests/test_website.py::test_email_capture`

## Dependencies
- REQ-SITE-003 (landing page)

## Notes
Newsletter signup sits below the hero on the landing page.
The form posts to the forms.rtmx.ai proxy.
