# REQ-SITE-027: Blog section shall appear in site navigation

## Status: COMPLETE
## Priority: HIGH
## Phase: 2
## Completed: 2026-12-23

## Description
Blog section shall appear in site navigation with index page listing all
posts reverse-chronologically.

## Acceptance Criteria
- [x] Blog link visible in Starlight sidebar navigation
      Evidence: Playwright `sidebar Blog link is visible (SITE-027 AC1)`.
- [x] /blog or /docs/blog index page lists all posts
      Evidence: Playwright `blog index lists all posts (SITE-027 AC2)`.
- [x] Posts ordered reverse-chronologically (newest first)
      Evidence: Playwright `blog posts are reverse-chronological (SITE-027 AC3)`.
- [x] Each post shows title and date at minimum
      Evidence: Playwright `each blog post shows title and date (SITE-027 AC4)`.

## Test Cases
- `tests/e2e/blog.spec.ts::test_blog_navigation`

## Dependencies
- REQ-SITE-001 (Astro framework)
- REQ-SITE-016 (blog content strategy)

## Notes
Header nav links to /docs/blog. Starlight sidebar autogenerates the Blog
section from docs/blog. The index lists every dated post newest first with
title and date.
