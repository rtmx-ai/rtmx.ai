# REQ-SITE-010: Website shall serve security headers via _headers file

## Status: COMPLETE
## Priority: HIGH
## Phase: 3
## Completed: 2026-12-24

## Description
Website shall serve security headers via _headers file

## Acceptance Criteria
- [x] CSP and X-Frame-Options present in _headers
      Evidence: `tests/test_website.py::test_security_headers`.
      `public/_headers` declares CSP and `X-Frame-Options: DENY`.
      GitHub Pages serves that file as a static asset, so the
      `rtmx-security-headers` Worker copies the same policy onto
      live `rtmx.ai` and `www.rtmx.ai` responses. The CSP allows
      reCAPTCHA, forms.rtmx.ai, managed Sync, Cloudflare Web
      Analytics, and self-managed `https:` / `wss:` connect targets.

## Test Cases
- `tests/test_website.py::test_security_headers`

## Dependencies
- REQ-SITE-004 (GitHub Pages deploy)

## Notes
Create public/_headers with CSP X-Frame-Options X-Content-Type-Options Referrer-Policy.
Worker source: `infra/workers/security-headers/`.
