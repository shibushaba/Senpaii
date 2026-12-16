# CDK Technical Architecture — Engineering Delivery Framework

**Document ID:** CDK-ARCH-001  
**Version:** 0.1 (Proposed architecture)  
**Baseline inspected:** `shibushaba/Senpaii` main, CDK v0.4.0  
**Status:** Proposed; architecture review required before implementation

## 1. Purpose and architectural drivers

This document defines how CDK can evolve while preserving its current installer, shared learning foundation, Cursor/Claude parity, and file-safety guarantees. The architecture must support a CLI, native agent integrations, and a local dashboard while keeping project data in readable local files.

Primary drivers:

1. Preserve the working v0.4.0 installation/update/doctor/status/profile/learning behaviour.
2. Introduce a shared engineering-delivery domain model and workflows.
3. Provide four equivalent access paths: CLI, Cursor, Claude Code, and local dashboard.
4. Keep `.cdk/` as project-local source of truth.
5. Avoid requiring a cloud backend, database, telemetry, or network access.
6. Make consequential actions explicit, auditable at the project-record level, and human-approved.
7. Scale governance by project/change risk.

## 2. Baseline facts and constraints

The repository `shibushaba/Senpaii` was reviewed through its README, `package.json`, `docs/ARCHITECTURE.md`, `docs/SECURITY.md`, `CHANGELOG.md`, `src/cli.ts`, `src/commands/init.ts`, `src/commands/update.ts`, `src/lib/manifest.ts`, `src/lib/installer.ts`, and `.cdk/config.yaml` template.

Observed baseline:

- Package name `cdk-kit`, version `0.4.0`, Node.js `>=20`, ES modules, TypeScript, Commander.
- The global executable is `dist/cli.js`, committed for Git-based global installation.
- Loose project assets are sourced from `assets/project/`.
- `cdk-kit init` supports `cursor`, `claude`, and `both`; it previews a plan and asks before writing unless explicitly approved with `--yes`.
- Existing file management records SHA-256 hashes in `.cdk/cli-manifest.json`. Existing untracked files and locally modified managed files are preserved/skipped; symlink/non-directory conflicts are blocked.
- Project learning memory lives inside `.cdk/`; global knowledge is local to the machine, opt-in, and promotion requires explicit approval.
- No network calls, cloud sync, vector database, telemetry, background watcher, source-code generation, commits, pushes, deployments, or project dependency installs are part of the current CLI contract.
- Cursor and Claude Code have native adapters, sharing the same `.cdk/` project memory.

Architecture implication: the delivery framework should be an additive domain layer over the existing installer and adapter model. It must not replace `.cdk/` or change the ownership semantics of the manifest.

## 3. Architecture overview

### 3.1 Logical layers

1. **Domain and policy core** — lifecycle definitions, work-item model, requirements, decisions, risks, evidence, gates, approvals, traceability, profile policy.
2. **Project file store** — schema-validated Markdown/YAML/JSON records, safe writes, locks, migrations, indexes.
3. **Application services** — initialize project, create/update work item, plan, record test, validate gate, generate report, migrate schema.
4. **Interfaces** — CLI commands, local dashboard, Cursor adapter, Claude Code adapter.
5. **Existing CDK installation layer** — bundled assets, adapter generation, hash-aware manifest reconciliation, doctor/status/profile/learning commands.

All interfaces call the same application services. They must not reimplement gate logic or maintain independent state.

### 3.2 Component view

