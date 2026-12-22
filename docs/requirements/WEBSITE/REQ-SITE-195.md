# REQ-SITE-195: Patterns and whitepapers install the Go binary

## Status: NOT_STARTED
## Priority: HIGH
## Phase: 29
## External ID: rtmx-ai/REQ-MONO-086d

## Language rule

RTMX is a Go CLI. Product docs SHALL describe the Go binary, Go package layout, and Go API. Python MAY appear only as a supported user test language, PyPI CLI retirement or migration history, or the separate rtmx-sync Python server. Python SHALL NOT appear as the RTMX CLI install method, package layout, public API, or the only verification language.

## Description

The patterns guide, `whitepapers/rtmx-101.typ`, `whitepapers/patterns.typ`, and the published PDFs `/whitepapers/rtmx-101.pdf` and `/whitepapers/patterns.pdf` SHALL install RTMX as the Go binary. They SHALL NOT use `pip install rtmx` or the Python `RTMDatabase` API as the product API.

## Current defect

Patterns CI uses `pip install rtmx`; agent anti-pattern uses `RTMDatabase.load`. Both Typst sources and live PDFs still say `pip install rtmx`.

## Files

rtmx.ai/src/content/docs/docs/guides/patterns.md; rtmx.ai/whitepapers/rtmx-101.typ; rtmx.ai/whitepapers/patterns.typ; rtmx.ai/public/whitepapers/*.pdf

## Acceptance Criteria

1. [ ] Patterns CI install uses the Go binary, not `pip install rtmx`.
2. [ ] Agent anti-pattern example does not call `RTMDatabase.load` as the product API.
3. [ ] rtmx-101 and patterns Typst sources and published PDFs do not say `pip install rtmx`.
4. [ ] Content or PDF text assertion covers the guide and both PDFs.

## Test Cases

- rtmx.ai/tests/e2e/docs_go_language.spec.ts — patterns and whitepapers install Go (SITE-195)
