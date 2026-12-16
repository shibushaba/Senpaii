# CDK Architecture Review Checklist

Use this checklist to review the draft before implementation.

## Product decisions already selected
- [x] Engineering-first product direction.
- [x] Both interface families: CLI + native Cursor/Claude workflows, and local dashboard.
- [x] Local project files as the system of record.

## Decisions requiring review or confirmation
- [ ] Confirm the E0–E10 engineering lifecycle and whether any stage names need adjustment.
- [ ] Confirm four engineering-risk profiles: Lightweight, Standard, Enhanced, Critical.
- [ ] Confirm initial gates EG0–EG6 and which ones are mandatory for v0.5.
- [ ] Confirm whether `.cdk/work-items/` and related record directories should be tracked by Git by default, ignored by default, or governed by a project setting.
- [ ] Confirm one-record-per-file Markdown as canonical for work items, ADRs, risks, tests, and defects.
- [ ] Confirm the dashboard is strictly local-only for v1.0.
- [ ] Select dashboard frontend stack after a small technical spike.
- [ ] Approve project lock / optimistic concurrency strategy after Windows and Linux tests.
- [ ] Confirm protected-action list and approval scope semantics.
- [ ] Confirm whether `cdk-kit project init` should be a separate command or integrated with current `cdk-kit init`.
- [ ] Confirm exact v0.5 MUST requirements and move the remaining features into 0.6+.

## Implementation authorization
Implementation should start only after the product requirements baseline and key architecture decisions are accepted. A sensible first implementation slice is project metadata/state schemas + validation + status CLI, with existing installer/learning regressions covered. The dashboard should follow the stable application services and schemas.