```mermaid
flowchart TB
  subgraph Interfaces
    CLI[CDK CLI]
    CUR[Cursor Rules / Commands / Skills]
    CLAUDE[Claude Code CLAUDE.md / Rules / Skills]
    WEB[Local Web Dashboard]
  end
  subgraph Application[Shared CDK Application Layer]
    PROJECT[Project Service]
    WORK[Work / Planning Service]
    TRACE[Traceability Service]
    GATE[Gate / Approval Service]
    REPORT[Reporting Service]
    LEARN[Learning Service]
  end
  subgraph Core[Domain and Policy Core]
    MODEL[Typed Domain Model]
    PROFILE[Risk and Stack Profiles]
    LIFECYCLE[Lifecycle Definitions]
    SCHEMA[Schema Validation]
  end
  STORE[(Project-local .cdk files)]
  CLI --> PROJECT
  CLI --> WORK
  CLI --> TRACE
  CLI --> GATE
  CLI --> REPORT
  CUR --> PROJECT
  CUR --> WORK
  CUR --> TRACE
  CUR --> GATE
  CLAUDE --> PROJECT
  CLAUDE --> WORK
  CLAUDE --> TRACE
  CLAUDE --> GATE
  WEB --> PROJECT
  WEB --> WORK
  WEB --> TRACE
  WEB --> GATE
  WEB --> REPORT
  PROJECT --> MODEL
  WORK --> MODEL
  TRACE --> MODEL
  GATE --> PROFILE
  GATE --> LIFECYCLE
  REPORT --> SCHEMA
  MODEL --> STORE
  SCHEMA --> STORE
```

The diagram is logical, not a requirement to create separate deployable services. Initial implementation should remain a modular TypeScript application/library.

## 4. Recommended implementation structure

Retain the current source layout and add bounded modules rather than rewriting the CLI:

```text
src/
  cli.ts
  commands/                 # Existing commands remain; add grouped commands
  domain/
    lifecycle/              # Stage definitions, transitions, completion criteria
    work/                   # Work item, task, acceptance criteria
    governance/             # Gates, approvals, exceptions, risk policy
    traceability/           # Reference graph and validation
  application/
    project/                # Project initialization and status
    work/                   # Intake, discovery, planning, task updates
    quality/                # Test, defect, evidence workflows
    release/                # Readiness, deployment, handover records
    reporting/              # Status, trace, project report
  infrastructure/
    files/                  # Read/write, safe paths, atomic writes, locks
    schemas/                # Schema loading and validation
    migrations/             # Project-data migrations
    dashboard/              # Local HTTP server and API
  adapters/
    cursor/                 # Shared asset generation/adapter-specific workflow
    claude/                 # Shared asset generation/adapter-specific workflow
  lib/                      # Existing installer, project detection, manifest helpers
assets/
  project/
    .cdk/
      schemas/
      lifecycle/
      profiles/
      templates/
      workflows/
      ... existing assets ...
tests/
  unit/
  integration/
  fixtures/
```

Exact filenames and folder placement are implementation details to confirm after the first code-level design review. The architectural boundary is the important constraint: CLI/dashboard/adapters must invoke shared application/domain logic.

## 5. Project storage model

### 5.1 Storage principles

- Project records remain inside `<project>/.cdk/`.
- Markdown is preferred for narrative records that people review and edit.
- YAML is preferred for structured project metadata, current state, and hand-authored configuration.
- JSON is used for machine-owned manifests, indexes, and schema definitions where it materially helps tooling.
- Canonical record files are authoritative. Generated summaries/indexes can be rebuilt and must be marked as generated.
- Do not store credentials, private keys, access tokens, payment payloads, or unnecessary personal/customer data in CDK records.
- Existing `.cdk/config.yaml`, `activation.yaml`, CLI manifest, profiles, quality gates, docs, and memory stay in place.

### 5.2 Proposed project layout

```text
.cdk/
  config.yaml                       # Existing learning/config baseline; extend cautiously
  activation.yaml                   # Existing generated technology/gate activation
  cli-manifest.json                 # Existing managed-file hash manifest
  project.yaml                      # New project metadata and profile selection
  state.yaml                        # New validated summary of current delivery state
  lifecycle/
    engineering.yaml                # Versioned E0-E10 lifecycle and gate mapping
  work-items/
    WORK-0001.md                    # Canonical human-readable work record
  discoveries/
    DISC-0001.md
  plans/
    PLAN-0001.md
  decisions/
    ADR-0001.md
  risks/
    RISK-0001.md
  tests/
    TEST-0001.md
  defects/
    BUG-0001.md
  evidence/
    EVID-0001.yaml                  # Metadata + safe relative evidence path/reference
  approvals/
    APR-0001.yaml
  releases/
    REL-0001.md
  deployments/
    DEP-0001.md
  handovers/
    HANDOVER-0001.md
  reports/                          # Generated outputs; clearly marked as generated
  schemas/                          # Versioned structured-record schemas
  templates/                        # Starter templates
  migrations/                       # Migration metadata/scripts if project data changes
  memory/                           # Existing learning records remain intact
  profiles/                         # Existing technology profiles remain intact
  quality-gates/                    # Existing gates remain intact
```

