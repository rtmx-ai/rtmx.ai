# REQ-SITE-124: Collapsed Organization Create/Select UI

## Status: COMPLETE
## Completed: 2026-12-25

## Metadata
- **Category**: WEBSITE
- **Subcategory**: CHECKOUT
- **Priority**: P0
- **Phase**: 13
- **Status**: COMPLETE
- **Dependencies**: REQ-SITE-123|REQ-SITE-112
- **Blocks**: REQ-SITE-125
- **External ID**: rtmx-ai/REQ-MONO-031b

## Requirement

Checkout organization UI SHALL NOT show select and create as two always-on
parallel controls. Zero memberships → create-only. One or more → single
selector with create-as-option.

## Acceptance Criteria

1. [x] Zero orgs: no org `<select>`; Create organization + name field.
      Evidence: Playwright `SITE-124 AC1 zero orgs shows create-only without an org select`.
2. [x] ≥1 orgs: one selector; create available without a permanent second row.
      Evidence: Playwright `SITE-124 AC2 memberships show one selector with create as an option`.
3. [x] Creating an org selects it for the subsequent Checkout action.
      Evidence: Playwright `SITE-124 AC3 creating an org selects it for Checkout`.
4. [x] Playwright covers both branches.
      Evidence: Playwright covering title `collapsed org UI (SITE-124)`.

## Out of Scope

- Visibility public/private (SITE-127)
- Removing advanced API-key escape hatch (may stay collapsed)

## Test Strategy

- `tests/e2e/checkout.spec.ts` (`collapsed org UI (SITE-124)`)
- `tests/test_website.py::test_collapsed_org_ui`

## Effort Estimate

0.5 weeks
