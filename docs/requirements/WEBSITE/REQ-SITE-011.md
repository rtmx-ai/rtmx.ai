# REQ-SITE-011: Website shall clarify free open-source CLI vs paid RTMX Sync

## Status: COMPLETE
## Priority: HIGH
## Phase: 2
## Completed: 2026-12-24

## Description
Website shall clarify free open-source CLI vs paid RTMX Sync with updated timelines

## Acceptance Criteria
- [x] Pricing page shows clear free vs paid boundary; no stale dates
      Evidence: `tests/test_website.py::test_pricing_clarity`.
      `/pricing` states the Apache 2.0 CLI is free forever and private
      hosted Sync needs a Team trial or subscription. The page has no
      Q2 2025 dates. The Enterprise waitlist success copy no longer
      says visitors should wait for Sync to launch.

## Test Cases
- `tests/test_website.py::test_pricing_clarity`

## Dependencies
- REQ-SITE-003 (landing page)

## Notes
Pricing and landing copy name the free CLI and paid Sync boundary.
