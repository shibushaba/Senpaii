# CDK Product Vision — Engineering Delivery Framework

**Document ID:** CDK-PV-001  
**Version:** 0.1 (Draft for approval)  
**Product baseline:** CDK v0.4.0  
**Prepared:** 16 December 2026  
**Status:** Proposed; not yet approved for implementation

## 1. Executive summary

The Cursor Development Kit (CDK) will evolve from a toolkit installer and agent-guidance package into an **engineering delivery framework**: a repeatable operating layer that helps developers and AI coding agents move software work from a clearly understood request through discovery, technical planning, controlled implementation, verification, release preparation, deployment, and operational learning.

CDK will support **Cursor and Claude Code as native agent environments**, a **command-line interface**, and a **local web dashboard**. All interfaces will operate on one project-local file system under `.cdk/`. Markdown documents will hold human-readable project records; YAML will hold structured project state and configuration; JSON will be used for machine-oriented manifests and indexes. There will be no required hosted service, central database, telemetry, or vector database in the initial architecture.

The product direction is deliberately engineering-first. CDK will help teams execute engineering work responsibly; it will not initially attempt to replace a business analyst, enterprise project-management suite, issue tracker, design platform, CI/CD platform, cloud provider, or service-monitoring product.

## 2. Product vision statement

**Make disciplined software delivery practical for every developer and AI coding agent by giving them one shared, evidence-based engineering workflow, one local project record, and clear human-controlled checkpoints.**

## 3. Product problem

AI coding tools make it easy to generate code, but they do not automatically ensure that a change is correctly understood, appropriately scoped, compatible with the existing repository, tested against meaningful risks, reviewed, documented, safely released, or handed over. Engineering context is often fragmented across prompts, chat sessions, issue descriptions, project files, terminal output, and individual memory.

CDK's current foundation provides reusable rules, commands, skills, technology profiles, quality gates, and local learning memory. The next product step is to connect these capabilities into a coherent engineering workflow with persistent state, traceability, approvals, and a usable status view—without abandoning the safety properties of the existing installer.

## 4. Target users

| User | Need | CDK value |
|---|---|---|
| Individual developer | A dependable process that does not create enterprise overhead | Guided workflows, lightweight gates, local project context |
| AI-assisted developer | Consistent instructions across Cursor and Claude Code | Native adapters using the same project state and definitions |
| Technical lead / reviewer | Visibility into scope, architecture decisions, risks, test evidence, and readiness | Traceability, review records, gate reports, decision log |
| QA / release owner | Evidence that requirements were tested and release risks are known | Test/defect/evidence records and release-readiness checks |
| Small delivery team | Shared local project records without adopting another hosted system | File-based records that can be version-controlled and reviewed |

## 5. Core value proposition

CDK brings together four capabilities:

1. **A guided engineering lifecycle** — clear stages, workflow templates, and completion criteria.
2. **A shared project record** — requirements, work items, plans, decisions, risks, tests, evidence, approvals, releases, and learning stored in the project.
3. **Consistent AI-agent behaviour** — Cursor and Claude Code use equivalent rules and workflows, and read/write the same records.
4. **Visible governance without bureaucracy** — risk-based checks, explicit evidence, and human approval for sensitive actions.

## 6. Product principles

- **Engineering-first, not engineering-only forever.** The first release concentrates on engineering delivery; the architecture leaves room for optional upstream business-analysis modules later.
- **One project, one source of truth.** Interfaces are views and entry points, not separate stores of project state.
- **Files first.** Project data remains inspectable, portable, diffable, and suitable for Git.
- **Evidence over assertion.** A task is not complete because an agent says it is complete; completion is linked to tests, review, evidence, and acceptance criteria.
- **Human authority at consequential boundaries.** Agents may draft and recommend. People approve scope changes, high-impact design choices, destructive data operations, production changes, release authorization, and any exception to a gate.
- **Risk-based proportionality.** Small changes should not be forced through enterprise ceremonies. Controls scale with system criticality, data sensitivity, financial impact, integrations, and failure impact.
- **Adapters, not separate engines.** Cursor and Claude Code receive native interfaces over shared workflows, schemas, and state.
- **Safe by default.** No silent overwrites, credential capture, autonomous global lesson promotion, background telemetry, unapproved deployment, or hidden network dependency.
- **Incremental adoption.** Existing projects can use CDK progressively without having to complete every stage or migrate all documentation on day one.

## 7. Product scope

### 7.1 Initial product scope

- Project initialization, technology-profile detection, and engineering-risk profile selection.
- Project context and engineering constraints.
- Work intake: problem/request, expected outcome, scope, acceptance criteria, constraints, and priority.
- Repository discovery and impact assessment.
- Technical task planning and implementation plans.
- Lightweight architecture records, API/data contracts, and architecture decision records (ADRs) where needed.
- Controlled implementation workflows for small, reviewable changes.
- QA planning, test evidence, defect records, security checks, and regression awareness.
- Requirement-to-work-to-test-to-evidence traceability.
- Risk-based engineering gates and explicit approval records.
- Release readiness, deployment checklist, rollback/recovery record, handover, and operational feedback capture.
- CLI, native Cursor commands/rules/skills, native Claude Code commands/rules/skills, and local dashboard.
- Project-local learning capture with verification and explicit human approval before global promotion.