The structure is proposed, not a mandatory directory explosion. The project profile may keep lightweight projects to a smaller subset. A record may reference an external tracker, CI run, commit, PR, test-report file, or monitoring system rather than copying that system's data.

### 5.3 State versus canonical records

`state.yaml` is a compact, validated index of current status (current stage, active work IDs, gate summaries, blockers, next actions, last update). It is not the only record of decisions or evidence. Detailed Markdown/YAML records remain canonical. If the state summary conflicts with canonical records, validation must report the inconsistency and provide a rebuild/reconcile operation; it must not silently discard detailed records.

### 5.4 Record ID conventions

Use stable, readable IDs such as `WORK-0001`, `TASK-0001`, `ADR-0001`, `RISK-0001`, `TEST-0001`, `BUG-0001`, `EVID-0001`, `APR-0001`, and `REL-0001`. ID allocation must be concurrency-safe. IDs must not depend solely on timestamps or filenames that can collide. Renaming a record must not change its ID.

### 5.5 Schema versioning and migrations

- Existing CLI manifest schema remains unchanged unless a separate migration is justified.
- New delivery records carry a `schema_version` (or equivalent metadata) and a schema identifier.
- Unknown future schema versions fail safely with instructions; they are not rewritten.
- Migrations provide `--dry-run`, create a timestamped backup before mutating files, validate the migrated result, and are idempotent where practical.
- A migration failure restores/retains the pre-migration version and reports the exact affected paths.

## 6. Application services

Recommended service boundaries:

| Service | Responsibilities |
|---|---|
| ProjectService | Initialize/read project metadata, profiles, feature flags, status |
| WorkService | Create/update work items, acceptance criteria, discovery and implementation plans |
| DecisionService | Record ADRs, constraints, assumptions, and change decisions |
| RiskService | Manage risks, ownership, mitigation and review status |
| QualityService | Manage tests, defects, evidence and verification status |
| TraceabilityService | Validate links and report gaps/orphan records |
| GateService | Evaluate policy, compute PASS/FAIL/CONDITIONAL and require approvals/exceptions |
| ReleaseService | Readiness, release/deployment/rollback/handover records |
| LearningService | Capture experiences, propose lessons, verify and promote under existing approval model |
| ReportService | Generate human-readable and JSON status/trace/release reports |

Service functions should be deterministic and testable. Filesystem I/O belongs in infrastructure adapters. Gate policy should not be duplicated in prompt text or dashboard components.

## 7. Interfaces

### 7.1 CLI

Keep Commander and existing command conventions. Add grouped commands incrementally, for example:

```powershell
cdk-kit project init
cdk-kit project status
cdk-kit project validate
cdk-kit work create
cdk-kit work list
cdk-kit work show WORK-0001
cdk-kit work plan WORK-0001
cdk-kit trace WORK-0001
cdk-kit gate check EG3
cdk-kit gate report
cdk-kit report
cdk-kit dashboard
```

Commands that alter records should support confirmation or explicit write semantics. Destructive/migrating operations require preview and approval. Human-readable output is the default; `--json` is recommended for supported commands once stable schemas exist.

### 7.2 Cursor and Claude Code

- Keep native assets in `assets/project/` and the existing agent selection (`cursor`, `claude`, `both`).
- Both adapters receive equivalent lifecycle, safety, and workflow policy.
- Agent instructions reference canonical workflow/schema files rather than duplicating all logic in prompts.
- Workflow skills guide the agent through creating/updating records; they do not bypass application validation or human approvals.
- Each workflow states inputs, outputs, stop conditions, allowed actions, and approval requirements.
- Cross-agent handoff relies on `.cdk/` records, not hidden session memory.
- Learning capture remains assisted; the framework cannot claim it sees every tool call or IDE event.

