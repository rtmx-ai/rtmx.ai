# REQ-SITE-196: Site verify and from-tests docs are multi-language

## Status: NOT_STARTED
## Priority: HIGH
## Phase: 29
## External ID: rtmx-ai/REQ-MONO-086e

## Language rule

RTMX is a Go CLI. Product docs SHALL describe the Go binary, Go package layout, and Go API. Python MAY appear only as a supported user test language, PyPI CLI retirement or migration history, or the separate rtmx-sync Python server. Python SHALL NOT appear as the RTMX CLI install method, package layout, public API, or the only verification language.

## Description

Site lifecycle, quickstart, configuration, and patterns SHALL describe `rtmx verify` and `rtmx from-tests` as multi-language. Pytest MAY remain one example when the page does not claim RTMX is Python-only. Configuration MAY keep a pytest subsection as one language integration.

## Current defect

Patterns still says verify runs all tests with `@pytest.mark.req()` markers. Lifecycle and quickstart use pytest examples. CLI reference already says from-tests is multi-language.

## Files

rtmx.ai/src/content/docs/docs/reference/lifecycle.md; quickstart.md; guides/configuration.md; guides/patterns.md

## Acceptance Criteria

1. [ ] Patterns verify description is not limited to `@pytest.mark.req()` tests.
2. [ ] Lifecycle and quickstart may keep a pytest marker example if they also point to the language matrix or another language.
3. [ ] Configuration may document pytest keys as one language integration, not as the RTMX runtime.
4. [ ] Content test asserts patterns no longer say verify runs only `@pytest.mark.req()` tests.

## Test Cases

- rtmx.ai/tests/e2e/docs_go_language.spec.ts — verify and from-tests are multi-language (SITE-196)
