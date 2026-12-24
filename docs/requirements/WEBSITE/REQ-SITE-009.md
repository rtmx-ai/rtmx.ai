# REQ-SITE-009: Website shall include robots.txt and JSON-LD structured data

## Status: COMPLETE
## Priority: HIGH
## Phase: 3
## Completed: 2026-12-23

## Description
Website shall include robots.txt and JSON-LD structured data

## Acceptance Criteria
- [x] robots.txt exists; JSON-LD renders in page head
      Evidence: `tests/test_website.py::test_seo_assets`.
      `public/robots.txt` names the sitemap. Starlight head injects
      SoftwareApplication JSON-LD. Live `/robots.txt`, `/`, and `/docs/`
      serve those assets. Cloudflare may prepend managed robots rules.

## Test Cases
- `tests/test_website.py::test_seo_assets`

## Dependencies
- REQ-SITE-001 (Astro framework)

## Notes
Add public/robots.txt and Organization/SoftwareApplication schema.
The JSON-LD author is Organization ioTACTICAL LLC.
