# REQ-SITE-174: Plain language for Sync page close CTA

## Status: COMPLETE
## Priority: MEDIUM
## Phase: 27
## Completed: 2026-12-25
## External ID: rtmx-ai/REQ-MONO-058p

## Description

/sync closing commercial line SHALL be plain (not “thesis does not wait on a price card”).

## Files

rtmx.ai/src/pages/sync.astro

## Acceptance Criteria

1. [x] Close line tells the reader to pick a plan / start trial in plain English.
      Evidence: Playwright `sync close CTA is plain language (SITE-174)`.
      `/sync/` `.sync-close` is visible and reads Start a trial or pick a plan when you are ready.
      Close CTAs are Start 14-day free trial to `/checkout` and See plans to `/pricing`.

## Test Cases

- Playwright `sync close CTA is plain language (SITE-174)`
