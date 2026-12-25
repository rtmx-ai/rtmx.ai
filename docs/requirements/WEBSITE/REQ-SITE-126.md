# REQ-SITE-126: Self-Hosted Tab and /license Redirect

## Status: COMPLETE
## Completed: 2026-12-25

## Metadata
- **Category**: WEBSITE
- **Subcategory**: CHECKOUT
- **Priority**: P0
- **Phase**: 13
- **Status**: COMPLETE
- **Dependencies**: REQ-SITE-123|REQ-SITE-105
- **Blocks**:
- **External ID**: rtmx-ai/REQ-MONO-031d

## Requirement

Self-hosted acquisition SHALL live as a tab on `/checkout`. `/license`
SHALL redirect to that tab. License issue/download behavior from SITE-105
SHALL remain available.

## Acceptance Criteria

1. [x] Self-hosted tab embeds issue + download chrome.
      Evidence: Playwright `SITE-126 AC1 Self-hosted tab embeds issue and download chrome`.
2. [x] `/license` → `/checkout` Self-hosted tab (302 or client redirect).
      Evidence: Playwright `SITE-126 AC2 /license redirects to the Self-hosted tab`.
3. [x] Pricing “Self-managed license” reaches the tab.
      Evidence: Playwright `SITE-126 AC3 Pricing Self-managed license reaches the Self-hosted tab`.
4. [x] Playwright covers redirect and download affordance.
      Evidence: Playwright covering title `self-hosted tab (SITE-126)`.

## Files to modify

- `src/pages/checkout.astro`
- `src/pages/license.astro` (redirect)
- `tests/e2e/checkout.spec.ts`, `tests/e2e/licensing.spec.ts`

## Test Strategy

- `tests/e2e/checkout.spec.ts` (`self-hosted tab (SITE-126)`)
- `tests/test_website.py::test_self_hosted_tab`

## Effort Estimate

0.5 weeks
