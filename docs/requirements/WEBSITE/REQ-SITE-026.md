# REQ-SITE-026: Blog shall publish Show HN launch article

## Status: COMPLETE
## Priority: HIGH
## Phase: 2
## Completed: 2026-12-23

## Description
Blog shall publish Show HN launch article with origin story and AI workflow narrative.

## Acceptance Criteria
- [x] Blog post accessible at /blog/show-hn-rtmx (or similar slug)
      Evidence: Playwright `Show HN post is accessible at the docs slug (SITE-026 AC1)`.
- [x] Post has structured frontmatter (title, date, description)
      Evidence: Playwright `Show HN post has title date and description (SITE-026 AC2)`.
- [x] Post includes embedded Mermaid diagrams or rendered images
      Evidence: Playwright `Show HN post includes Mermaid diagrams (SITE-026 AC3)`.
- [x] Post links to GitHub repo
      Evidence: Playwright `Show HN post links to the GitHub repo (SITE-026 AC4)`.
- [x] Post does not mention rtmx-sync or paid products
      Evidence: Playwright `Show HN post omits rtmx-sync and seat prices (SITE-026 AC5)`.
      The post may name RTMX Sync as the optional multiplayer service. It must
      not name the retired rtmx-sync package or quote seat prices.

## Test Cases
- `tests/e2e/blog.spec.ts::test_show_hn_blog_post`

## Dependencies
- REQ-SITE-001 (Astro framework)
- REQ-SITE-016 (blog content strategy)

## Blocks
- REQ-SITE-029 (launch checklist)

## Notes
The canonical post is /docs/blog/show-hn-rtmx. Legacy /blog/show-hn-rtmx
redirects there. Later site voice names RTMX Sync; the launch constraint
keeps the retired package name and seat prices off the post.
