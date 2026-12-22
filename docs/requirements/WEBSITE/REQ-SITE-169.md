# REQ-SITE-169: About page OSS vs commercial Sync carve-out

## Status: COMPLETE
## Priority: HIGH
## Phase: 27
## External ID: rtmx-ai/REQ-MONO-058k

## Description

About SHALL state Apache-2.0 CLI vs commercial managed Sync (aligned with Terms).

## Files

rtmx.ai/src/pages/about.astro

## Acceptance Criteria

1. [x] OSS claim scoped to the rtmx CLI (or explicitly carved).
2. [x] Managed Sync mentioned as commercial service.
3. [x] Playwright title `About page OSS vs commercial Sync carve-out (SITE-169)` covers the carve-out.

## Test Cases

- `tests/e2e/voice_058h_n.spec.ts` — About page OSS vs commercial Sync carve-out (SITE-169)
