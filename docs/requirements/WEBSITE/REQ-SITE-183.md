# REQ-SITE-183: Empty states and cancel mention 14-day trial

## Status: COMPLETE
## Priority: HIGH
## Phase: 27
## External ID: rtmx-ai/REQ-MONO-058y

## Description

Account/dashboard empty org CTAs and billing/cancel recovery SHALL mention the 14-day Team trial where Checkout is next.

## Files

account.astro; dashboard.astro; billing/cancel.astro

## Acceptance Criteria

1. [x] Checkout CTAs include trial language where appropriate.
2. [x] Cancel recovery offers trial/checkout path in product voice.
3. [x] Playwright title `Empty states and cancel mention 14-day trial (SITE-183)` covers the account, dashboard, and cancel CTAs.

## Test Cases

- `tests/e2e/voice_058xy.spec.ts` — Empty states and cancel mention 14-day trial (SITE-183)
