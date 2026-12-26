# REQ-SITE-178: Legal meta Sync naming (optional soft rename)

## Status: COMPLETE
## Completed: 2026-12-26
## Priority: LOW
## Phase: 27
## External ID: rtmx-ai/REQ-MONO-058t

## Description

Privacy/Terms meta framing names RTMX Sync and related services instead of
only "Requirements Traceability Matrix service". The optional soft rename
was applied, not deferred, so no legal-review deferral note is required.

## Acceptance Criteria

1. [x] Privacy legal meta names RTMX Sync and related services.
      Evidence: Playwright `SITE-178 AC1 privacy legal meta names RTMX Sync`.
2. [x] Terms legal meta names RTMX Sync and related services.
      Evidence: Playwright `SITE-178 AC2 terms legal meta names RTMX Sync`.
3. [x] Privacy and Terms omit "Requirements Traceability Matrix service".
      Evidence: Playwright `SITE-178 AC3 legal meta omits Requirements Traceability Matrix service`.
4. [x] Playwright covers Privacy and Terms legal-meta Sync naming.
      Evidence: Playwright covering title `legal meta Sync naming (SITE-178)`.

## Dependencies

- REQ-MONO-058t

## Test Cases

- Playwright `legal meta Sync naming (SITE-178)`
- `tests/test_website.py::test_legal_meta_sync`
