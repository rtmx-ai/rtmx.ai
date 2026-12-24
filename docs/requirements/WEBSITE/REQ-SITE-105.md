# REQ-SITE-105: Pricing CTA starts entitlement acquisition

## Status: COMPLETE
## Priority: HIGH
## Phase: 5
## Completed: 2026-12-24
## External ID: rtmx-ai/REQ-MONO-016d

## Description

When monetization MVP is enabled, the Team pricing CTA shall start checkout
or a license-request flow instead of only "Join Waitlist". The page shall
continue to state that the RTMX CLI is free under Apache 2.0 and that
pricing applies to RTMX Sync collaboration.

## Acceptance Criteria

- [x] MVP flag/config (build-time or env) switches Team CTA off waitlist-only
      Evidence: Playwright `MVP monetization flag switches Team CTA off waitlist-only`.
- [x] CTA starts Stripe Checkout, a license-request form that creates a
      downloadable entitlement, or an equivalent acquisition path
      Evidence: Team CTA `/checkout`; `license acquisition page` covers `/license`.
- [x] Enterprise / On-Prem may remain contact-sales
      Evidence: Playwright `negotiated tiers route to the sales contact form`.
- [x] OSS clarification section remains visible (REQ-SITE-011)
      Evidence: Playwright `the free CLI claim stays on the page`.
- [x] Waitlist form-proxy may remain for newsletter; it is not the Team buy path
      Evidence: Playwright `waitlist remains for interest capture, not the Team buy path`.

## Implementation

`PUBLIC_RTMX_MONETIZATION_MVP` (default enabled) points the Team CTA at
hosted Checkout (`/checkout`) and a secondary Self-managed license CTA at
`/checkout?tab=self-hosted`. `/license` redirects to that Self-hosted tab,
which issues and downloads a signed license from the customer's own
rtmx-sync using an admin API key.

An API key is the credential because rtmx.ai holds no session with a
self-managed server, and a headless admin key is what such an operator
already has. Stripe Checkout for the hosted SKU is the Team trial path.

Cross-origin calls require the server to set `RTMX_ALLOWED_ORIGINS`; without
it the browser is blocked and the page says so explicitly.

## Test Cases

- `tests/e2e/licensing.spec.ts` (`pricing entitlement CTA`, `license acquisition page`)
- `tests/test_website.py::test_pricing_entitlement_cta`

## Dependencies

- REQ-SITE-011 (free vs paid copy)
- REQ-BILLING-010 / portal API on rtmx-sync for license download
