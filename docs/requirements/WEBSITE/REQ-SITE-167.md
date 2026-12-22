# REQ-SITE-167: Align checkout kicker with trial funnel

## Status: COMPLETE
## Priority: HIGH
## Phase: 27
## External ID: rtmx-ai/REQ-MONO-058i

## Description

Checkout kicker SHALL not say Purchase-only when the primary site CTA is a 14-day trial.

## Files

rtmx.ai/src/pages/checkout.astro

## Acceptance Criteria

1. [x] Kicker uses Get Sync / Start trial (or equivalent), not Purchase alone.
2. [x] Stripe/buy CTAs remain clear for paid paths.
3. [x] Playwright title `Align checkout kicker with trial funnel (SITE-167)` covers the kicker and paid CTA.

## Test Cases

- `tests/e2e/voice_058h_n.spec.ts` — Align checkout kicker with trial funnel (SITE-167)
