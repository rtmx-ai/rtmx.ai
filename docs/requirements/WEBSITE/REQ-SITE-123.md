# REQ-SITE-123: Unified Purchase Hub Tabs + Common CTA

## Status: COMPLETE
## Completed: 2026-12-24

## Metadata
- **Category**: WEBSITE
- **Subcategory**: CHECKOUT
- **Priority**: P0
- **Phase**: 13
- **Status**: COMPLETE
- **Dependencies**: REQ-SITE-112
- **Blocks**: REQ-SITE-124|REQ-SITE-125|REQ-SITE-126
- **External ID**: rtmx-ai/REQ-MONO-031a

## Requirement

`/checkout` SHALL present Individual, Team, and Self-hosted as tabs within
one view and a single primary CTA whose behavior matches the active tab.

## Acceptance Criteria

1. [x] Tabs Individual | Team | Self-hosted with `data-testid` hooks.
      Evidence: Playwright `SITE-123 AC1 checkout shows Individual Team and Self-managed tabs`.
      Visible Self-hosted tab label is Self-managed; the tab id stays `self-hosted`.
2. [x] Exactly one primary submit/CTA control for acquisition.
      Evidence: Playwright `SITE-123 AC2 checkout has exactly one primary CTA`.
3. [x] CTA label reflects Stripe vs license download for the active tab.
      Evidence: Playwright `SITE-123 AC3 CTA label follows Stripe or license for the active tab`.
4. [x] Playwright: tab switch updates CTA (`tests/e2e/checkout.spec.ts`).
      Evidence: Playwright covering title `unified purchase hub (SITE-123)`.

## Out of Scope

- Org empty-state (SITE-124)
- Visibility toggle (SITE-127)

## Test Strategy

- `tests/e2e/checkout.spec.ts` (`unified purchase hub (SITE-123)`)
- `tests/test_website.py::test_unified_purchase_hub`

## Effort Estimate

0.5 weeks
