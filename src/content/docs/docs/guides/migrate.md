---
title: Leave Jama or DOORS
description: RTMX brings speed and transparency where Jama and DOORS created data lock-in
---

RTMX brings speed and transparency where Jama and DOORS created data lock-in.

This page is the migration landing for teams leaving a proprietary ALM
database. Requirements live in Git as RTM CSV and Markdown. Status comes
from tests, not from a vendor seat.

## What ships today

Published claims follow the delivery gates in the monorepo PRD crosswalk.

- Git-native RTM, local `verify`, and `verify --results` for JUnit, CTRF,
  and go test JSON are shipped. A results file alone does not set
  `COMPLETE`.
- Sync Web review, baseline freeze, and Enterprise cryptographic e-sign
  are shipped for entitled orgs.
- File interchange (ReqIF 1.2 and Jama/DOORS CSV) is the intended exit
  path. Live bidirectional Jama or DOORS SaaS sync is out of scope.
- Offline Git CSV merge driver is not claimed here.
- Cross-repo Sync health rollups (`rtmx health --rollup`) require Team or Enterprise.
  Local `rtmx health`, `move`, and `clone` remain Community-capable.
  See [Cross-repo links](/docs/guides/crossrepo).
- A DO-330 TQL-5 Qualification Kit for program credit is not offered
  until that kit ships. This page does not claim product certification.

## Jama / DOORS vs RTMX

RTMX is not a drop-in replacement for Jama or DOORS change boards.
The contrast is portability and the engineering loop:

| Dimension | Jama / DOORS | RTMX |
|-----------|--------------|------|
| System of record | Proprietary ALM database | Git + RTM CSV / Markdown |
| Portability | Vendor lock-in | File exit (ReqIF / CSV when import ships) |
| Engineering loop | External CI bolted on | Markers + verify + attestation path |
| Multi-writer | ALM locks / seats | Sync CRDT (Team) or Git collaboration |
| Stakeholder sign-off | ALM boards | Sync Web baseline + Enterprise e-sign |

See also [Compare tools](/docs/guides/compare).

## Conversion path

1. **Community** — import locally and run `rtmx verify` / `rtmx health`.
   [Install the open source client](/docs/installation).
2. **Team** — Sync room plus reviewer comments.
   [Start 14-day free trial](/checkout).
3. **Enterprise** — cryptographic e-sign and air-gap packaging.
   [Enterprise](/enterprise).

Trial order stays trial → install → sign in.
[Sync](/sync) keeps that funnel.

A Qualification Kit upsell waits until the kit ships. Do not treat this
page as a kit storefront.
