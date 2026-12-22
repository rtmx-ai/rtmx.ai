# REQ-SITE-189: Dashboard live updates without reload

## Metadata
- **Status**: COMPLETE
- **Priority**: HIGH
- **External ID**: rtmx-sync/REQ-RT-004

## Requirement

The authenticated `/dashboard` SHALL refresh overview counts from sync
events without a full page reload, and SHALL show a reconnecting state
when the socket drops.

## Acceptance Criteria

1. [x] A sync event refreshes overview DOM without reload.
2. [x] An unexpected socket drop shows reconnecting.
3. [x] Playwright covers live overview updates (`RT-004`).
