# REQ-SITE-112: Self-serve Managed Checkout Funnel

## Status: COMPLETE
## Completed: 2026-12-24

## Metadata
- **Category**: WEBSITE
- **Subcategory**: BILLING
- **Priority**: P0
- **Phase**: 7
- **Status**: COMPLETE
- **Dependencies**: REQ-SITE-102, REQ-SITE-110
- **External ID**: rtmx-ai/REQ-MONO-020d

## Requirement

rtmx.ai SHALL provide a self-serve managed Team Checkout funnel:
sign-in, create/select organization, mint or use an admin credential,
and start Stripe Checkout against the fixed managed sync host. The page
MUST NOT ask buyers to paste an ops-issued key or choose a sync server
URL for the hosted path.

## Rationale

SITE-110 closed Team Checkout chrome for private beta but still assumes
an external credential. SITE-101..104 target the post-pay dashboard.
This requirement is the acquisition funnel that makes managed Sync
buyable without sales/ops in the loop.

## Acceptance Criteria

1. [x] Unauthenticated visitors MAY browse `/checkout` tabs (Individual /
      Team / Self-hosted) without an immediate redirect. Sign-in is required
      when continuing a hosted purchase (CTA / Team or Individual submit).
      Login `next=` preserves `?tab=`. (OAuth 503 still keeps private-beta
      key path — SITE-102.)
      Evidence: Playwright `SITE-112 AC1 anonymous visitors browse checkout and sign in on CTA`.
      When OAuth providers are listed, hosted Team hides the ops-issued paste path.
2. [x] After sign-in, buyer can create/select an org in-browser. (020b)
      Evidence: Playwright `SITE-112 AC2 signed-in buyer can create or select an organization`.
3. [x] Buyer can mint an admin API key (shown once) and/or start Checkout
      with the session. (020c + session Bearer)
      Evidence: Playwright `SITE-112 AC3 buyer can mint an admin key or start Checkout with the session`.
4. [x] Sync server is fixed (`PUBLIC_RTMX_SYNC_HTTP_URL`); no editable
      field on `/checkout` or `/billing/manage`.
      Evidence: Playwright `SITE-112 AC4 hosted checkout and billing manage pin the sync host`.
5. [x] Playwright covers browse-then-sign-in, fixed host, and key-mint chrome.
      Evidence: Playwright covering title `self-serve managed checkout funnel`.
6. [x] Self-managed `/license` retains an editable server URL.
      Evidence: Playwright `SITE-112 AC6 self-managed license path keeps an editable server URL`.

## Out of Scope

- Full rooms dashboard (REQ-SITE-103/104)
- Enterprise self-serve Checkout
- Replacing server ONBOARD APIs (already COMPLETE)

## Test Strategy

- `tests/e2e/checkout.spec.ts` (`self-serve managed checkout funnel`)
- `tests/test_website.py::test_self_serve_managed_checkout`
- Cross-project: `system/features/self-serve-managed-checkout/`

## Effort Estimate

1.5 weeks (website; depends on SITE-102)