### 7.2 Explicitly deferred

- Full business discovery and business-process transformation suite (stakeholder workshops, AS-IS/TO-BE mapping, full BRD/FRD/SRS authoring as a mandatory workflow).
- Full programme/project-management replacement (resource planning, financial tracking, portfolio management, critical-path scheduling, enterprise RACI administration).
- Full UI design/prototyping canvas or design-system editor.
- Replacement of GitHub/Jira/Linear, CI/CD platforms, cloud hosting, observability products, test-management systems, or identity providers.
- Hosted collaboration, cross-machine cloud sync, multi-user server, SaaS tenancy, analytics/telemetry, AI model hosting, vector search, or autonomous background agents.
- Automatic production deployment or autonomous approval of release gates.

These exclusions are product boundaries for the initial evolution, not claims that the concepts are unimportant. They can be considered as optional integrations or modules after the engineering core is proven.

## 8. Engineering lifecycle

The initial workflow is a practical engineering path rather than a mandatory waterfall sequence:

| Stage | Purpose | Typical output |
|---|---|---|
| E0 — Project context | Establish repository, stack, constraints, risk profile, and operating assumptions | Project profile and context |
| E1 — Work intake | Understand the request and define a testable outcome | Work item, acceptance criteria, constraints |
| E2 — Repository discovery | Inspect existing implementation and identify impact/dependencies | Discovery and impact report |
| E3 — Technical plan | Break work into bounded, sequenced, reviewable tasks | Implementation plan and risks |
| E4 — Design / decision | Record only the architecture, data, API, security, or UX decisions needed | ADRs, contracts, design notes |
| E5 — Development preparation | Confirm branch/environment/configuration/test prerequisites | Readiness checklist |
| E6 — Implementation | Execute one approved task at a time | Code changes and linked task status |
| E7 — Verification | Test acceptance criteria, regressions, security, and failure paths | Test results, defects, evidence |
| E8 — Review and release readiness | Review diff, traceability, documentation, risks, and release conditions | Review record and release decision |
| E9 — Deployment and recovery | Execute an approved deployment plan and verify operational health | Deployment record, smoke tests, rollback evidence |
| E10 — Handover and operations feedback | Capture ownership, known issues, monitoring/support notes, and learning | Handover and operational feedback |

Stages may be skipped, combined, revisited, or made conditional according to the project profile and change risk. A bug fix may use E1–E8 only; a production schema migration may require the full set of relevant checks. Business discovery can occur outside CDK initially, with a concise business outcome and constraints recorded at E1.

## 9. Product experience and interfaces

- **CLI:** predictable commands for initialization, validation, status, work items, plans, traceability, gates, reports, and dashboard startup.
- **Cursor adapter:** native rules, commands, and skills that invoke shared CDK workflows and maintain the project records.
- **Claude Code adapter:** native `CLAUDE.md`, rules, and skills with equivalent behaviour and shared project records.
- **Local dashboard:** a browser UI for project overview, current work, stage/gate status, risks, decisions, evidence, and recent activity. It runs only when started by the user and binds to loopback.

The CLI and dashboard are direct interfaces to the CDK core. Agent integrations are workflow clients. None may maintain a separate copy of canonical project state.

## 10. Success measures

The following are proposed validation measures, not existing product performance claims:

- A new project can be initialized and validated without modifying application source files.
- The same project status and records are visible from CLI, dashboard, Cursor, and Claude Code.
- A representative feature can be traced from work item and acceptance criteria through implementation tasks and test evidence to a review/release result.
- Re-running setup/update preserves user-owned and locally modified files.
- Gate results are explainable: every failure or conditional result identifies missing evidence or an unresolved risk.
- A developer can use the lightweight path for a small change without creating irrelevant artifacts.
- A team can inspect, diff, back up, and share project records through its existing version-control process.
- No production, destructive, or global-knowledge action is silently approved by an agent.

## 11. Product positioning

CDK is an **engineering delivery companion and governance layer for AI-assisted software development**. It is not another AI coding model. Its differentiation is the disciplined context and lifecycle around code generation: shared state, native agent workflows, traceability, evidence, and safe human-controlled gates.

## 12. Constraints and assumptions

- Existing baseline is CDK v0.4.0, a Node.js/TypeScript global CLI using Commander and loose assets under `assets/project/`.
- The current project memory, technology profiles, quality gates, and Cursor/Claude adapters are retained and extended.
- Node.js 20+ remains the runtime baseline unless a future compatibility decision changes it.
- Initial persistence is local project files. Git may be used by the project to share/version these files; CDK itself does not require a remote service.
- The dashboard is local-only in the initial release.
- CDK does not assume that agent events can be observed automatically. Records are created through explicit workflows, CLI/dashboard actions, or agent tool use in the project.
- The product must not claim tests, reviews, deployments, or approvals occurred unless supporting evidence is available.

## 13. Release direction

The recommended first evolution release is **CDK 0.5 — Engineering Delivery Core**: versioned project state and schemas, engineering lifecycle definitions, work-item/plan/decision/risk/evidence records, validation and status commands, and shared agent workflows. The local dashboard should be introduced as a visible interface over this core, not as a separate product or source of truth. More advanced QA, release, operations, and integrations can follow incrementally.