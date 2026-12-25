# REQ-SITE-128: Pricing Copy for Public Free vs Private Paid

## Status: COMPLETE
## Completed: 2026-12-25

## Metadata
- **Category**: WEBSITE
- **Subcategory**: MARKETING
- **Priority**: P1
- **Phase**: 13
- **Status**: COMPLETE
- **Dependencies**: REQ-SITE-127|REQ-SITE-121
- **Blocks**:
- **External ID**: rtmx-ai/REQ-MONO-031g

## Requirement

`/pricing` (and checkout helper copy) SHALL state that public organizations
for open-source collaboration on managed Sync are free, and that private
hosted Sync requires a Team trial or subscription. Copy SHALL NOT claim
SLAs or E2E defaults forbidden by SITE-121 / MONO-030.

## Acceptance Criteria

1. [x] Pricing mentions public/OSS free collaboration.
      Evidence: Playwright `SITE-128 AC1 Pricing mentions public OSS free collaboration`.
2. [x] Pricing states private hosted Sync is paid/trial.
      Evidence: Playwright `SITE-128 AC2 Pricing states private hosted Sync is paid or trial`.
3. [x] legal_claims / pricing Playwright still green (no SLA/E2E regressions).
      Evidence: Playwright `SITE-128 AC3 pricing keeps SITE-121 SLA and E2E limits`.
4. [x] Ship only after BILLING-017 is COMPLETE (same gate as SITE-127).
      Evidence: REQ-BILLING-017 and REQ-MONO-031f are COMPLETE; Playwright `SITE-128 AC4 public OSS pricing is shipped after BILLING-017`.

## Effort Estimate

0.25 weeks

## Test Cases

- Playwright `OSS pricing copy (SITE-128)`
- `tests/test_website.py::test_oss_pricing_copy`
