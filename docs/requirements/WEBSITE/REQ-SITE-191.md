# REQ-SITE-191: Dashboard WebSocket auto-reconnect

## Metadata
- **Status**: COMPLETE
- **Priority**: MEDIUM
- **External ID**: rtmx-sync/REQ-RT-006

## Requirement

The authenticated `/dashboard` WebSocket client SHALL auto-reconnect
after disconnect with bounded backoff and resync the overview.

## Acceptance Criteria

1. [x] Client reconnects within 5 seconds after disconnect.
2. [x] Reconnect resyncs overview state.
3. [x] Playwright covers disconnect then reconnect (`RT-006`).
