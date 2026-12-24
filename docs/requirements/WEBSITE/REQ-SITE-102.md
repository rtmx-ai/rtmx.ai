# REQ-SITE-102: OAuth Login (GitHub and Google)

## Status: COMPLETE

## Metadata
- **Category**: WEBSITE
- **Subcategory**: AUTH
- **Priority**: P0
- **Phase**: 7
- **Status**: COMPLETE
- **Dependencies**: REQ-SITE-001
- **Blocks**: REQ-SITE-101, REQ-SITE-112
- **External ID**: rtmx-ai/REQ-MONO-020a

## Requirement

rtmx.ai SHALL integrate OAuth login via GitHub and Google. The login
flow SHALL complete against the managed sync host and store a session
token the host accepts per auth-token-v1. SAML remains Enterprise /
sales-assisted and is out of scope for this requirement.

## Rationale

Self-serve Team Checkout (REQ-MONO-020) cannot depend on ops-issued API
keys. SITE-102 is the identity front door and must not wait on the
post-pay dashboard (SITE-101).

## Acceptance Criteria

1. [x] `/login` offers GitHub and Google sign-in controls.
      Evidence: Playwright `offers GitHub and Google sign-in (SITE-102 AC1)` and
      `starts Google OAuth against the managed sync host (SITE-102 AC1)`.
2. [x] Completing OAuth stores a session token usable as
      `Authorization: Bearer` against `PUBLIC_RTMX_SYNC_HTTP_URL`
      without `X-RTMX-Bootstrap-Token`. (Server exchange + website
      callback; requires IdP app secrets in production.)
      Evidence: Playwright `completing OAuth stores a Bearer session without bootstrap (SITE-102 AC2)`.
      Server contract: `rtmx-sync/tests/test_oauth_exchange.py::test_callback_exchanges_code_without_bootstrap_header`.
3. [x] Unauthenticated visitors MAY browse `/checkout`. Continuing a hosted
      purchase (CTA) sends them to `/login?next=` with `next` preserving
      `/checkout?tab=`. When OAuth is unconfigured (503), `/checkout`
      keeps the private-beta key paste path. This matches SITE-112:
      auth happens on CTA, not on page load.
      Evidence: Playwright `anonymous visitors browse /checkout; CTA sends them to login (SITE-102 AC3)` and
      `keeps private-beta key path when OAuth is unconfigured (SITE-102 AC3)`.
4. [x] Playwright covers login chrome, the stored session, and the checkout
      CTA sign-in gate.
      Evidence: Playwright `OAuth login stores a session without bootstrap (SITE-102)`.
5. [x] Body-email auth bootstrap remains disabled for anonymous callers
      on the managed host. The website callback posts only `code` and
      `state`. Anonymous POSTs to `https://sync.rtmx.ai/auth/callback/github`
      with a body email do not mint a `session_token`.
      Evidence: `tests/test_website.py::test_oauth_login`.

## Out of Scope

- SAML / Enterprise SSO UI
- Org create/select (REQ-MONO-020b)
- API key mint UI (REQ-MONO-020c)
- Full `/dashboard` rooms UI (REQ-SITE-103/104)

## Test Strategy

- `tests/e2e/oauth.spec.ts` — login chrome, callback session, checkout CTA gate
- `tests/test_website.py::test_oauth_login` — callback source + managed-host bootstrap probe
- `rtmx-sync/tests/test_oauth_exchange.py` — code exchange without bootstrap
- Cross-project: `system/features/self-serve-managed-checkout/`

## Effort Estimate

2.0 weeks
