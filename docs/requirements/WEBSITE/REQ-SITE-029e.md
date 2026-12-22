# REQ-SITE-029e: A tagged release exists matching the post version

## Status: COMPLETE
## Priority: HIGH
## Phase: 2

## Description

A tagged rtmx release SHALL exist for the Show HN post. The post sends
readers to GitHub releases and `brew install rtmx-ai/tap/rtmx`, so the
latest release tag SHALL match the Homebrew formula version.

## Acceptance Criteria

1. [x] GitHub latest release resolves to a `vMAJOR.MINOR.PATCH` tag
2. [x] The Show HN post links to `https://github.com/rtmx-ai/rtmx/releases`
3. [x] The latest release tag matches the Homebrew formula version named by the post install path
4. [x] Playwright title `A tagged release exists matching the post version (SITE-029e)` covers the match

## Test Cases

- `tests/e2e/launch.spec.ts` — A tagged release exists matching the post version (SITE-029e)
