# REQ-SITE-193: Architecture documents the Go implementation

## Status: NOT_STARTED
## Priority: HIGH
## Phase: 29
## External ID: rtmx-ai/REQ-MONO-086b

## Language rule

RTMX is a Go CLI. Product docs SHALL describe the Go binary, Go package layout, and Go API. Python MAY appear only as a supported user test language, PyPI CLI retirement or migration history, or the separate rtmx-sync Python server. Python SHALL NOT appear as the RTMX CLI install method, package layout, public API, or the only verification language.

## Description

`/docs/reference/architecture` SHALL document Go types, the Go module layout (`cmd/rtmx`, `internal/`, `pkg/rtmx`), and Go extension points. It SHALL NOT present Python dataclasses, `src/rtmx/`, Click `cli/main.py`, or `from rtmx.cli.status` as the product architecture. The mermaid core MAY keep `RTM Core (Go)`.

## Current defect

Architecture still documents Python dataclasses, `src/rtmx/`, Click, the pytest plugin, and `from rtmx.cli.status`. Mermaid core already says `RTM Core (Go)`.

## Files

rtmx.ai/src/content/docs/docs/reference/architecture.md

## Acceptance Criteria

1. [ ] Core components use Go types such as `database.Database` / `database.Requirement`, not Python dataclasses.
2. [ ] Module structure matches the Go tree, not `src/rtmx/` or Click.
3. [ ] Extension-point examples are Go or CLI, not `class CustomAdapter` over `RTMDatabase`.
4. [ ] Playwright or content test asserts Go layout and absence of `src/rtmx/` and `from rtmx.cli.status`.

## Test Cases

- rtmx.ai/tests/e2e/docs_go_language.spec.ts — architecture documents Go (SITE-193)
