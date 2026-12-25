# REQ-SITE-179: Unify header vs sidebar Sync label

## Status: COMPLETE
## Priority: MEDIUM
## Phase: 27
## Completed: 2026-12-25
## External ID: rtmx-ai/REQ-MONO-058u

## Description

Header Sync and Starlight sidebar RTMX Sync SHALL use one chosen public label pattern.

## Files

HeaderNav; astro.config sidebar

## Acceptance Criteria

1. [x] Documented choice (Sync vs RTMX Sync) applied consistently in primary nav surfaces.
      Choice: primary nav uses the compact public label Sync, matching SITE-117.
      Evidence: Playwright `header and docs sidebar use Sync label (SITE-179)`.
      Header `nav-sync` and docs sidebar Product `/sync` both read Sync.

## Test Cases

- Playwright `header and docs sidebar use Sync label (SITE-179)`
