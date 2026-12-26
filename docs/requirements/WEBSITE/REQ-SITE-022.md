# REQ-SITE-022: Website shall link to community channels

## Status: COMPLETE
## Completed: 2026-12-26
## Priority: LOW
## Phase: 2

## Description

Website shall link to community channels for user support and engagement.
The shipped channels are GitHub Issues, Releases, and `dev@rtmx.ai`.
Home, pricing, about, and roadmap footers expose those links. The docs
sidebar Community group lists Issues and Releases. Historical notes
mentioned GitHub Discussions or Discord; those are not the shipped IA.

## Acceptance Criteria

1. [x] Home footer shows community links.
      Evidence: Playwright `SITE-022 AC1 home footer shows community links`.
2. [x] Docs sidebar Community lists Issues and Releases.
      Evidence: Playwright `SITE-022 AC2 docs sidebar Community lists Issues and Releases`.
3. [x] Playwright covers community links on home, pricing, and docs.
      Evidence: Playwright covering title `community links (SITE-022)`.

## Dependencies

- REQ-SITE-001

## Test Cases

- Playwright `community links (SITE-022)`
- `tests/test_website.py::test_community_links`
