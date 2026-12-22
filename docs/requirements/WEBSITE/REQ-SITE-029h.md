# REQ-SITE-029h: All media assets committed and rendering

## Status: COMPLETE
## Priority: HIGH
## Phase: 2

## Description

Show HN launch media assets SHALL be committed on public rtmx main and
SHALL render as images. The README GIFs SHALL render on the GitHub
repository page.

## Acceptance Criteria

1. [x] Public rtmx main commits the launch GIFs and screenshots under `docs/assets/`
2. [x] Each committed asset decodes as a GIF or PNG with nonzero dimensions
3. [x] The GitHub README renders the workflow, commands, and MCP setup GIFs
4. [x] Playwright title `All media assets committed and rendering (SITE-029h)` covers the launch set

## Test Cases

- `tests/e2e/launch.spec.ts` — All media assets committed and rendering (SITE-029h)
