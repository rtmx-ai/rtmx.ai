# REQ-SITE-108: Customer billing portal

## Status: COMPLETE
## Priority: HIGH
## Phase: 5
## Completed: 2026-12-24
## External ID: rtmx-ai/REQ-MONO-011f

## Description

An authenticated org admin shall open the Stripe Billing Portal from
rtmx.ai to change seats, payment method, and cancel-at-period-end.
RTMX shall not collect PAN or build a parallel subscription-editor.
Seat and cancel outcomes are visible only after the corresponding
webhook materializes.

## Acceptance Criteria

- [x] CTA calls POST /billing/portal and redirects to Stripe's URL
      Evidence: Playwright `SITE-108 AC1 signed-in portal CTA posts billing portal and redirects`.
- [x] Unauthenticated visitors cannot open a portal session
      Evidence: Playwright `SITE-108 AC2 unauthenticated visitors cannot open a portal session`.
- [x] Copy states that cancel takes effect at period end (matching
      billing-api-v1)
      Evidence: Playwright `SITE-108 AC3 billing copy states cancel takes effect at period end`.

## Test Cases

- `tests/e2e/checkout.spec.ts` (`billing manage portal`)
- `tests/test_website.py::test_billing_manage_portal`

## Dependencies

- REQ-SITE-106
