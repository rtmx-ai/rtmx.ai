# REQ-SITE-106: Pricing names license vs hosted Checkout

## Status: COMPLETE
## Priority: HIGH
## Phase: 5
## Completed: 2026-12-24
## External ID: rtmx-ai/REQ-MONO-011a

## Description

The pricing page shall distinguish Team self-managed (license
acquisition, `/license`) from Team hosted (Stripe Checkout for
`managed_sync` / `hosted_app`). Enterprise and On-Prem remain
sales-assisted. The CLI Apache-2.0 claim stays visible.

## Acceptance Criteria

- [x] Hosted Team CTA does not go to `/license` or the waitlist
      Evidence: Playwright `hosted Team CTA` asserts `/checkout`.
- [x] Self-managed Team still reaches `/license`
      Evidence: Playwright `self-managed license CTA` opens the Self-hosted
      tab; `/license` still redirects there.
- [x] Hosted CTA is disabled or redirects to sign-in when there is
      no org session
      Evidence: Playwright `anonymous hosted Checkout redirects to sign-in`.
- [x] Enterprise / On-Prem do not start Checkout (sales path:
      REQ-SITE-113 `/contact` form, not mailto)
      Evidence: Playwright `Enterprise and On-Prem stay on the contact form`.

## Test Cases

- `tests/e2e/checkout.spec.ts` (`hosted Team CTA`, `self-managed license CTA`)
- `tests/test_website.py::test_pricing_hosted_vs_license`

## Dependencies

- REQ-SITE-105
