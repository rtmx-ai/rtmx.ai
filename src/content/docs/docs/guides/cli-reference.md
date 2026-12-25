---
title: CLI Reference
description: Complete command reference for RTMX CLI
---

## Core Commands

| Command | Description |
|---------|-------------|
| `rtmx setup` | Complete RTMX setup (config, RTM, agents, Makefile) |
| `rtmx init` | Minimal setup (config and RTM database only) |
| `rtmx status` | Show completion progress (`-v`, `-vv`, `-vvv` for detail) |
| `rtmx backlog` | Show prioritized incomplete requirements |
| `rtmx health` | Run integration health checks (`--rollup` requires Team or Enterprise) |
| `rtmx config` | Show or validate configuration |
| `rtmx login` | Sign in to managed Sync (browser + localhost loopback) |
| `rtmx auth status` | Show stored managed/OIDC session |
| `rtmx auth logout` | Clear stored tokens |

## Dashboard Commands

| Command | Description |
|---------|-------------|
| `rtmx serve` | Start web dashboard with REST API |
| `rtmx tui` | Launch interactive terminal dashboard |

## Analysis Commands

| Command | Description |
|---------|-------------|
| `rtmx deps` | Show dependency graph |
| `rtmx cycles` | Detect circular dependencies |
| `rtmx reconcile` | Check/fix dependency reciprocity |
| `rtmx analyze` | Discover requirements from project artifacts |
| `rtmx diff` | Compare RTM versions (for PRs) |

## Integration Commands

| Command | Description |
|---------|-------------|
| `rtmx from-tests` | Scan tests for requirement markers |
| `rtmx verify` | Run tests and update status; `COMPLETE` needs a broker attestation in required mode |
| `rtmx broker` | Install and manage the verification broker ([guide](/docs/guides/broker)) |
| `rtmx bootstrap` | One-shot import of an RTM from tests or PM adapters |
| `rtmx sync` | Ongoing collaboration: Sync rooms or tracker adapters |
| `rtmx migrate` | Python-to-Go compatibility check only |
| `rtmx install` | Install prompts into AI agent configs |
| `rtmx makefile` | Generate Makefile targets |
| `rtmx mcp-server` | Start MCP server for AI agent integration |
| `rtmx docs` | Generate schema and config documentation |

## Complete command inventory

The tables above highlight the common path. The Go CLI currently exposes every top-level command below. This inventory follows `rtmx --help` and lists every current top-level command.

| Command | Description |
|---------|-------------|
| `rtmx analyze` | Analyze project for requirements artifacts |
| `rtmx assign` | Assign a requirement to a user |
| `rtmx audit` | Audit the RTM database against the codebase |
| `rtmx auth` | Manage authentication with OIDC providers |
| `rtmx backlog` | Show prioritized backlog |
| `rtmx bootstrap` | One-shot import of requirements from project artifacts |
| `rtmx broker` | Install and manage the packaged verification broker |
| `rtmx checkout` | Start managed Team Checkout in the browser |
| `rtmx clone` | Fork a requirement into another rtmx-enabled repo |
| `rtmx completion` | Generate the autocompletion script for the specified shell |
| `rtmx config` | Show or validate RTMX configuration |
| `rtmx connect` | Connect a project-management SaaS via OAuth |
| `rtmx connections` | List SaaS connections from the managed vault |
| `rtmx context` | Output token-efficient RTM summary for LLM context injection |
| `rtmx cycles` | Detect circular dependencies |
| `rtmx decompose` | Split a coarse requirement into child requirements |
| `rtmx delivery-check` | Warn-first check for one PR per REQ and one commit per AC |
| `rtmx deps` | Show requirement dependencies |
| `rtmx diff` | Compare RTM databases before and after changes |
| `rtmx docs` | Generate documentation from RTMX internals |
| `rtmx doctor` | Diagnose RTMX host state (MCP configs and broker install) |
| `rtmx from-go` | Import Go test results into RTM database |
| `rtmx from-pytest` | Generate RTMX results JSON from pytest markers and JUnit XML |
| `rtmx from-tests` | Scan test files for requirement markers |
| `rtmx git-driver` | Git merge driver for req_id-keyed RTM CSV files |
| `rtmx grant` | Manage access grants for remote collaborators |
| `rtmx health` | Run health check for CI/CD pipelines |
| `rtmx help` | Help about any command |
| `rtmx hygiene` | Report RTM hygiene and actionability issues |
| `rtmx init` | Initialize RTM structure in a new project |
| `rtmx install` | Install RTM-aware prompts into AI agent configs or git hooks |
| `rtmx link` | Link an issue store and bootstrap the RTM |
| `rtmx login` | Sign in to managed Sync (browser + localhost loopback) |
| `rtmx loop` | Watch merge edges and plan the next requirement |
| `rtmx makefile` | Generate Makefile targets for RTM commands |
| `rtmx markers` | Display requirement markers found in test files |
| `rtmx mcp-server` | Start MCP server for AI agent integration |
| `rtmx merge` | Validate and merge a completed work web |
| `rtmx merge-gate` | Validate web merge safety checking completion and upstream status |
| `rtmx migrate` | Check and fix project compatibility for Python-to-Go migration |
| `rtmx move` | Transfer a requirement to another rtmx-enabled repo |
| `rtmx next` | Show available work webs and pick next requirement |
| `rtmx plan-parallel` | Produce concrete execution plan with agent assignments and merge gates |
| `rtmx plugin` | Manage schema plugins and emit agent MCP packs |
| `rtmx proof` | Export offline verification proof |
| `rtmx reconcile` | Check and fix dependency reciprocity |
| `rtmx release` | Manage release versions and gates |
| `rtmx remote` | Manage remote RTM repositories |
| `rtmx reqif` | Import or export ReqIF 1.2 interchange files |
| `rtmx security` | Audit repository and RTMX security posture |
| `rtmx serve` | Start web dashboard for RTM status |
| `rtmx setup` | Complete rtmx setup in one command |
| `rtmx status` | Show RTM completion status |
| `rtmx sync` | Ongoing collaboration with Sync rooms or external trackers |
| `rtmx trace` | Trace allocation upstream or downstream via parent_id |
| `rtmx trade` | Trade-analysis checkpoints under .rtmx/trades/ |
| `rtmx tree` | Print allocation hierarchy from parent_id |
| `rtmx tui` | Launch terminal dashboard |
| `rtmx unassign` | Clear the assignee from a requirement |
| `rtmx validate-staged` | Validate staged RTM CSV files (pre-commit hook) |
| `rtmx velocity` | Show team velocity from completed requirements |
| `rtmx verify` | Verify requirements by running tests |
| `rtmx version` | Print version information |
| `rtmx webs` | Display independent work webs with parallel group and dependency metadata |

