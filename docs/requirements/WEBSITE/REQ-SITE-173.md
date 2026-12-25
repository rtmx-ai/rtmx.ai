# REQ-SITE-173: Collapse dual home hero ledes

## Status: COMPLETE
## Priority: MEDIUM
## Phase: 27
## Completed: 2026-12-25
## External ID: rtmx-ai/REQ-MONO-058o

## Description

Home SHALL have one primary Sync lede (merge or drop competing subtitle/hero-ucp).

## Files

rtmx.ai/src/components/Hero.astro

## Acceptance Criteria

1. [x] One short supporting sentence under the brand/headline in the first viewport story.
      Evidence: Playwright `home has one Sync lede (SITE-173)`.
      Hero lede is one sentence: RTMX Sync is the live room where humans and agents claim work; the open-source rtmx CLI is how you enter.
2. [x] No two near-duplicate Sync explanations stacked.
      Evidence: Playwright `home has one Sync lede (SITE-173)`.
      First viewport has one hero-lede, no `.hero-ucp`, and the old two-sentence Sync explanation is gone.

## Test Cases

- Playwright `home has one Sync lede (SITE-173)`
