# REQ-SITE-029g: Blog post published and accessible

## Status: COMPLETE
## Priority: HIGH
## Phase: 2

## Description

The Show HN companion blog post SHALL be published in the site content
tree and SHALL be accessible on the live site.

## Acceptance Criteria

1. [x] The content tree contains `show-hn-rtmx.md` with the Show HN title
2. [x] `https://rtmx.ai/docs/blog/show-hn-rtmx/` returns the live post
3. [x] `https://rtmx.ai/blog/show-hn-rtmx/` resolves to the canonical post
4. [x] Playwright title `Blog post published and accessible (SITE-029g)` covers the live path

## Test Cases

- `tests/e2e/launch.spec.ts` — Blog post published and accessible (SITE-029g)