## Command Details

### rtmx setup

Complete project setup with all RTMX features:

```bash
rtmx setup              # Interactive setup
rtmx setup --branch     # Create git branch for review
rtmx setup --pr         # Create branch and open PR
```

Creates:
- `rtmx.yaml` configuration
- `docs/rtm_database.csv` requirements database
- `docs/requirements/` specification directory
- Makefile targets
- AI agent configs (AGENTS.md, .cursorrules)

### rtmx status

Show project progress:

```bash
rtmx status         # Summary only
rtmx status -v      # Category breakdown
rtmx status -vv     # Requirement details
rtmx status -vvv    # Maximum detail
```

### rtmx backlog

Show prioritized incomplete requirements:

```bash
rtmx backlog              # All incomplete
rtmx backlog --phase 1    # Filter by phase
rtmx backlog --blocked    # Show only blocked items
```

### rtmx health

Run integration health checks:

```bash
rtmx health              # Standard output
rtmx health --format ci  # CI-friendly output
rtmx health --fix        # Auto-fix issues where possible
rtmx health --rollup     # Multi-repo rollup; Team or Enterprise
```

Local `rtmx health` stays Community-capable (entitlement-v1 `never_gates`).
`rtmx health --rollup` aggregates immediate linked repositories and requires
Team or Enterprise entitlement. Local `rtmx move` and `rtmx clone` remain
Community-capable. See [Cross-repo links](/docs/guides/crossrepo).

### rtmx deps

Analyze dependency relationships:

```bash
rtmx deps REQ-AUTH-001              # Show dependencies for a requirement
rtmx deps --all                     # Show full dependency graph
rtmx deps --critical-path           # Show critical path
```

## Command IA

`rtmx bootstrap` is a one-shot import. `rtmx sync` is ongoing CRDT or
tracker collaboration. `rtmx migrate` is the Python-to-Go compatibility
check. Those verbs are not synonyms. ReqIF / Jama / DOORS file import,
when it ships, belongs on `bootstrap`, not on `sync` or `migrate`.

This distinction is the command IA recorded for REQ-MONO-078e and mapped
in the monorepo PRD crosswalk (`system/features/gtm-jama-doors/PRD_CROSSWALK.md`,
command IA row).

### rtmx bootstrap

One-shot import from tests or project-management adapters:

```bash
rtmx bootstrap --from-tests
rtmx bootstrap --from-github
rtmx bootstrap --from-jira
```

Use `rtmx sync` after the RTM exists when you need ongoing collaboration.

