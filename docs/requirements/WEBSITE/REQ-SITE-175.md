# REQ-SITE-175: Login title names RTMX Sync

## Status: COMPLETE
## Priority: MEDIUM
## Phase: 27
## Completed: 2026-12-25
## External ID: rtmx-ai/REQ-MONO-058q

## Description

Login title SHALL say Sign in to RTMX Sync (or equivalent Sync-named phrase).

## Files

rtmx.ai/src/pages/login.astro

## Acceptance Criteria

1. [x] Visible title/heading includes Sync.
      Evidence: Playwright `login names RTMX Sync (SITE-175)`.
      `/login/` document title and visible `login-heading` both read Sign in to RTMX Sync.
2. [ ] Optional: sync host → Sync host casing in errors/callback.

## Test Cases

- Playwright `login names RTMX Sync (SITE-175)`
