# REQ-SITE-181: Align docs title rewrite with Sync thesis

## Status: COMPLETE
## Completed: 2026-12-26
## Priority: LOW
## Phase: 27
## External ID: rtmx-ai/REQ-MONO-058w

## Description

Starlight title rewrite shall not fight the Sync-first site description.
The head script injects RTMX Sync into tab titles and does not rewrite
titles to Intent for AI. The rewrite regex uses word boundaries; the
Starlight head script is a template literal, so those boundaries must be
escaped.

## Acceptance Criteria

1. [x] Docs titles are Sync-aligned and omit Intent for AI.
      Evidence: Playwright `SITE-181 AC1 docs titles are Sync-aligned`.
2. [x] Home title is Sync-aligned.
      Evidence: Playwright `SITE-181 AC2 home title is Sync-aligned`.
3. [x] Title rewrite uses word boundaries and omits Intent for AI.
      Evidence: Playwright `SITE-181 AC3 title rewrite uses word boundaries and omits Intent for AI`.
4. [x] Playwright covers the docs title rewrite.
      Evidence: Playwright covering title `docs title rewrite (SITE-181)`.

## Dependencies

- REQ-MONO-058w

## Test Cases

- Playwright `docs title rewrite (SITE-181)`
- `tests/test_website.py::test_docs_title_rewrite`
