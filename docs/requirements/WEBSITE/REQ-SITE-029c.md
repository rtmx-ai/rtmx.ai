# REQ-SITE-029c: README links to blog post

## Status: COMPLETE
## Priority: HIGH
## Phase: 2

## Description

The rtmx repository README SHALL link to the Show HN backstory blog post
with the label "Read the backstory".

## Acceptance Criteria

1. [x] README includes the label Read the backstory
2. [x] README links that label to https://rtmx.ai/blog/show-hn-rtmx
3. [x] The README backstory path resolves to the live Show HN post
4. [x] Playwright title `README backstory link (SITE-029c)` covers the link

## Test Cases

- `tests/e2e/launch.spec.ts` — README backstory link (SITE-029c)
