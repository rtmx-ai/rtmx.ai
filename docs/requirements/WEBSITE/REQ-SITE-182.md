# REQ-SITE-182: CLI Reference describes Sync rooms and adapters

## Status: COMPLETE
## Priority: HIGH
## Phase: 27
## External ID: rtmx-ai/REQ-MONO-058x

## Description

CLI Reference SHALL describe `rtmx sync` as Sync rooms and tracker adapters, not GitHub/Jira only.

## Files

cli-reference.md

## Acceptance Criteria

1. [x] Integration/`rtmx sync` row or section mentions hosted/self-managed Sync rooms.
2. [x] Tracker adapters remain documented without erasing Sync.
3. [x] Playwright title `CLI Reference describes Sync rooms and adapters (SITE-182)` covers Sync rooms and adapters.

## Test Cases

- `tests/e2e/voice_058xy.spec.ts` — CLI Reference describes Sync rooms and adapters (SITE-182)
