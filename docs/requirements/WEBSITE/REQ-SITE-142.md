# REQ-SITE-142: Membership provenance copy on Organizations

## Status: COMPLETE
## Completed: 2026-12-25
## Priority: P0
## Phase: 19
## External ID: rtmx-ai/REQ-MONO-036a

## Description

The Organizations surface on `/account` SHALL explain that joining a **public
Sync organization** requires only a signed-in RTMX account (no forge
membership), and that **Prove with GitHub** verifies GitHub organization
membership via linked OAuth (`read:org`).

## Acceptance Criteria

1. [x] Help text or section intro states Sync org ≠ necessarily a GitHub org
      Evidence: Playwright `SITE-142 AC1 provenance help states Sync org is not necessarily a GitHub org`.
2. [x] Join path labeled without requiring GitHub
      Evidence: Playwright `SITE-142 AC2 Join path labeled without requiring GitHub`.
3. [x] Prove with GitHub labeled as membership verification
      Evidence: Playwright `SITE-142 AC3 Prove with GitHub labeled as membership verification`.
4. [x] E2E or content test asserts both provenance phrases
      Evidence: Playwright `SITE-142 AC4 E2E asserts both provenance phrases` and covering title `membership provenance copy (SITE-142)`.

## Dependencies

- REQ-SITE-132
- REQ-SITE-133
- rtmx-ai/REQ-MONO-036a

## Test Cases

- Playwright `membership provenance copy (SITE-142)`
- `tests/test_website.py::test_membership_provenance_copy`
