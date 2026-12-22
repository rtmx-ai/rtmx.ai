# REQ-SITE-187: Dashboard status overview

## Metadata
- **Status**: COMPLETE
- **Priority**: HIGH
- **External ID**: rtmx-sync/REQ-WEB-005

## Requirement

The authenticated `/dashboard` SHALL render the sync status overview:
aggregate COMPLETE/PARTIAL/MISSING counts and a phase breakdown.

## Acceptance Criteria

1. [x] Overview counts render from `/api/overview`.
2. [x] Empty overview shows a zeroed summary.
3. [x] Playwright covers the overview panel (`WEB-005`).
