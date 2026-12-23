# REQ-SITE-170: Make roadmap Sync/product-aware

## Status: COMPLETE
## Priority: HIGH
## Phase: 27
## External ID: rtmx-ai/REQ-MONO-058l

## Description

/roadmap subtitle and framing SHALL not read solely as a frozen CLI v1.0 traceability board.

## Files

rtmx.ai/src/pages/roadmap.astro

## Acceptance Criteria

1. [x] Subtitle mentions Sync and/or labels CLI archive vs live product roadmap.
2. [x] Voice matches Sync-first marketing or clearly scopes the board.
3. [x] Playwright title `Make roadmap Sync/product-aware (SITE-170)` covers the Sync-aware subtitle.

## Test Cases

- `tests/e2e/voice_058h_n.spec.ts` — Make roadmap Sync/product-aware (SITE-170)
