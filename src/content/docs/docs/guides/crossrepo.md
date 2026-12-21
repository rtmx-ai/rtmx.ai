---
title: Cross-repo links
description: Community local move and clone, and Team or Enterprise multi-repo health rollups
---

Community `rtmx move` and `rtmx clone` transfer or fork a requirement between
two local rtmx checkouts. Those commands stay ungated. Team or Enterprise
entitlement is not required for local checkouts.

## Two-repo happy path

Register the second checkout as a remote, then clone or move:

```bash
# From the system repository
rtmx remote add firmware --repo example/firmware --path ../firmware

rtmx clone REQ-SYS-010 --to firmware
# or: rtmx clone REQ-SYS-010 --to ../firmware
# or: rtmx move REQ-SYS-010 --to firmware
```

When a Sync alias is configured, provenance uses the resolvable form
`sync:ALIAS:REQ-ID` (for example `sync:firmware:REQ-SYS-010`). An existing
PM `external_id` is preserved. An existing `alm_object_id` is copied with
the requirement row.

Without a registered alias, Community local checkouts still work: `--to` may
name the other checkout path.

## Fail closed

An unauthorized target exits non-zero and writes neither database. That
includes an unknown alias, a registered remote with no local path, a path
that is not rtmx-enabled, and (when remotes are configured) a checkout that
is not one of those registered remotes.

## Health rollup entitlement

Local `rtmx health` stays available on Community (entitlement-v1
`never_gates`). Sync-backed multi-repo aggregation requires Team or Enterprise.

`rtmx health --rollup` aggregates immediate linked repositories. A child
that is unauthorized or unreachable is named in the output and the command
exits non-zero. Traversal stops at depth 1. `--rollup` requires Team or Enterprise
(`RTMX_ENTITLEMENT=team` or `enterprise`).

See also [CLI Reference](/docs/guides/cli-reference) and
[Leave Jama or DOORS](/docs/guides/migrate).
