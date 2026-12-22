# REQ-SITE-190: Dashboard live agent activity

## Metadata
- **Status**: COMPLETE
- **Priority**: HIGH
- **External ID**: rtmx-sync/REQ-RT-005

## Requirement

The authenticated `/dashboard` backlog SHALL show active agent identity
and live status transitions without a full page reload.

## Acceptance Criteria

1. [x] A claim event shows agent identity on the backlog row.
2. [x] `rtm_changed` updates backlog status live without reload.
3. [x] Playwright covers live backlog activity (`RT-005`).
