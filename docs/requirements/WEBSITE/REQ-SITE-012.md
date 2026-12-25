# REQ-SITE-012: Website shall consolidate CSS by extracting design tokens and eliminating !important declarations

## Status: COMPLETE
## Priority: HIGH
## Phase: 3
## Completed: 2026-12-25

## Description
Website shall consolidate CSS by extracting design tokens and eliminating !important declarations

## Acceptance Criteria
- [x] Zero !important in custom.css; shared terminal styles extracted; colors use CSS variables
      Evidence: `tests/test_website.py::test_css_quality` and Playwright `SITE-012 AC1 custom.css has tokens, shared terminal styles, and no !important`.
      `src/styles/custom.css` has no `!important`. Shared terminal styles live in `custom.css`. Color rules use CSS variables. Splash heroes stay hidden, docs asides stay readable, homepage CTA contrast holds, and copy checkmarks stay emerald after the cascade change.

## Test Cases
- `tests/test_website.py::test_css_quality`
- Playwright `SITE-012 AC1 custom.css has tokens, shared terminal styles, and no !important`

## Dependencies
- REQ-SITE-001 (Astro framework)

## Notes
Extract emerald palette to CSS variables; deduplicate Terminal/AnimatedTerminal styles; remove !important overrides. Unlayered `custom.css` keeps splash, CTA, aside, and copy rules without `!important`.
