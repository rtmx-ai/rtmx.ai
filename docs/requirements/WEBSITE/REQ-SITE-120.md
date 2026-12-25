# REQ-SITE-120: Microsoft Entra Sign-In Control

## Status: COMPLETE
## Completed: 2026-12-25

## Metadata
- **Category**: WEBSITE
- **Subcategory**: AUTH
- **Priority**: P1
- **Phase**: 8
- **Status**: COMPLETE
- **Dependencies**: REQ-SITE-119
- **Blocks**: (none)
- **External ID**: rtmx-ai/REQ-MONO-029d

## Requirement

When `microsoft` appears in `/auth/providers`, `/login` SHALL show an
official-style Microsoft sign-in control that starts
`/auth/login/microsoft` the same way as GitHub/Google.

## Acceptance Criteria

1. [x] Microsoft control uses official-style mark + "Continue with Microsoft" (or brand-approved label).
      Evidence: Playwright `SITE-120 AC1 Microsoft control uses official mark and Continue with Microsoft`.
2. [x] Control is absent when `microsoft` is not in the providers list.
      Evidence: Playwright `SITE-120 AC2 Microsoft control is absent when microsoft is not listed`. Live managed `/auth/providers` currently lists github and google only.
3. [x] Click starts OAuth via existing startOAuth(`microsoft`) path.
      Evidence: Playwright `SITE-120 AC3 click starts OAuth via startOAuth microsoft`.
4. [x] Playwright covers presence when providers mock includes `microsoft`.
      Evidence: Playwright `SITE-120 AC4 Playwright covers presence when providers mock includes microsoft`.

## Out of Scope

- Server Entra exchange (REQ-ONBOARD-007)
- SAML / Enterprise SSO UI

## Test Cases

- Playwright `Microsoft control (SITE-120)`
- `tests/test_website.py::test_microsoft_control`

## Effort Estimate

0.5 weeks
