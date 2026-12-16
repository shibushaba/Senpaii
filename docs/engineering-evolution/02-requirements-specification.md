# CDK Requirements Specification — Engineering Delivery Framework

**Document ID:** CDK-REQ-001  
**Version:** 0.1 (Draft for approval)  
**Baseline:** CDK v0.4.0  
**Status:** Proposed; no implementation authorized by this document alone

## 1. Purpose

This specification translates the approved direction choices into testable product requirements for the next CDK evolution. It defines what the first engineering-first product should do and the quality constraints it must preserve. It is intentionally not a detailed specification for the deferred full business-analysis or enterprise project-management suite.

## 2. Confirmed product decisions

| Decision | Selected direction |
|---|---|
| Product direction | Engineering-first framework; broader business lifecycle is deferred |
| Initial interface | Both: CLI + native Cursor/Claude workflows, and local web dashboard |
| Project storage | Local project files (Markdown/YAML/JSON); no central database |

## 3. Priority model

- **MUST (P0):** required for a safe, usable first engineering-core release.
- **SHOULD (P1):** strongly desirable; may follow after the core is stable.
- **COULD (P2):** optional enhancement or future module.
- **OUT:** explicitly outside initial scope.

## 4. User classes

- Developer / project owner.
- Technical lead / reviewer.
- QA or release owner.
- Cursor agent.
- Claude Code agent.

AI agents are workflow participants, not independent authorities. A person remains accountable for approval-requiring decisions.

## 5. Functional requirements

### 5.1 Project setup and compatibility

| ID | Priority | Requirement | Acceptance criteria |
|---|---|---|---|
| FR-001 | MUST | CDK shall initialize the engineering framework in an existing project without replacing user-owned files. | A dry run lists planned changes; an existing untracked file is preserved; no application source path is changed by initialization. |
| FR-002 | MUST | CDK shall preserve the current hash-aware managed-file ownership model. | An unchanged managed file may be updated; a locally modified managed file is skipped and reported; uninstall removes only unchanged managed files. |
| FR-003 | MUST | CDK shall preserve the existing `.cdk/` learning memory, technology profiles, quality gates, and both agent adapters. | A v0.4.0 project can be updated without losing its existing memory or user-edited configuration. |
| FR-004 | MUST | CDK shall offer a project setup command that records project name, repository root, technology profile, engineering-risk profile, and enabled capabilities. | `project init` or equivalent produces validated project metadata and reports detected/selected profiles. |
| FR-005 | MUST | CDK shall provide a validation/doctor operation for the new project data. | Invalid YAML, unsupported schema versions, missing required fields, and broken references produce actionable errors and non-zero exit status. |

### 5.2 Engineering lifecycle and project state

| ID | Priority | Requirement | Acceptance criteria |
|---|---|---|---|
| FR-006 | MUST | CDK shall define the engineering lifecycle stages E0–E10 and their entry/exit criteria. | Stage definitions are versioned data/templates; status output identifies current stage and required outputs. |
| FR-007 | MUST | CDK shall support project profiles that tailor required artifacts and gates by risk. | A low-risk project does not require every enterprise artifact; a critical profile activates stricter checks. |
| FR-008 | MUST | CDK shall maintain a structured project state summary. | State records stage, active work, gate statuses, blockers, approvals, and next actions; status can be rebuilt or validated against canonical records. |
| FR-009 | SHOULD | CDK shall allow projects to enable/disable optional lifecycle capabilities. | A project can omit optional QA or deployment workflows without corrupting core state. |

### 5.3 Work intake, discovery, and planning

