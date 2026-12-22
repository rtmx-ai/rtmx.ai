# REQ-SITE-194: CLI reference rtmx tui ships in the Go binary

## Status: NOT_STARTED
## Priority: HIGH
## Phase: 29
## External ID: rtmx-ai/REQ-MONO-086c

## Language rule

RTMX is a Go CLI. Product docs SHALL describe the Go binary, Go package layout, and Go API. Python MAY appear only as a supported user test language, PyPI CLI retirement or migration history, or the separate rtmx-sync Python server. Python SHALL NOT appear as the RTMX CLI install method, package layout, public API, or the only verification language.

## Description

The CLI reference `rtmx tui` section SHALL state that the TUI ships in the Go binary. It SHALL NOT require `rtmx[tui]` or `pip install rtmx[tui]`.

## Current defect

CLI reference still says Requires `rtmx[tui]` extra: `pip install rtmx[tui]`. The same page correctly says `rtmx migrate` is Python-to-Go only.

## Files

rtmx.ai/src/content/docs/docs/guides/cli-reference.md

## Acceptance Criteria

1. [ ] `rtmx tui` is documented as included in the Go binary.
2. [ ] The page does not say `pip install rtmx[tui]` or `Requires rtmx[tui] extra`.
3. [ ] Content or Playwright test covers the TUI section.

## Test Cases

- rtmx.ai/tests/e2e/docs_go_language.spec.ts — tui ships in Go binary (SITE-194)
