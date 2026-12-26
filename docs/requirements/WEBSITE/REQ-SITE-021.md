# REQ-SITE-021: Pricing form validation and submit states

## Status: COMPLETE
## Completed: 2026-12-26
## Priority: MEDIUM
## Phase: 4

## Description

Pricing page form shall provide validation feedback and loading and
success/error states.

The waitlist form posts to `https://forms.rtmx.ai/api/form-submit`. Historical
notes named Formspree; the current path is the forms worker.

## Acceptance Criteria

1. [x] Invalid input shows an error message and aria-invalid.
      Evidence: Playwright `SITE-021 AC1 invalid pricing email shows error and aria-invalid`.
2. [x] Valid submit shows a loading state on the button.
      Evidence: Playwright `SITE-021 AC2 valid pricing submit shows loading state`.
3. [x] Success and error states render after submit.
      Evidence: Playwright `SITE-021 AC3 pricing form shows success and error states`.
4. [x] Playwright covers validation, loading, and success.
      Evidence: Playwright covering title `pricing form validation (SITE-021)`.

## Dependencies

- REQ-SITE-003

## Test Cases

- Playwright `pricing form validation (SITE-021)`
- `tests/test_website.py::test_form_validation`
