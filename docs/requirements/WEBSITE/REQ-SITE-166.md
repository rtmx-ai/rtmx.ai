# REQ-SITE-166: Standardize deploy-mode vocabulary

## Status: COMPLETE
## Priority: HIGH
## Phase: 27
## External ID: rtmx-ai/REQ-MONO-058h

## Description

Marketing and app CTAs SHALL prefer managed Sync / self-managed / air-gapped, with On-Prem/Self-hosted mapped as synonyms once.

## Files

pricing.astro; checkout.astro; sync.astro; billing/manage.astro; enterprise.astro; docs for-enterprise

## Acceptance Criteria

1. [x] Glossary line or consistent triad on Pricing (and mirrored on checkout/billing).
2. [x] “Deploy locally / self-hosted” on billing manage becomes Self-managed (or dual-label).
3. [x] Enterprise/docs tables use the same three mode names.
4. [x] Playwright title `Standardize deploy-mode vocabulary (SITE-166)` covers the deploy-mode triad.

## Test Cases

- `tests/e2e/voice_058h_n.spec.ts` — Standardize deploy-mode vocabulary (SITE-166)
