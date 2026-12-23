# REQ-SITE-158: Account copy for vault-backed GitHub sync

## Status: COMPLETE
## Priority: HIGH
## Phase: 23
## External ID: rtmx-ai/REQ-MONO-046d

## Description

`/account` Connections help SHALL note that after Connect GitHub Issues,
`rtmx sync --service github` can use the vault when `GITHUB_TOKEN` is unset.

## Acceptance Criteria

- [x] Help text on Connections panel updated
- [x] Prove-with-GitHub remains distinguished as org affiliation
- [x] Playwright title `connections vault sync copy (SITE-158)` covers the Connections help and Prove-with-GitHub distinction

## Test Cases

- `tests/e2e/account.spec.ts` — connections vault sync copy (SITE-158)
