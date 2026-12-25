# REQ-SITE-002: All CLI commands shall be documented on website

## Status: COMPLETE
## Priority: HIGH
## Phase: 1
## Completed: 2026-12-25

## Description
All CLI commands shall be documented on website

## Acceptance Criteria
- [x] Every current top-level CLI command is documented on the website CLI reference
      Evidence: `tests/test_website.py::test_cli_docs` and Playwright `SITE-002 AC1 CLI reference documents every current top-level command`.
      `/docs/guides/cli-reference/` lists every command from `rtmx --help`. The earlier target of 17 commands is stale.

## Test Cases
- `tests/test_website.py::test_cli_docs`
- Playwright `SITE-002 AC1 CLI reference documents every current top-level command`

## Dependencies
- REQ-SITE-001 (Astro framework)

## Notes
The CLI reference keeps the common-path tables and adds a complete inventory of the current Go CLI top-level commands. Closeout follows `rtmx --help` rather than the historical 17-command count.
