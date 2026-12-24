# REQ-SITE-118: Official OIDC Provider Button Chrome

## Status: COMPLETE

## Metadata
- **Category**: WEBSITE
- **Subcategory**: AUTH
- **Priority**: P0
- **Phase**: 8
- **Status**: COMPLETE
- **Dependencies**: REQ-SITE-102
- **Blocks**: REQ-SITE-119
- **External ID**: rtmx-ai/REQ-MONO-029a

## Requirement

`/login` SHALL present GitHub and Google sign-in with official-style
marks and labels. OpenAI / ChatGPT SHALL NOT be offered as a Sync
identity provider.

## Acceptance Criteria

1. [x] GitHub control includes the GitHub mark (official SVG) and clear label.
      Evidence: Playwright `GitHub control includes the official mark and label (SITE-118 AC1)`.
2. [x] Google control follows Sign in with Google visual guidance (mark + label).
      Evidence: Playwright `Google control follows Sign in with Google mark and label (SITE-118 AC2)`.
3. [x] No control for OpenAI, ChatGPT, or SIWC appears on `/login`.
      Evidence: Playwright `login offers no OpenAI ChatGPT or SIWC control (SITE-118 AC3)`.
4. [x] Playwright covers mark presence via stable selectors
      (`data-provider="github"|"google"` and mark elements).
      Evidence: Playwright `branded OIDC chrome (SITE-118)`.

## Out of Scope

- Microsoft control (REQ-SITE-120)
- Provider discovery gating (REQ-SITE-119)
- Changing OAuth start/callback protocol

## Test Strategy

- `tests/e2e/oauth.spec.ts` — branded OIDC chrome (SITE-118)

## Effort Estimate

0.5 weeks
