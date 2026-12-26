# REQ-SITE-023: Competitive comparison content

## Status: COMPLETE
## Completed: 2026-12-26
## Priority: MEDIUM
## Phase: 2

## Description

Website shall include competitive comparison content vs specific tools.
`/docs/guides/compare` positions RTMX against Jira, Linear, and GitHub
Projects and keeps a summary table. Home comparison copy on `/` is
supporting category positioning, not a substitute for this page.

## Acceptance Criteria

1. [x] Comparison page exists.
      Evidence: Playwright `SITE-023 AC1 comparison page exists`.
2. [x] Compare page positions RTMX vs Jira, Linear, and GitHub Projects.
      Evidence: Playwright `SITE-023 AC2 compare page positions Jira Linear GitHub Projects`.
3. [x] Summary table names Jira, Linear, and GitHub Projects.
      Evidence: Playwright `SITE-023 AC3 summary table names Jira Linear GitHub Projects`.
4. [x] Playwright covers the competitive comparison page.
      Evidence: Playwright covering title `competitive comparison (SITE-023)`.

## Dependencies

- REQ-SITE-003

## Test Cases

- Playwright `competitive comparison (SITE-023)`
- `tests/test_website.py::test_competitive_comparison`
