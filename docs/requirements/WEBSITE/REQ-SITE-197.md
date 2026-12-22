# REQ-SITE-197: Draft Show HN notes do not keep the Python CLI available

## Status: NOT_STARTED
## Priority: MEDIUM
## Phase: 29
## External ID: rtmx-ai/REQ-MONO-086f

## Language rule

RTMX is a Go CLI. Product docs SHALL describe the Go binary, Go package layout, and Go API. Python MAY appear only as a supported user test language, PyPI CLI retirement or migration history, or the separate rtmx-sync Python server. Python SHALL NOT appear as the RTMX CLI install method, package layout, public API, or the only verification language.

## Description

Unpublished draft `rtmx.ai/docs/show-hn-v0.1.0.md` SHALL NOT say the Python CLI is still available. The live Show HN post is already Go and is out of this child except as the target voice.

## Current defect

Draft FAQ still says `Python CLI still available but deprecated.` Live Show HN post already describes the Go client.

## Files

rtmx.ai/docs/show-hn-v0.1.0.md

## Acceptance Criteria

1. [ ] Draft FAQ does not say `Python CLI still available but deprecated`.
2. [ ] If the draft remains, Go binary notes stay and Python appears only as retirement history or a user test language.
3. [ ] Content assertion covers the draft file.

## Test Cases

- rtmx.ai/tests/e2e/docs_go_language.spec.ts — draft Show HN retires Python CLI (SITE-197)
