# REQ-SITE-029a: rtmx repo README rewritten as a landing page

## Status: COMPLETE
## Priority: HIGH
## Phase: 2

## Description

The rtmx repository README SHALL read as a landing page: hero GIF, pitch,
install path, and feature summary. It SHALL frame the CLI as the open source
Sync client and link to https://rtmx.ai/sync.

## Acceptance Criteria

1. [x] README embeds the workflow hero GIF at `docs/assets/rtmx-workflow.gif`
2. [x] README pitch names RTMX Sync and frames the CLI as the open source client
3. [x] README documents `brew install rtmx-ai/tap/rtmx`
4. [x] README includes a What It Does feature summary
5. [x] README links to https://rtmx.ai/sync
6. [x] Playwright title `rtmx README landing page (SITE-029a)` covers the landing page

## Test Cases

- `tests/e2e/launch.spec.ts` — rtmx README landing page (SITE-029a)