### rtmx sync

Join a **RTMX Sync** room (managed, self-managed, or air-gapped) after
`rtmx login`, or keep optional tracker adapters in sync. This is ongoing
collaboration, not a one-shot import (`rtmx bootstrap`):

```bash
rtmx sync                 # Join the configured Sync room
rtmx sync github          # Adapter: GitHub Issues
rtmx sync jira            # Adapter: Jira
rtmx sync --dry-run       # Preview adapter changes without applying
```

Hosted Sync rooms are the multiplayer product surface; adapters remain optional
bridges for teams that still collaborate with GitHub, Jira, or other trackers.

### rtmx migrate

Python-to-Go project compatibility only. Not an ALM import and not Sync:

```bash
rtmx migrate
rtmx migrate --check
rtmx migrate --fix
```

### rtmx serve

Start web dashboard with REST API:

```bash
rtmx serve                         # Start on localhost:8080
rtmx serve --host 0.0.0.0          # Bind to all interfaces
rtmx serve --port 3000             # Custom port
rtmx serve --reload                # Auto-reload on changes
```

### rtmx tui

Launch interactive terminal dashboard:

```bash
rtmx tui                           # Start interactive TUI
```

The `rtmx tui` dashboard ships in the Go binary. No extra package is required.

### rtmx mcp-server

Start MCP server for AI agent integration (stdio transport):

```bash
rtmx mcp-server                    # Start on stdio (for MCP clients)
rtmx mcp-server --daemon           # Run as background daemon
rtmx mcp-server --pidfile mcp.pid  # Specify PID file for daemon
```

The MCP server uses JSON-RPC over stdin/stdout. Configure your MCP client to launch it:

```json
{
  "mcpServers": {
    "rtmx": {
      "command": "rtmx",
      "args": ["mcp-server"]
    }
  }
}
```

### rtmx verify

Run tests and update requirement status from the results. A results file
(`--results`) never sets `COMPLETE` by itself. In required attestation
mode, `COMPLETE` needs a signature from the [verification broker](/docs/guides/broker).

`rtmx from-tests` is multi-language marker scanning and already ships for
Go, Rust, Java, and other languages. Closed-loop CI for those languages
feeds industry reports into the same `verify --results` path. Do not treat
the loop as Python-only.

```bash
rtmx verify
rtmx verify --update
rtmx verify --results results.json --update
rtmx verify --results junit.xml --update          # Java / JUnit XML
rtmx verify --results ctrf.json --update           # CTRF JSON
go test -json ./... > gotest.json
rtmx verify --results gotest.json --update         # saved go test -json
rtmx verify --attest
```

JUnit cases bind through a `req_id` property. CTRF uses `extra.req_id` or a
`REQ-*` tag. A saved `go test -json` stream maps `REQ-*` markers in test
output. Empty or all-skipped suites fail closed.

Industry reports stay on `rtmx verify --results`. The optional
`ingest-results` alias is not shipped. If it is added later, it wraps the
same code path and does not fork ingest behavior.

### rtmx broker

Install and manage the packaged verification broker. Details:
[Verification Broker](/docs/guides/broker).

```bash
rtmx broker install
rtmx broker status
rtmx broker register -- go test ./...
rtmx broker register --workspace
rtmx broker upgrade
```

### rtmx docs

Generate documentation:

```bash
rtmx docs schema                   # Show schema documentation
rtmx docs config                   # Show configuration documentation
```

### rtmx login

Managed Sync browser OAuth with localhost loopback (default host
`https://sync.rtmx.ai`):

```bash
rtmx login
rtmx login --provider google
rtmx login --silent --provider google    # prompt=none restore when IdP SSO is alive
rtmx login --silent --provider microsoft
```

Silent restore (`--silent`) uses Sync `prompt=none` (same contract as the
website). **Google** and **Microsoft** support it; **GitHub** fails closed —
use interactive `rtmx login` instead.

Managed login also stores a Sync `refresh_token` (`rtmx_rt_…`) when the
OAuth callback includes a CLI loopback. On vault **401**, the CLI first
tries `POST /auth/refresh` (no browser); if that fails, it falls back to
silent OAuth for Google/Microsoft, then retries the vault call once.
Revoke with Sync `DELETE /auth/refresh` or by deleting
`~/.rtmx/auth/tokens.json` and signing in again.

## Global Options

| Option | Description |
|--------|-------------|
| `--config PATH` | Use specific config file |
| `--database PATH` | Use specific RTM database |
| `--verbose`, `-v` | Increase verbosity |
| `--quiet`, `-q` | Decrease verbosity |
| `--help`, `-h` | Show help message |
| `--version` | Show version |
