# REQ-SITE-180: Show HN / blog Sync-aware note

## Status: COMPLETE
## Completed: 2026-12-26
## Priority: LOW
## Phase: 27
## External ID: rtmx-ai/REQ-MONO-058v

## Description

The Show HN post mentions RTMX Sync as the optional live multiplayer room
for humans and agents, so readers are not left with CLI-only positioning
that contradicts the homepage. The blog index lists that post.

## Acceptance Criteria

1. [x] Show HN mentions Sync as the live room / optional multiplayer surface.
      Evidence: Playwright `SITE-180 AC1 Show HN mentions Sync as live multiplayer room`.
2. [x] Playwright covers the Show HN Sync-aware note.
      Evidence: Playwright covering title `Show HN Sync-aware note (SITE-180)`.

## Dependencies

- REQ-MONO-058v

## Test Cases

- Playwright `Show HN Sync-aware note (SITE-180)`
- `tests/test_website.py::test_show_hn_sync_note`
