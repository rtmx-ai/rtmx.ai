# REQ-SITE-144: Connections vault copy (not forge adapters)

## Status: COMPLETE
## Completed: 2026-12-26
## Priority: MEDIUM
## Phase: 19
## External ID: rtmx-ai/REQ-MONO-036d
## Superseded by: REQ-SITE-155|REQ-SITE-156|REQ-SITE-157 (MONO-038)

## Description

`/account` Connections SHALL present vaulted project-management OAuth and
SHALL distinguish Connections from Organizations forge prove.

> **Historical.** The Asana-only Connect CTA constraint applied until
> MONO-038. Forward: Connect Jira, Monday, GitLab, and GitHub Issues are
> shipped Connections providers (SITE-155–157 / MONO-038b–e).

## Acceptance Criteria

1. [x] Connections intro still describes vaulted project-tool OAuth.
      Evidence: Playwright `SITE-144 AC1 Connections intro describes vaulted project-tool OAuth`.
2. [x] Connections copy distinguishes Organizations forge prove.
      Evidence: Playwright `SITE-144 AC2 Connections copy distinguishes Organizations forge prove`.
3. [x] Spec records the Asana-only Connect CTA constraint as Historical and superseded.
      Evidence: `docs/requirements/WEBSITE/REQ-SITE-144.md` and Playwright `SITE-144 AC3 Asana-only Connect CTAs are superseded by later providers`.
4. [x] Playwright covers vault copy and current provider CTAs.
      Evidence: Playwright `SITE-144 AC4 Playwright covers vault copy and current provider CTAs` and covering title `Connections vault-only copy (SITE-144)`.

## Dependencies

- REQ-SITE-143
- rtmx-ai/REQ-MONO-036d
- saas-connections (MONO-026) Asana vault

## Test Cases

- Playwright `Connections vault-only copy (SITE-144)`
- `tests/test_website.py::test_connections_vault_copy`