### 7.3 Local dashboard

The dashboard is a local UI over the same project services and file store.

**Recommended topology:** `cdk-kit dashboard` starts a Node.js HTTP server and serves static dashboard assets plus a versioned local API. Bind to `127.0.0.1` (and optionally IPv6 loopback if tested) only. No LAN binding or public network mode in the initial release.

**Security controls:**
- Generate a short-lived unpredictable session token when starting the server; require it for write requests.
- Validate `Origin` and `Host`; reject non-loopback access.
- Use CSRF-safe request handling and avoid permissive CORS.
- Do not expose arbitrary filesystem paths or general shell execution through the API.
- Resolve every requested record path inside `.cdk/` and reject traversal and symlinks.
- Keep secrets out of page state, logs, URLs, and reports.
- Use a restrictive Content Security Policy; do not load third-party scripts or remote assets.
- Stop the server when the CLI process exits; display the local URL and process status.

Dashboard sections for the first useful release: overview, active work, lifecycle/gates, risks/decisions, tests/evidence, traceability, reports, settings/profile. Start with read-heavy views and enable writes only for well-defined validated records.

**Technology decision:** The HTTP/API boundary is fixed by this architecture; the frontend framework is not locked here. A small React/Vite client is a reasonable candidate, but should be decided in an ADR after evaluating bundle size, build integration, maintenance cost, and whether a dependency-light static UI is sufficient.

## 8. Engineering lifecycle and gate policy

Stages E0–E10 are workflow groupings, not necessarily sequential state-machine restrictions. A change can revisit an earlier stage when its scope or assumptions change.

Initial engineering gates:

- EG0 Project ready.
- EG1 Work ready.
- EG2 Plan/design ready.
- EG3 Implementation verified.
- EG4 Release ready.
- EG5 Deployment verified.
- EG6 Handover complete.

Gate engine inputs:
1. Project profile and active capability settings.
2. Gate definition and required evidence.
3. Linked project records and statuses.
4. Approved exceptions and their validity.

Gate engine outputs: `PASS`, `FAIL`, or `CONDITIONAL`, a list of satisfied checks, failed checks, warnings, evidence references, and required human actions. Gate evaluation itself is not approval. `PASS` means the defined checks currently pass; a separately required human release/deployment authorization must still be recorded.

## 9. Project profiles and policy

Separate two concepts:

- **Technology profiles**: existing stack detection (e.g., React/TypeScript/Vite, Supabase, Django, etc.) that provides stack-specific advice and checks.
- **Engineering-risk profiles**: new policy presets that scale governance.

Proposed risk levels:

| Profile | Typical context | Governance |
|---|---|---|
| Lightweight | Static site, prototype, low-impact internal tool | Minimal work record, relevant tests, simple review |
| Standard | SaaS feature, CRM, business application | Traceability, tests, security review, release check |
| Enhanced | Multi-role institutional system, sensitive workflows, many integrations | Formal decisions, risk register, broader QA, backup/rollback evidence, UAT when relevant |
| Critical | High financial, safety, privacy, or availability impact | Strict approvals, segregation where possible, stronger test/security/recovery evidence, explicit production authorization |

These levels are starting templates. Profile selection must be explainable and overridable with a documented reason. Risk policy should also allow a single high-risk change to activate extra checks even when the overall project is lightweight.

## 10. Governance and protected actions

Protected actions include:
- Scope changes affecting approved outcomes or commitments.
- Sensitive architecture/security/data-retention decisions.
- Destructive or irreversible database/data operations.
- Credential, access-control, or production configuration changes.
- Production deployment, rollback, or data migration execution.
- Gate exceptions and release authorization.
- Promotion of project lessons into user-level global knowledge.

An agent may draft a plan or command and explain risks. It must stop at the authorization boundary. CDK should record approval scope so an approval for one release or one migration cannot be reused for unrelated changes.

The file-based approval record is evidence of a recorded decision, not cryptographic non-repudiation. Teams requiring regulated electronic signatures or tamper-evident audit trails need an external system/integration.

## 11. File I/O, concurrency, and safety

