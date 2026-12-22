# REQ-SITE-188: Dashboard backlog view

## Metadata
- **Status**: COMPLETE
- **Priority**: HIGH
- **External ID**: rtmx-sync/REQ-WEB-006

## Requirement

The authenticated `/dashboard` SHALL render the sync backlog: incomplete
requirements, blocked vs unblocked distinction, and req_id on select.

## Acceptance Criteria

1. [x] Backlog distinguishes blocked items.
2. [x] Selecting a row exposes req_id.
3. [x] Empty backlog renders an idle state.
4. [x] Playwright covers the backlog panel (`WEB-006`).