| ID | Priority | Requirement | Acceptance criteria |
|---|---|---|---|
| FR-010 | MUST | CDK shall create and manage engineering work items with stable IDs. | A work item captures title, type, problem/context, expected outcome, scope, priority, owner, status, acceptance criteria, constraints, and risk. |
| FR-011 | MUST | CDK shall support repository discovery and impact reports attached to a work item. | Discovery records include inspected areas, dependencies, assumptions, potential impact, and unknowns; no claim is made about uninspected paths. |
| FR-012 | MUST | CDK shall support implementation plans with bounded tasks and explicit verification steps. | Each task has an ID, objective, affected areas, dependencies, acceptance/verification, and completion status. |
| FR-013 | SHOULD | CDK shall record requirement changes and scope changes. | A change record identifies what changed, reason, impact, requested by, decision, and date. |
| FR-014 | MUST | CDK shall support lightweight technical decisions and ADRs. | A decision includes context, options, decision, consequences, status, date, and approver where approval is required. |
| FR-015 | SHOULD | CDK shall support risks and assumptions. | Risks include likelihood/impact or severity, mitigation, owner, status, and related work items. |

### 5.4 Implementation workflow and agent support

| ID | Priority | Requirement | Acceptance criteria |
|---|---|---|---|
| FR-016 | MUST | CDK shall provide a standard ANALYZE → PLAN → REVIEW → EXECUTE → VERIFY → DOCUMENT → CLOSE workflow. | Each agent workflow explains required inputs, expected outputs, stop conditions, and human approval points. |
| FR-017 | MUST | Cursor and Claude Code shall use the same workflow definitions and project data. | Equivalent task performed through either adapter reads/writes the same `.cdk/` records and follows the same policy. |
| FR-018 | MUST | CDK shall prevent agent instructions from implying unapproved authority. | Agent workflows require human authorization for protected actions and explicitly state that a draft or recommendation is not an approval. |
| FR-019 | SHOULD | CDK shall support task-to-code-change references. | A work item can reference files, commits, pull requests, or other external identifiers without requiring CDK to manage those systems. |

### 5.5 Quality, traceability, and evidence

| ID | Priority | Requirement | Acceptance criteria |
|---|---|---|---|
| FR-020 | MUST | CDK shall link work items, acceptance criteria, implementation tasks, tests, defects, and evidence. | Trace report shows missing links and orphaned records; IDs are stable and validated. |
| FR-021 | MUST | CDK shall record test cases and execution results. | A test record includes scope, type, preconditions, steps or command, expected result, actual result, status, date, and evidence reference. |
| FR-022 | MUST | CDK shall record defects and retest/regression outcomes. | A defect includes severity, priority, reproduction, expected/actual, environment, owner, fix reference, retest, and closure status. |
| FR-023 | MUST | CDK shall distinguish planned, executed, passed, failed, blocked, and not-run tests. | A test cannot be marked executed/passed without an execution result and evidence or a documented rationale accepted by profile policy. |
| FR-024 | SHOULD | CDK shall support security, performance, accessibility, migration, backup, and recovery evidence as typed evidence categories. | Evidence can be linked to a work item, risk, gate, or release. |
| FR-025 | MUST | CDK shall generate a project traceability report. | Report identifies requirements/criteria without tasks, tasks without tests, failed or unexecuted tests, open critical defects, and gate blockers. |

### 5.6 Gates and approvals

| ID | Priority | Requirement | Acceptance criteria |
|---|---|---|---|
| FR-026 | MUST | CDK shall evaluate stage/gate readiness against profile-specific criteria. | Gate result is PASS, FAIL, or CONDITIONAL with a detailed checklist and evidence links. |
| FR-027 | MUST | CDK shall record human approvals as explicit records. | Approval records identify approver, decision, scope, date, comments, risks accepted, and evidence reviewed. |
| FR-028 | MUST | CDK shall not convert a CONDITIONAL result into PASS without satisfying the conditions or an authorized exception. | An exception identifies owner, rationale, mitigation, expiry/review point, and authorized approver. |
| FR-029 | MUST | CDK shall mark high-impact actions as approval-required. | Protected action attempts without an approval record are blocked or left as instructions requiring a person to perform them. |

### 5.7 Local dashboard