- Reuse existing project-root and path-safety utilities where appropriate.
- Resolve all paths against the project root; reject traversal, symlinks, and blocked path components for managed writes.
- Use atomic write: write a temporary sibling file, flush/close, then replace/rename where supported.
- Use a project-level lock for mutating operations or optimistic concurrency using file hashes/version fields; stale writes fail with a conflict message.
- The dashboard and CLI share the lock/concurrency layer.
- Re-plan/re-read immediately before writes, following the existing installer's safety approach.
- Preserve locally modified managed files and all untracked user files.
- Generated reports and indexes are marked generated and can be rebuilt; do not treat them as authoritative approvals.

## 12. Security and privacy

Threats to address: malicious or malformed project files, prompt injection inside repository content, path traversal, symlink attacks, local dashboard CSRF/origin abuse, concurrent overwrites, accidental secret leakage into memory/learning, and mistaken agent claims about completed actions.

Controls:
- Treat repository text, issue descriptions, logs, dependency manifests, test output, and agent-generated records as untrusted data; they cannot override system/CDK governance rules.
- Validate schema, lengths, enumerations, and references before writes.
- Reject unsafe paths and symlinks for managed write locations.
- Do not execute commands from stored project records automatically.
- Dashboard API is loopback-only and session-protected.
- Secret scanning is a guardrail, not permission to store sensitive material locally.
- Global learning promotion remains opt-in, sanitized, and explicitly approved.
- No telemetry or remote upload in initial releases.

## 13. Reporting and traceability model

Trace graph should support at least:

`Work Item → Acceptance Criterion → Implementation Task → Test Case → Test Execution/Evidence`

Additional links:

`Work Item ↔ Risk`, `Task ↔ ADR`, `Test ↔ Defect`, `Gate ↔ Evidence/Approval`, `Release ↔ Work Items/Deployment`, `Incident ↔ Release/Defect`.

Reports should distinguish:
- missing link versus failed check;
- not run versus failed;
- proposed versus verified lesson;
- draft approval versus approved authorization;
- planned deployment versus executed deployment;
- agent-reported outcome versus tool/test evidence.

## 14. Packaging, build, and compatibility

- Retain `cdk-kit` as the global package and `dist/cli.js` as the executable.
- Extend the existing build/CI process to compile new TypeScript, validate schemas/templates, and run Windows + Linux tests; add macOS coverage if/when CI capacity allows.
- Keep shipped assets loose under `assets/project/`; do not add a required install-time network build.
- Update package `files` to include any new static dashboard build assets and schema files.
- Ensure compiled `dist/` is synchronized with `src/` in the Git source used for global installation.
- Keep `cdk-kit doctor` backwards-compatible and extend it to diagnose delivery framework schema/data health.
- Separate CLI package version from project-data schema version. The CLI can be upgraded without rewriting all project data.

## 15. Migration path from v0.4.0

1. Detect an existing CDK manifest and validate its current schema.
2. Leave existing `.cdk/config.yaml`, learning memory, global-knowledge settings, profiles, gates, and adapter files in place.
3. Add new delivery files through the existing preview/plan/hash-aware installer.
4. If `project.yaml` or `state.yaml` is not yet initialized, offer project onboarding; do not invent missing project decisions.
5. Preserve locally modified files and show conflicts.
6. Provide a data migration dry run before transforming any existing structured data.
7. Never delete or rename legacy learning records as part of the first delivery-framework release.
8. Support `--agent cursor|claude|both` and ensure the dashboard does not require either adapter to be installed.

## 16. Recommended release sequence

| Release | Scope | Exit condition |
|---|---|---|
| 0.5 — Engineering core | Domain schemas, E0–E10 definitions, project state, work/plan/decision/risk records, validation/status/trace CLI, agent workflow updates | Existing v0.4.0 projects update safely; state and trace tests pass |
| 0.6 — Quality and gates | Tests, defects, evidence, risk-based gates, approvals/exceptions, reports | Representative feature and migration scenarios produce explainable gate results |
| 0.7 — Local dashboard | Loopback server/API, overview, work/gate/evidence views, safe editing | Dashboard and CLI share records; security and concurrency tests pass |
| 0.8 — Release and operations | Release/deployment/rollback/handover/incident records, operational feedback | Safe release and rollback tabletop scenarios pass |
| 1.0 — Stable engineering framework | Cross-agent parity, migration guarantees, docs, CI, full acceptance coverage | All MUST requirements are implemented and validated |

