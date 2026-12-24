# REQ-SITE-145: Customer billing manage home

## Status: COMPLETE
## Priority: P0
## Phase: 19
## Completed: 2026-12-24
## External ID: rtmx-ai/REQ-MONO-037b

## Description

`/billing/manage` SHALL be a signed-in **billing home**: current plan /
entitlement, seats and period when paid, billing history, and secondary Open
Stripe Billing Portal. Account → Billing SHALL land here. The default
above-the-fold UX MUST NOT be org-ref + `rtmx_ad_` API key fields.

## Acceptance Criteria

- [x] Signed-in load calls Sync billing summary with session credentials
      Evidence: Playwright `SITE-145 AC1 signed-in load calls billing summary with session credentials`.
- [x] Plan/status region visible without portal redirect
      Evidence: Playwright `SITE-145 AC2 plan and status stay visible without portal redirect`.
- [x] History region present (list or empty state)
      Evidence: Playwright `SITE-145 AC3 billing history shows invoices or the empty state`.
- [x] Portal button secondary; advanced API-key path optional/collapsed
      Evidence: Playwright `SITE-145 AC4 portal is secondary and API-key path stays collapsed`.
- [x] Account Billing → `/billing/manage`
      Evidence: Playwright `SITE-145 AC5 Account Billing lands on billing manage`.
- [x] Playwright coverage for signed-in home
      Evidence: Playwright `customer billing manage home (SITE-145)`.

## Test Cases

- `tests/e2e/billing.spec.ts` (`customer billing manage home (SITE-145)`)
- `tests/test_website.py::test_customer_billing_manage_home`

## Dependencies

- REQ-SITE-108 (portal; demoted as primary UX)
- rtmx-sync/REQ-BILLING-018
- rtmx-ai/REQ-MONO-037b
- rtmx-ai/REQ-MONO-037d
