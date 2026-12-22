# REQ-SITE-192: /docs/ Quick Start installs the Go binary

## Status: NOT_STARTED
## Priority: P0
## Phase: 29
## External ID: rtmx-ai/REQ-MONO-086a

## Language rule

RTMX is a Go CLI. Product docs SHALL describe the Go binary, Go package layout, and Go API. Python MAY appear only as a supported user test language, PyPI CLI retirement or migration history, or the separate rtmx-sync Python server. Python SHALL NOT appear as the RTMX CLI install method, package layout, public API, or the only verification language.

## Description

`/docs/` SHALL show the current Go release badge and a Quick Start that installs the Go `rtmx` binary. The page SHALL NOT use `pip install rtmx` or badge `v0.0.5`.

## Current defect

Live `/docs/` still shows badge `v0.0.5` and Quick Start `pip install rtmx`.

## Files

rtmx.ai/src/content/docs/docs/index.mdx; live https://rtmx.ai/docs/

## Acceptance Criteria

1. [ ] Badge is the current Go release, not `v0.0.5`.
2. [ ] Quick Start installs the Go binary (Homebrew, Scoop, install script, or GitHub release), not `pip install rtmx`.
3. [ ] Playwright or content test asserts the live or built `/docs/` Quick Start and badge.

## Test Cases

- rtmx.ai/tests/e2e/docs_go_language.spec.ts — docs index installs Go binary (SITE-192)
