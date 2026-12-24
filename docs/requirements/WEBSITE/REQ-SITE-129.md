# REQ-SITE-129: Individual Account-First Copy

## Status: COMPLETE
## Completed: 2026-12-24

## Metadata
- **Category**: WEBSITE
- **Subcategory**: CHECKOUT
- **Priority**: P0
- **Phase**: 14
- **Status**: COMPLETE
- **Dependencies**: REQ-SITE-123
- **Blocks**: REQ-SITE-130
- **External ID**: rtmx-ai/REQ-MONO-032a

## Requirement

Individual tab SHALL describe Sync access for a signed-in RTMX account
collaborating with others — not seat quantity or personal-org provisioning.

## Acceptance Criteria

1. [x] No seat-locked / “1 seat” Individual chrome.
      Evidence: Playwright `SITE-129 AC1 Individual tab has no seat-locked chrome`.
2. [x] Account-oriented lede and CTA.
      Evidence: Playwright `SITE-129 AC2 Individual lede and CTA are account-oriented`.
3. [x] Playwright asserts copy.
      Evidence: Playwright covering title `individual account copy (SITE-129)`.

## Test Strategy

- `tests/e2e/checkout.spec.ts` (`individual account copy (SITE-129)`)
- `tests/test_website.py::test_individual_account_copy`

## Effort Estimate

0.25 weeks
