## 0.5.0 — Engineering delivery core (initial slice)
- Add versioned project metadata and delivery state in `.cdk/project.json` and `.cdk/state.json`.
- Add the E0–E10 engineering lifecycle and four risk-profile definitions as project-local assets.
- Add project status and validation commands, JSON output, engineering work-item creation/list/status updates, and evidence-backed sequential phase transitions.
- Add a shared project write lock and atomic state-file updates; stale locks fail closed and require manual verification before removal.
- Add equivalent Cursor commands and Claude Code skills for project status, work intake, and phase advancement.
- Preserve the existing installer manifest, technology profiles, quality gates, and project learning engine.

# Changelog

## 0.4.0 — Multi-agent support
- Add native Claude Code adapter using `CLAUDE.md`, `.claude/rules/` and `.claude/skills/`.
- Add `cdk-kit init --agent cursor|claude|both` and matching agent selection for `update`.
- Port all 41 CDK command workflows into Claude Code skills and mirror the 14 engineering skills.
- Keep project memory, lessons, profiles and quality gates shared under `.cdk/`.
- Extend doctor diagnostics to recognize either native agent integration.
- Preserve existing and locally modified files through the existing SHA-256 manifest safety model.

## 0.3.3 — 2026-11-12

- Installing from Git no longer runs a `prepare` script. npm was linking the global command at a temporary clone and then deleting that clone, so `cdk-kit` could not find `dist/cli.js`. The built file ships in the repository and is installed as a normal file.

## 0.3.2 — 2026-11-12

- A global install from Git no longer needs TypeScript to be installed before `prepare` runs. The built `dist/` is part of the repository, and install uses it when the compiler is not available yet.

## 0.3.1 — 2026-11-12

- Global install from Git on Windows no longer calls a bare `tsc` command. `prepare` runs the TypeScript compiler with `node`, which is already on PATH when `tsc` is not.

## 0.3.0 — 2026-11-11

- Ships the Cursor Development Kit as loose files under `assets/project/`: 8 engineering rules plus learning rules, 30 engineering commands plus learning commands, 13 skills plus `cdk-learning`, 6 profiles, 8 quality gates, and 6 toolkit docs.
- The published `cdk-kit` executable is `dist/cli.js`, compiled from `src/` during `prepare`. The hand-maintained `bin/cdk-kit.js` is gone.
- Project setup writes `.cdk/activation.yaml` from repository evidence. Python/Django/FastAPI matches framework evidence rather than any `requirements.txt`. Active quality gates follow the matched profiles.
- Adds a local, opt-in learning library: `cdk-kit knowledge`, `promote`, `sync`, and `retract`. A lesson is copied into the user-level store only after `promote --yes`. Nothing is downloaded or uploaded.
- Cursor rules now tell the agent to consult project memory before acting and to propose a lesson after a fix, a failed attempt, a review, or a release.
- CI installs and smoke-tests the commit under test.

## 0.2.0 — 2026-11-11

- Added the global CLI, project manifest, and learning-memory starter.
- Documented the full v1.0 catalog before the catalog files were present. 0.3.0 is the release that actually installs them.

## 0.1.0 — 2026-11-11

- Initial project-local learning starter.
