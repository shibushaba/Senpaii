# CDK Engineering Delivery Core

This layer adds versioned engineering project metadata and state on top of the existing CDK installer and learning memory. Cursor and Claude Code share the same files under `.cdk/`.

## Initialize
Run `cdk-kit init --agent both` first. Then run `cdk-kit project init --risk-profile standard` to preview metadata creation, and repeat with `--yes` to write it.

## Inspect and validate
- `cdk-kit project status` shows project, risk, current phase and work counts.
- `cdk-kit project validate` checks project/state/catalog/work-item consistency.
- `cdk-kit phase list` shows E0–E10 progress.

## Work items
Preview a record with `cdk-kit work create "Title" --type feature --priority high --acceptance "Expected behaviour"`; add `--yes` to save it. Use `cdk-kit work list` and `cdk-kit work update WORK-0001 --status in-progress --yes`.

Work items are one JSON record per file under `.cdk/work-items/`. Writes use a project lock and refuse to overwrite existing records. If a process is interrupted and leaves `.cdk/.delivery.lock`, verify that no CDK process is active before removing the stale lock manually.

## Lifecycle
Advance one step at a time with `cdk-kit phase advance --approved-by "Name / role" --evidence "Evidence reviewed" --yes`. The approval is a human-entered project record, not an authenticated signature. CDK does not prove that the named person approved it.

## First-slice boundaries
This release does not yet implement implementation-plan CRUD, full risk/decision/defect/test evidence management, computed quality gates, the local dashboard, deployment automation or multi-user collaboration. Those are later delivery milestones. CDK does not commit, push, deploy or install application dependencies.
