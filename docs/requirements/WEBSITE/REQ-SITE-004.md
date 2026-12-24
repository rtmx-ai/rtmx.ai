# REQ-SITE-004: Website shall deploy to GitHub Pages on push

## Status: COMPLETE
## Priority: HIGH
## Phase: 1
## Completed: 2026-12-23

## Description
Website shall deploy to GitHub Pages on push

## Acceptance Criteria
- [x] Auto-deploy works
      Evidence: `tests/test_website.py::test_gh_pages_deploy`.
      Deploy Website builds on push to rtmx-ai/rtmx.ai main and deploys
      `dist` to GitHub Pages. Live https://rtmx.ai/ is served from that
      Pages deployment with custom domain `rtmx.ai`.

## Test Cases
- `tests/test_website.py::test_gh_pages_deploy`

## Dependencies
- REQ-SITE-001 (Astro framework)

## Notes
Canonical publish path: monorepo main merge runs Publish rtmx.ai, which
pushes to rtmx-ai/rtmx.ai main, which runs Deploy Website (build,
Playwright, Pages). GitHub Pages `build_type` is workflow.
