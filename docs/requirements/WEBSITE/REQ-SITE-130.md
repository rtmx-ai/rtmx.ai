# REQ-SITE-130: Individual Without Personal-Org Auto-Create

## Status: COMPLETE
## Completed: 2026-12-25

## Metadata
- **Category**: WEBSITE
- **Subcategory**: CHECKOUT
- **Priority**: P0
- **Phase**: 14
- **Status**: COMPLETE
- **Dependencies**: REQ-SITE-129|REQ-SITE-125
- **Blocks**: REQ-SITE-131
- **External ID**: rtmx-ai/REQ-MONO-032b

## Requirement

Individual tab SHALL NOT create or reuse a personal organization for
Checkout. SITE-125 personal-org behavior is superseded.

## Acceptance Criteria

1. [x] No `ensurePersonalOrg` / Personal-named org create on Individual.
      Evidence: Playwright `SITE-130 AC1 Individual does not create a Personal-named org`.
2. [x] Individual does not default to Team Checkout quantity 1.
      Evidence: Playwright `SITE-130 AC2 Individual does not default to Team Checkout quantity 1`.
3. [x] Playwright: entering Individual does not POST personal org.
      Evidence: Playwright `SITE-130 AC3 entering Individual does not POST a personal org`.

## Test Strategy

- `tests/e2e/checkout.spec.ts` (`no personal org (SITE-130)`)
- `tests/test_website.py::test_no_personal_org`

## Effort Estimate

0.5 weeks
