# REQ-SITE-177: Soften absolute Sigstore supply-chain claim

## Status: COMPLETE
## Priority: MEDIUM
## Phase: 27
## Completed: 2026-12-25
## External ID: rtmx-ai/REQ-MONO-058s

## Description

Security/home supply-chain copy SHALL not claim all releases are Sigstore-signed unless universally true.

## Files

security.astro; Hero security card if present

## Acceptance Criteria

1. [x] Absolute “All releases…” softened or made accurate.
      Evidence: Playwright `security Sigstore claim is soft (SITE-177)`.
      `/security/` Signed Artifacts copy reads Release artifacts are signed with Sigstore where the release pipeline enables it.
      Home does not claim all releases are signed with Sigstore.

## Test Cases

- Playwright `security Sigstore claim is soft (SITE-177)`