| ID | Priority | Requirement | Acceptance criteria |
|---|---|---|---|
| FR-030 | MUST | CDK shall provide a local dashboard started explicitly by the user. | A CLI command starts the service; it binds only to loopback and stops when the process exits. |
| FR-031 | MUST | Dashboard shall show project summary, active work, lifecycle status, gates, blockers, and next actions. | Values are read from the same project files used by CLI; no separate database copy is authoritative. |
| FR-032 | MUST | Dashboard shall allow safe read/write operations for supported records. | Valid edits are schema-validated and atomically persisted; invalid edits show actionable errors. |
| FR-033 | MUST | Dashboard shall enforce local origin/session protections. | Requests from untrusted origins are rejected; write requests require a short-lived local session token and CSRF-safe handling. |
| FR-034 | SHOULD | Dashboard shall display evidence and traceability relationships. | Users can navigate from a work item to criteria, tasks, tests, defects, decisions, and release evidence. |

### 5.8 CLI, reporting, and learning

| ID | Priority | Requirement | Acceptance criteria |
|---|---|---|---|
| FR-035 | MUST | CDK shall expose commands to initialize, validate, show status, manage work items, validate gates, and produce reports. | Commands support help, clear errors, exit codes, and non-destructive preview where applicable. |
| FR-036 | SHOULD | CDK shall support JSON output for automation in addition to human-readable output. | JSON output is documented, stable within a schema version, and contains no secrets. |
| FR-037 | MUST | CDK shall keep learning capture separate from lesson verification and global promotion. | New lessons are proposed; verification and global promotion require explicit human approval. |
| FR-038 | SHOULD | CDK shall support a project engineering report. | Report summarizes current state, open work, key decisions/risks, QA status, and release readiness. |

### 5.9 Safety and project data

| ID | Priority | Requirement | Acceptance criteria |
|---|---|---|---|
| FR-039 | MUST | CDK shall keep project records local by default and make no required network calls. | Core setup/status/validation/report/dashboard operations function offline after installation. |
| FR-040 | MUST | CDK shall warn against storing secrets or sensitive customer data in project records and scan high-risk fields before global lesson promotion. | Sensitive-content detection blocks or redacts global promotion; project records do not claim to be a secret store. |
| FR-041 | MUST | CDK shall maintain schema versions and safe migrations for structured records. | Unknown future schemas are rejected safely; migrations support dry-run and backups before writes. |
| FR-042 | MUST | CDK shall use atomic writes and protect against conflicting concurrent updates. | Writes use temporary files/rename and a project lock or optimistic version check; failed writes do not leave truncated state. |

## 6. Non-functional requirements

| ID | Priority | Requirement |
|---|---|---|
| NFR-001 | MUST | Maintain Node.js 20+ compatibility unless formally changed. |
| NFR-002 | MUST | Support Windows, macOS, and Linux file systems with documented path handling. |
| NFR-003 | MUST | Preserve strict TypeScript checks and automated unit/integration tests. |
| NFR-004 | MUST | Core CLI and local dashboard operations must not require network access. |
| NFR-005 | MUST | No telemetry, analytics collection, or background watcher in the initial release. |
| NFR-006 | MUST | Dashboard network binding must be loopback-only by default; remote exposure is out of scope. |
| NFR-007 | MUST | Project records must be human-readable and version-control friendly. |
| NFR-008 | MUST | A schema validation error must identify file, field/path, and repair guidance. |
| NFR-009 | MUST | File updates must be atomic and preserve user-owned or modified files. |
| NFR-010 | MUST | Dashboard and CLI must not silently overwrite changes made by another process or user. |
| NFR-011 | SHOULD | A typical status/validation operation should complete quickly for a normal-sized repository; performance targets must be measured before release rather than claimed in advance. |
| NFR-012 | MUST | No external database, vector store, cloud service, or agent model API is required for local core operation. |
| NFR-013 | MUST | CLI and dashboard access must respect file permissions of the current user; no elevated privilege is required. |
| NFR-014 | MUST | Records and reports must distinguish evidence-backed facts from assumptions, proposed actions, and unverified agent statements. |

## 7. Lifecycle and gate requirements

The engineering stages E0–E10 are defined in the Product Vision. The first release should use a small set of gates rather than one approval ceremony per stage:

