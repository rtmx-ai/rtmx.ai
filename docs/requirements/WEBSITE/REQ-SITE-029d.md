# REQ-SITE-029d: brew install rtmx-ai/tap/rtmx works on a clean machine

## Status: COMPLETE
## Priority: HIGH
## Phase: 2

## Description

A clean machine SHALL be able to install the published Homebrew formula
`rtmx-ai/tap/rtmx` and run the installed `rtmx` binary.

## Acceptance Criteria

1. [x] The Homebrew formula publishes a platform release tarball and sha256
2. [x] The downloaded tarball matches the formula sha256 and contains `rtmx`
3. [x] A clean-prefix extract of that tarball runs `rtmx version` for the formula version
4. [x] Playwright title `brew install rtmx-ai/tap/rtmx works on a clean machine (SITE-029d)` covers the install

## Test Cases

- `tests/e2e/launch.spec.ts` — brew install rtmx-ai/tap/rtmx works on a clean machine (SITE-029d)
