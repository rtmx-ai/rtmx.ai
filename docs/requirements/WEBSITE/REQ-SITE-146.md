# REQ-SITE-146: Muted Team upgrade and self-host CTAs on billing manage

## Status: COMPLETE
## Priority: P0
## Phase: 19
## Completed: 2026-12-24
## External ID: rtmx-ai/REQ-MONO-037c

## Description

On `/billing/manage`, show muted but visible CTAs to **Upgrade to Team**
(`/checkout?tab=team` or org-aware Team checkout) when not already Team-paid
for the selected org, and **Self-managed license**
(`/checkout?tab=self-hosted`). Current plan summary remains the visual primary.

## Acceptance Criteria

- [x] Upgrade CTA visible for free / public_org / non-Team viewers
      Evidence: Playwright `SITE-146 AC1 Upgrade CTA is visible for free public_org and non-Team viewers`.
- [x] Upgrade CTA hidden or disabled when selected org is Team-active
      Evidence: Playwright `SITE-146 AC2 Upgrade CTA is hidden when the selected org is Team-active`.
- [x] Self-host CTA always visible, muted
      Evidence: Playwright `SITE-146 AC3 self-host CTA stays visible and muted on Team and free paths`.
- [x] Neither CTA uses primary-button styling above the plan card
      Evidence: Playwright `SITE-146 AC4 neither CTA uses primary-button styling above the plan card`.
- [x] Playwright asserts presence/absence rules
      Evidence: Playwright covering title `muted billing CTAs (SITE-146)`.

## Test Cases

- `tests/e2e/billing.spec.ts` (`muted billing CTAs (SITE-146)`)
- `tests/test_website.py::test_muted_billing_ctas`

## Dependencies

- REQ-SITE-145
- REQ-SITE-123
- rtmx-ai/REQ-MONO-037c
