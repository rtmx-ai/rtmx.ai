---
title: Verification Broker
description: Why RTMX isolates test runs from the agent that wants COMPLETE, how a verify run is signed, and what a local attestation does not prove
---

Agents share the developer filesystem. A CSV cell that says `COMPLETE`,
and a `rtmx verify --results` file, are both things an agent can write.
The verification broker exists so `COMPLETE` can be bound to a run the
agent cannot impersonate.

This is a composition of known pieces: a privileged signer, an
unprivileged runner account, an administrator-owned command registry,
and a signed record. Git commits record that a tree existed. A signed
commit records who recorded it. A CI report records that a runner ran
tests. The broker records that an isolated process ran an
administrator-chosen command on a commit and that the signer attested
the result. It is not a new primitive, and it is not a semantic proof
that the requirement text is true.

## Why it exists

A coding agent can:

- edit `docs/rtm_database.csv` and write `COMPLETE`
- drop a passing `--results` file
- run tests as the same user that owns the signing key, if isolation is
  missing

From **rtmx 2.0.0**, `COMPLETE` is meant to require a verifying
attestation that covers the requirement, commit SHA, command, and output
hash. `rtmx verify --results` alone cannot set `COMPLETE`. Default
`verify.attestation` is still **advisory**: unattested `COMPLETE` is
reported with a warning. Set `verify.attestation: required` (or the
matching environment) when `status` should count unattested rows as
`PARTIAL`. The next major release will default `verify.attestation` to
`required`. This minor release keeps advisory as the default so status
and health continue to report the unattested count. After that flip,
set `verify.attestation: advisory` to restore the earlier behavior
(`REQ-MONO-072j`).

## How a verify run works

```mermaid
%%{init: {'theme': 'dark'}}%%
sequenceDiagram
    participant CLI as rtmx verify
    participant Sock as Unix socket
    participant Signer as Root signer
    participant Runner as rtmx-runner
    participant Status as rtmx status
    CLI->>Sock: submit requirement + commit
    Sock->>Signer: validate request
    Signer->>Runner: unpack snapshot
    Signer->>Runner: run admin-chosen argv
    Runner-->>Signer: exit status + output hash
    Signer-->>CLI: signed attestation
    CLI->>Status: COMPLETE only if signature verifies
```

1. `rtmx verify` talks to the packaged daemon over a local socket
   (`/var/run/rtmx/verify.sock` on macOS, `/run/rtmx/verify.sock` on
   Linux).
2. The daemon runs as root and holds the signing key. It never executes
   repository code itself.
3. Unpacking the snapshot and running the command happen as the
   unprivileged `rtmx-runner` account, in a per-run directory the
   developer account cannot share.
4. The command comes from the administrator registry, or from the
   default-runner catalog when the project was never registered. The
   repository never chooses argv.
5. On success the signer writes an attestation. In required mode,
   `rtmx status` counts `COMPLETE` only when that signature verifies.

## Trust model

```mermaid
%%{init: {'theme': 'dark'}}%%
flowchart TB
    subgraph dev["Developer / agent account"]
        Agent["Agent or human"]
        Tree["Working tree and RTM CSV"]
        CLI["rtmx CLI"]
    end
    subgraph root["Root signer"]
        Daemon["verify daemon"]
        Key["Signing key"]
        Registry["Admin registry and catalog"]
    end
    subgraph run["Unprivileged runner"]
        Runner["rtmx-runner"]
        Snap["Per-run snapshot"]
    end
    Agent --> Tree
    Agent --> CLI
    CLI -->|socket request| Daemon
    Daemon --> Key
    Daemon --> Registry
    Daemon -->|drop privileges| Runner
    Runner --> Snap
    Daemon -->|signed attestation| CLI
```

| Actor | May do | Must not do |
|-------|--------|-------------|
| Developer / agent | Edit code, run `rtmx verify`, read attestations | Hold the signing key, pick the broker argv, write the registry |
| Root signer | Validate requests, choose the registered command, sign | Execute repository tests as root |
| `rtmx-runner` | Unpack and run the admin-chosen command | Read the signing key, see another run's directory |

Install writes a default catalog. A repository you never register still
verifies when a catalog detector matches. Registering pins a specific
command and project directory. `--registry-only` on the packaged
`verify` daemon disables catalog fallback for strict fleets.

The broker does not install or choose a language toolchain. The
repository supplies its own command and dependencies. Tools execute only
when they and their ancestor directories are root-owned and not
group- or world-writable.

## Operator path

One administrator elevation enables the broker. Steady-state `verify`
does not prompt.

```bash
rtmx broker install          # elevate if needed
rtmx broker status           # no sudo
rtmx broker register -- go test ./...
rtmx broker register --workspace
rtmx broker upgrade          # alias: rtmx broker repair
rtmx broker rotate-key       # administrator
```

- `register` records this repository's identity and the command the
  broker will run.
- `--workspace` registers every project in `rtmx.yaml` with one prompt.
- Catalog fallback covers unregistered projects the default runners
  recognize.
- `rtmx broker ci-attest` signs the same attestation shape in CI. The
  signing key must live outside the repository. Independent CI attester
  identity is still `REQ-MONO-074`.
- Package hooks and the first `rtmx verify` with a missing broker
  elevate once (`REQ-MONO-069j`).

See [Installation](/docs/installation) for package-specific commands.

## Advantages

- `COMPLETE` is bound to a commit, a command, and an output hash, not
  to a free-form CSV edit.
- Local, CI, and air-gapped paths share the same record shape.
  Air-gapped verify stays on the local broker (`--airgap` /
  `RTMX_AIRGAP`).
- The attestation is exportable offline. A later reader can check the
  signature without trusting the agent that asked for `COMPLETE`.
- Privilege separation keeps repository test code off the signing key
  and off other runs.

## Limitations

State these plainly. They are product facts, not footnotes.

- A local attestation claims **tests passed on this commit on this
  machine**. It does not prove the requirement text is satisfied, that
  the tests are adequate, or that another machine would pass.
- Independent human security review of the isolation design is still
  open (`REQ-MONO-077n`). Do not treat the current daemon as reviewed
  by a third party.
- Windows isolation is not designed. On Windows the daemon has needed
  `--unsafe-same-user-runner`, which lets repository code run as the
  key owner.
- CI as the no-admin attester is not shipped (`REQ-MONO-074`). Local
  broker install still needs an administrator.
- Runs are serialized. Two concurrent verifies wait, because one
  `rtmx-runner` account cannot isolate overlapping runs from each
  other.
- Default attestation mode is advisory. Unattested `COMPLETE` can still
  appear until `verify.attestation: required`.
- This page is not a qualification kit. When kit language exists, it is
  a **DO-330 TQL-5 Qualification Kit** for program credit, gated on
  `REQ-MONO-077n` and `REQ-MONO-083`.

## Analogies

| Mechanism | What it proves |
|-----------|----------------|
| Git commit | A tree existed |
| Signed commit | Who recorded that tree |
| CI report | A runner executed tests |
| Broker attestation | An isolated run of an administrator-chosen command on a commit was signed by a key the agent does not hold |

Use the broker when an agent, or a hurried human, must not be able to
forge `COMPLETE`. Keep using Git for the tree and CI for the shared
runner. The broker does not replace either.

## Related

- [Lifecycle](/docs/reference/lifecycle) — when `COMPLETE` is legal
- [CLI reference](/docs/guides/cli-reference) — `rtmx broker` and `rtmx verify`
- [Closed-loop patterns](/docs/guides/patterns)
- [rtmx 2.0.0 verification moat](/docs/blog/rtmx-2-0-0)
