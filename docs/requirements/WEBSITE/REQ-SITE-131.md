# REQ-SITE-131: Free Individual Public-Org Affiliation

## Status: COMPLETE
## Completed: 2026-12-25

## Metadata
- **Category**: WEBSITE
- **Subcategory**: CHECKOUT
- **Priority**: P0
- **Phase**: 14
- **Status**: COMPLETE
- **Dependencies**: REQ-SITE-130|REQ-SITE-127
- **Blocks**:
- **External ID**: rtmx-ai/REQ-MONO-032c

## Requirement

Free Individual path SHALL let a signed-in account affiliate with **public**
organizations (open-source collaboration) without Team Checkout. The site
SHALL refuse that free path for **private** orgs.

## Acceptance Criteria

1. [x] UI to select/join a public org (or equivalent) from Individual.
      Evidence: Playwright `SITE-131 AC1 Individual shows public org select`.
2. [x] Private org targets rejected for free Individual.
      Evidence: Playwright `SITE-131 AC2 private org targets rejected for free Individual`.
3. [x] Playwright covers allow/deny.
      Evidence: Playwright `public affiliate (SITE-131)`.

## Effort Estimate

0.75 weeks

## Test Cases

- Playwright `public affiliate (SITE-131)`
- `tests/test_website.py::test_public_affiliate`
