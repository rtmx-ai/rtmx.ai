# REQ-SITE-127: Public/Private Visibility on Org Create

## Status: COMPLETE
## Completed: 2026-12-25

## Metadata
- **Category**: WEBSITE
- **Subcategory**: CHECKOUT
- **Priority**: P1
- **Phase**: 13
- **Status**: COMPLETE
- **Dependencies**: REQ-SITE-124|REQ-ONBOARD-008
- **Blocks**:
- **External ID**: rtmx-ai/REQ-MONO-031g

## Requirement

When creating an organization from `/checkout`, the user SHALL choose
Public or Private. Public SHALL be described as free for open-source
collaboration on managed Sync; Private as trial/paid.

## Acceptance Criteria

1. [x] Visibility control on create (default Private).
      Evidence: Playwright `SITE-127 AC1 visibility control defaults to Private`.
2. [x] Copy distinguishes public free vs private paid.
      Evidence: Playwright `SITE-127 AC2 visibility copy distinguishes public free vs private paid`.
3. [x] Create payload sends visibility to sync (ONBOARD-008).
      Evidence: Playwright `SITE-127 AC3 create payload sends visibility to sync`.
4. [x] Playwright covers control presence and default.
      Evidence: Playwright `visibility on create (SITE-127)`.

## Gate

REQ-BILLING-017 / MONO-031f is COMPLETE, so Public is enabled on org create.

## Effort Estimate

0.25 weeks

## Test Cases

- Playwright `visibility on create (SITE-127)`
- `tests/test_website.py::test_org_visibility_on_create`
