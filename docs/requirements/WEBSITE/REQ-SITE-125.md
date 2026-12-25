# REQ-SITE-125: Individual Tab Personal Org Path

## Status: COMPLETE
## Completed: 2026-12-25

## Metadata
- **Category**: WEBSITE
- **Subcategory**: CHECKOUT
- **Priority**: P0
- **Phase**: 13
- **Status**: COMPLETE
- **Dependencies**: REQ-SITE-124
- **Blocks**:
- **External ID**: rtmx-ai/REQ-MONO-031c
- **Superseded by**: REQ-SITE-129|REQ-SITE-130|REQ-SITE-131 (MONO-032)

## Requirement

Individual tab SHALL start hosted Team Checkout at quantity 1 against a
personal organization (created if the user has none suitable), without
requiring the Team org picker flow.

> **Historical.** Transitional personal-org path. Forward: account-centric
> Individual (SITE-129–131).

## Acceptance Criteria

1. [x] Spec records SITE-125 as Historical and superseded by SITE-129, SITE-130, and SITE-131.
      Evidence: `docs/requirements/WEBSITE/REQ-SITE-125.md` and Playwright `SITE-125 AC1 Individual tab is the superseded account-first path`.
2. [x] Current Individual tab does not create or reuse a personal org.
      Evidence: Playwright `SITE-125 AC2 Individual does not create or reuse a personal org`.
3. [x] Current Individual tab does not start Team Checkout at quantity 1.
      Evidence: Playwright `SITE-125 AC3 Individual does not start Team quantity-1 Checkout`.
4. [x] Playwright covers the superseded Individual path.
      Evidence: Playwright covering title `individual path (SITE-125)`.

## Test Strategy

- `tests/e2e/checkout.spec.ts` (`individual path (SITE-125)`)
- `tests/test_website.py::test_individual_path`

## Effort Estimate

0.5 weeks
