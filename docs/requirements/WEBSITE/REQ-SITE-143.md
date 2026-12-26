# REQ-SITE-143: Unified Organizations Join-first account IA

## Status: COMPLETE
## Completed: 2026-12-26
## Priority: P0
## Phase: 19
## External ID: rtmx-ai/REQ-MONO-036b

## Description

`/account` SHALL expose a single **Organizations** tab that merges current
memberships, adoption recommendations (Join), and Prove with GitHub.
Standalone **Already on Sync** and **GitHub** tabs SHALL be removed. Join from
adoption MUST work without a linked GitHub identity.

## Acceptance Criteria

1. [x] Tab strip: Organizations, Connections, Billing link (Profile as today)
      Evidence: Playwright `SITE-143 AC1 tab strip is Profile, Organizations, Connections, and Billing`.
2. [x] No `data-tab="adoption"` / `data-tab="github"` top-level tabs
      Evidence: Playwright `SITE-143 AC2 no top-level adoption or GitHub tabs`.
3. [x] Sections: Your orgs → Join (adoption) → Prove with GitHub
      Evidence: Playwright `SITE-143 AC3 Organizations sections are Your orgs then Join then Prove with GitHub`.
4. [x] Join CTA does not redirect to GitHub link as a hard gate
      Evidence: Playwright `SITE-143 AC4 Join CTA works without linking GitHub`.
5. [x] Playwright covers IA + Join-without-GitHub
      Evidence: Playwright `SITE-143 AC5 Playwright covers Organizations IA and Join without GitHub` and covering title `unified Organizations Join-first (SITE-143)`.

## Dependencies

- REQ-SITE-142
- REQ-SITE-132
- REQ-SITE-133
- rtmx-ai/REQ-MONO-036b
- rtmx-ai/REQ-MONO-036c

## Test Cases

- Playwright `unified Organizations Join-first (SITE-143)`
- `tests/test_website.py::test_unified_organizations_join_first`
