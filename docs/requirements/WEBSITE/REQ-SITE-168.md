# REQ-SITE-168: Clarify Pricing FAQ Sync vs CLI

## Status: COMPLETE
## Priority: HIGH
## Phase: 27
## External ID: rtmx-ai/REQ-MONO-058j

## Description

Pricing FAQ SHALL ask how Sync relates to the CLI, not “How does it work with RTMX?” as if Sync ≠ RTMX.

## Files

rtmx.ai/src/pages/pricing.astro

## Acceptance Criteria

1. [x] FAQ title/body uses Sync + CLI framing.
2. [x] Answer distinguishes free CLI client vs paid hosted Sync.
3. [x] Playwright title `Clarify Pricing FAQ Sync vs CLI (SITE-168)` covers the FAQ title and free-vs-paid answer.

## Test Cases

- `tests/e2e/voice_058h_n.spec.ts` — Clarify Pricing FAQ Sync vs CLI (SITE-168)