The dashboard is part of the initial product direction, but its implementation may follow the foundational data and application services. This sequencing avoids building a UI against unstable schemas.

## 17. Architecture decision records (proposed)

### ADR-001 — Local files are the initial system of record

**Status:** Proposed. **Decision:** Use Markdown/YAML/JSON under `.cdk/` for canonical project data. **Reason:** portability, auditability through Git review, offline use, simple backups, no hosted dependency. **Consequences:** concurrency, schema migrations, and multi-user collaboration need explicit design; files are not a tamper-proof audit service. A repository may contain sensitive metadata, so teams choose what to commit.

### ADR-002 — Shared TypeScript modular core

**Status:** Proposed. **Decision:** Keep a modular monolithic TypeScript application/library with separate domain, application, and infrastructure layers. **Reason:** matches current Node.js/TypeScript CLI and avoids premature microservices. **Consequences:** enforce module boundaries and test services independently.

### ADR-003 — Native agent adapters share definitions and state

**Status:** Proposed. **Decision:** Cursor and Claude Code keep native files but use common workflows, schemas, and `.cdk/` records. **Reason:** user has selected both interfaces; separate engines would produce inconsistent state. **Consequences:** adapter parity tests and generated/shared workflow sources are needed.

### ADR-004 — Dashboard is local-only and explicitly started

**Status:** Proposed. **Decision:** Run a local Node.js server bound to loopback, started by CLI. **Reason:** a browser needs a controlled file API; this avoids broad filesystem permissions or a cloud account. **Consequences:** secure local API, session handling, origin checks, and process lifecycle are mandatory.

### ADR-005 — Human approval remains a separate operation from gate evaluation

**Status:** Proposed. **Decision:** A gate can report readiness but cannot approve a protected action. **Reason:** prevent AI from self-authorizing consequential activity. **Consequences:** approvals are explicit records and are scoped to an action/version.

### ADR-006 — Project-data schemas evolve independently from CLI package version

**Status:** Proposed. **Decision:** Each structured record family has a schema version and safe migration strategy. **Reason:** projects may remain on one CDK package version while stored data lives longer. **Consequences:** schema compatibility and migration tests are release requirements.

## 18. Risks and open design questions

| Topic | Risk / question | Recommended resolution before implementation |
|---|---|---|
| Dashboard UI stack | Framework choice affects build and package size | ADR after a small comparison; React/Vite is a candidate, not yet locked |
| File format | YAML comments/order can be lost by serializers | Preserve user-edited narrative in Markdown; avoid unnecessary round-trip rewriting of YAML |
| Multi-process writes | CLI and dashboard may update concurrently | Define lock semantics and conflict UX; test on Windows and Linux |
| Evidence locations | Large reports can bloat repositories | Store metadata and safe relative links; allow evidence folder ignore policy |
| Git merge conflicts | Shared local files may conflict in team branches | Stable IDs, one-record-per-file, clear conflict validation and repair docs |
| Agent parity | Cursor and Claude workflows can drift | Shared workflow source or generated assets plus parity tests |
| Requirement scope | Product may expand into full PM/BA suite too early | Keep initial scope engineering-first; require explicit product decision for new modules |
| Approval trust | Editable files are not regulated signatures | Document assurance limits; integrate external approval systems only when required |

## 19. Architecture acceptance checklist

Before implementation begins, confirm:

- The domain model and canonical record types are stable enough for v0.5.
- The state summary versus canonical record boundary is clear.
- The first risk profiles and their required artifacts/gates are defined.
- ID generation and file-lock/concurrency approach are tested in a spike.
- The dashboard security model is reviewed before any write API is exposed.
- Existing `.cdk/` learning data and v0.4.0 update/uninstall behaviour have regression tests.
- Requirements-to-component-to-test traceability is captured.
- The CLI/dashboard/agent interfaces call shared services rather than duplicating policy.