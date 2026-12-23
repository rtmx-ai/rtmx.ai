# REQ-SITE-172: Keep Sync primary after home hero

## Status: COMPLETE
## Priority: HIGH
## Phase: 27
## External ID: rtmx-ai/REQ-MONO-058n

## Description

Home post-hero feature grid SHALL not reorder the story back to CLI-only before Sync is established.

## Files

rtmx.ai/src/components/Hero.astro; index.astro

## Acceptance Criteria

1. [x] Section retitled (e.g. Open-source client) or Sync-first cards lead.
2. [x] Visitor leaving the hero still understands Sync is the product surface.
3. [x] Playwright title `Keep Sync primary after home hero (SITE-172)` covers the Sync-first grid and product-surface lede.

## Test Cases

- `tests/e2e/voice_058h_n.spec.ts` — Keep Sync primary after home hero (SITE-172)