| Gate | Checkpoint | Minimum focus |
|---|---|---|
| EG0 — Project ready | Before managed work begins | Project data valid, profile selected, repository context known |
| EG1 — Work ready | Before implementation planning is approved | Outcome, scope, acceptance criteria, constraints, and risk are clear |
| EG2 — Plan/design ready | Before implementation | Impact reviewed, tasks bounded, architecture/data/API decisions captured when needed |
| EG3 — Implementation verified | Before review completion | Acceptance checks run, test status truthful, no unexplained critical defect |
| EG4 — Release ready | Before release authorization | Review complete, traceability acceptable, release notes/config/migration/recovery prepared |
| EG5 — Deployment verified | After approved deployment | Smoke checks and operational verification recorded; rollback status known |
| EG6 — Handover complete | When operational ownership transfers | Owner/support/known issues/runbook and monitoring expectations recorded |

Gate results are PASS, FAIL, or CONDITIONAL. Conditional acceptance must have an explicit exception and authorized owner. Not every gate applies to every low-risk change; the project profile determines applicability.

## 8. Core data records

| Record | Required core fields |
|---|---|
| Project | ID, name, schema version, stack/profile, risk profile, enabled capabilities |
| Work item | ID, title, type, context, outcome, scope, priority, acceptance criteria, status |
| Discovery | ID, work-item reference, inspected scope, findings, dependencies, assumptions, unknowns |
| Plan/task | ID, parent work-item, objective, affected areas, dependencies, verification, status |
| Decision / ADR | ID, context, options, decision, consequences, status, approver if applicable |
| Risk | ID, description, likelihood/impact, mitigation, owner, status, linked work |
| Test | ID, linked criterion/task, type, method, expected/actual, status, execution date, evidence |
| Defect | ID, severity, priority, reproduction, expected/actual, owner, fix, retest, status |
| Evidence | ID, type, source/path, date, result/summary, related records |
| Approval | ID, gate/action scope, approver, decision, date, comments, accepted risks, evidence |
| Release/deployment | ID, version/artifact, changes, migration/config notes, checks, rollback, approvals |
| Learning capture | ID, source phase, experience, evidence, proposed lesson status |

IDs are stable within the project. References must be validated. Detailed record schemas will be separate JSON Schema/YAML schema assets and must carry explicit schema versions.

## 9. Acceptance scenarios

### AS-01 — Small bug fix

Given a low-risk project, a developer creates a bug-fix work item with a clear acceptance criterion. CDK records repository discovery, a small task, the relevant test, test result, review result, and completion. It does not require a full architecture document, UAT pack, deployment record, or business process map unless project policy says otherwise.

### AS-02 — Database migration

Given a project with a database-change gate, the developer records the migration plan, schema impact, backup/restore expectations, tests, and rollback/recovery notes. Gate validation fails or remains conditional while required evidence or approval is missing. A successful test report alone does not authorize production execution.

### AS-03 — Cross-agent handoff

A task started in Cursor is paused. Claude Code opens the same project and reads the same active work item, plan, decisions, and test status. It continues without a separate memory import or divergent state store.

### AS-04 — Dashboard and CLI consistency

A user updates a risk owner from the dashboard. A subsequent CLI status/report command displays the new owner from the persisted file. No dashboard-specific database is created.

### AS-05 — Local file safety

A project record is modified manually after CDK initialization. Running update preserves the local edit and reports the conflict. A schema migration offers a dry run and backup before applying an intentional data migration.

### AS-06 — Gate exception

A release gate has one accepted non-critical risk. Gate status is CONDITIONAL until a named authorized person records an exception with mitigation and review/expiry. The agent cannot self-approve the exception.

## 10. Out-of-scope requirements

The initial release does not require complete BRD/SRS/FRD workflow authoring, stakeholder/RACI management, business-process mapping, budget/resource planning, portfolio dashboards, hosted collaboration, multi-user permissions, autonomous production deployment, CI/CD orchestration, or automatic observation of all agent activity.

## 11. Requirement traceability

The implementation plan must map each MUST requirement to: architecture component, schema or command, agent/dashboard workflow where applicable, and one or more automated acceptance tests. A requirement is not complete until its acceptance criteria have test evidence or a clearly documented manual verification result.