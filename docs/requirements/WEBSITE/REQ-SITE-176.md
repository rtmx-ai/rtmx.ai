# REQ-SITE-176: Footer contact-sales label

## Status: COMPLETE
## Priority: MEDIUM
## Phase: 27
## Completed: 2026-12-25
## External ID: rtmx-ai/REQ-MONO-058r

## Description

Footer control that routes to /contact SHALL read Contact sales (not a mailto-looking sales@ label unless it is mailto).

## Files

ProductFooter / sync.astro footer links

## Acceptance Criteria

1. [x] Label matches destination (/contact vs mailto).
      Evidence: Playwright `footer Contact sales goes to /contact (SITE-176)`.
      Product footer, security footer, and enterprise footer all read Contact sales and link to `/contact`. The enterprise footer no longer shows a mailto-looking `sales@` label for a `/contact` destination.

## Test Cases

- Playwright `footer Contact sales goes to /contact (SITE-176)`
