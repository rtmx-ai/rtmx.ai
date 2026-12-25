# REQ-SITE-132: Multi-org and GitHub affiliation UX

## Status: COMPLETE
## Completed: 2026-12-25
## Priority: HIGH
## Phase: 15
## External ID: rtmx-ai/REQ-MONO-033e

## Description

Account (and Individual free path) SHALL show GitHub organization candidates
when GitHub is linked, allow affiliating with multiple public Sync orgs, and
list all current memberships for switching.

## Acceptance Criteria

1. [x] GitHub candidates rendered when API returns orgs.
      Evidence: Playwright `SITE-132 AC1 GitHub candidates rendered when API returns orgs`.
2. [x] User can affiliate with ≥2 public orgs without Team Checkout.
      Evidence: Playwright `SITE-132 AC2 affiliate with two public orgs without Team Checkout`.
3. [x] Membership list shows all orgs; active org selectable.
      Evidence: Playwright `SITE-132 AC3 membership list shows all orgs and active org is selectable`.
4. [x] Private free-path refusal from SITE-131 preserved.
      Evidence: Playwright `SITE-132 AC4 Individual still refuses private org targets`.
5. [x] Playwright coverage in `tests/e2e/account.spec.ts` or new `orgs.spec.ts`.
      Evidence: Playwright `multi org github affiliate (SITE-132)`.

## Dependencies

- REQ-SITE-131
- rtmx-sync ONBOARD-009/010/011

## Test Cases

- Playwright `multi org github affiliate (SITE-132)`
- `tests/test_website.py::test_multi_org_github_affiliate`
