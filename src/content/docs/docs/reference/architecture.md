---
title: Architecture
description: RTMX system architecture and design
---

Verification trust path (signer, `rtmx-runner`, attestations):
[Verification Broker](/docs/guides/broker).

## System Overview

```mermaid
%%{init: {'theme': 'dark'}}%%
flowchart TB
    subgraph clients["Developer / Agent"]
        CLI["CLI<br/>rtmx"]
        Verify["Test<br/>verification"]
        MCP["MCP<br/>server"]
        WebUI["Web UI<br/>dashboard"]
    end

    CLI --> Core
    Verify --> Core
    MCP --> Core
    WebUI --> Core

    Core["RTM Core<br/>(Go)"]

    Core --> Issues["Issues<br/>Adapter"]
    Core --> CSV[("CSV<br/>Database")]
    Core --> Schema["Schema<br/>Plugins"]

    style clients fill:#1e293b,stroke:#475569,color:#e2e8f0
    style Core fill:#065f46,stroke:#10b981,color:#ecfdf5
    style CSV fill:#065f46,stroke:#10b981,color:#ecfdf5
```

## Core Components

### database.Database

The central data model lives in `internal/database`:

```go
func Load(path string) (*database.Database, error)
func (db *database.Database) Save(path string) error
func (db *database.Database) Filter(opts database.FilterOptions) []*database.Requirement
func (db *database.Database) Get(reqID string) *database.Requirement
func (db *database.Database) All() []*database.Requirement
```

Cycle detection and critical path live on the dependency graph:

```go
g := graph.NewGraph(db)
cycles := g.FindCycles()
path := g.CriticalPath()
```

`rtmx health` validates database integrity from the CLI.

### database.Requirement

Individual requirement record:

```go
type Requirement struct {
    ReqID           string
    Category        string
    RequirementText string
    Status          Status
    Priority        Priority
    Phase           int
    Dependencies    StringSet
    Blocks          StringSet
    // additional CSV columns
}
```

### Status

```go
const (
    StatusComplete   Status = "COMPLETE"
    StatusPartial    Status = "PARTIAL"
    StatusMissing    Status = "MISSING"
    StatusNotStarted Status = "NOT_STARTED"
)
```

## Module Structure

```
github.com/rtmx-ai/rtmx
├── cmd/rtmx/            # CLI entry point
├── cmd/verify/          # verification broker daemon
├── internal/
│   ├── cmd/             # Cobra commands
│   ├── database/        # Database, Requirement, CSV load/save
│   ├── config/          # Config and Load
│   ├── graph/           # dependency graph, Tarjan cycles, critical path
│   ├── schema/          # column schemas
│   ├── adapters/        # GitHub, Jira, Asana, Monday, GitLab
│   │   └── mcp/         # MCP server
│   ├── markers/         # requirement markers
│   ├── tui/             # terminal UI
│   ├── broker/          # verification broker
│   └── dashboard/       # rtmx serve
└── pkg/rtmx/            # public Go marker API
```

## Design Decisions

### CSV as Canonical Store

**Decision**: Use CSV files as the primary data format.

**Rationale**:
- Git-friendly: Human-readable diffs
- AI-parseable: Fits in LLM context windows
- Portable: No database dependencies
- Audit-ready: Full history via git

### Cobra Command Packages

**Decision**: Implement CLI commands in `internal/cmd` and register them on the root Cobra command.

**Rationale**:
- One Go binary for every command
- Commands share `database.Database` and `config.Config`
- `cmd/rtmx` stays a thin entry point

### Dependency Graph with Tarjan's Algorithm

**Decision**: Use Tarjan's SCC algorithm for cycle detection.

**Rationale**:
- O(V+E) time complexity
- Identifies strongly connected components
- Battle-tested algorithm

### Go Types and Schema Validation

**Decision**: Use Go structs and `internal/schema` column rules.

**Rationale**:
- Type safety without a Python runtime
- Clear validation errors
- Extra CSV columns stay on `Requirement.Extra`

## Extension Points

### Custom Schemas

Define extra columns in `.rtmx/schema.yaml`:

```yaml
name: custom
extends: core
columns:
  - name: compliance_ref
    type: string
```

Select the schema in `rtmx.yaml`:

```yaml
rtmx:
  schema: custom
```

### Custom Adapters

Implement `adapters.ServiceAdapter`:

```go
type CustomAdapter struct{}

func (a *CustomAdapter) Name() string { return "custom" }
func (a *CustomAdapter) FetchItems(query map[string]interface{}) ([]adapters.ExternalItem, error) {
    // pull items from the external service
    return nil, nil
}
func (a *CustomAdapter) CreateItem(req *database.Requirement) (string, error) {
    // push a requirement to the external service
    return "", nil
}
```

Shipped adapters include GitHub, Jira, Asana, Monday, and GitLab. Use `rtmx sync` or `rtmx bootstrap` from the CLI.

### MCP Tools

The Go binary serves MCP tools. Point the client at stdio:

```bash
rtmx mcp-server --stdio
```

Built-in tools include `status`, `backlog`, `health`, `deps`, `verify`, and `markers`. See [MCP](/docs/adapters/mcp).

## Performance Considerations

### Large Databases

For databases with 1000+ requirements:

- Use `rtmx status` without `-vvv` for speed
- Filter operations with `--filter`
- Use delta tracking for syncs

### Memory Usage

- `database.Database` is loaded into memory
- For very large databases, consider pagination
- Streaming support planned for v1.0

### CI Performance

Optimize CI runs:

```yaml
- run: rtmx health --quick  # Skip expensive checks
- run: rtmx status          # Summary only
```
