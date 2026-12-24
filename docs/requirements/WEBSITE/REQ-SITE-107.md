# REQ-SITE-107: Checkout success and cancel pages

## Status: COMPLETE
## Priority: HIGH
## Phase: 5
## Completed: 2026-12-24
## External ID: rtmx-ai/REQ-MONO-011e

## Description

rtmx.ai shall serve success and cancel routes for Stripe Checkout.
Success SHALL NOT itself entitle the org (webhooks do). For
`managed_sync` it SHALL reveal the issued sync URL and API key after
the webhook has materialized (poll or push). Cancel SHALL leave the
org unlicensed and invite retry. No card data on these pages.

## Acceptance Criteria

- [x] GET success does not call Stripe to mark paid
      Evidence: Playwright `SITE-107 AC1 GET success does not mark paid`.
- [x] PaaS success shows sync URL + one-time API key once entitled
      Evidence: Playwright `SITE-107 AC2 PaaS success shows sync URL and one-time API key`.
- [x] Cancel explains nothing was charged and no tenant was created
      Evidence: Playwright `SITE-107 AC3 cancel leaves the org unlicensed`.
- [x] URLs used in Checkout Session creation are these routes, not
      app.rtmx.ai placeholders
      Evidence: Playwright `SITE-107 AC4 Checkout Session uses billing success and cancel routes`.

## Test Cases

- `tests/e2e/checkout.spec.ts` (`success and cancel pages`)
- `tests/test_website.py::test_checkout_success_cancel`

## Dependencies

- REQ-SITE-106
