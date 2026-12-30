# Senpaii — CDK Global CLI

**CDK Global CLI** installs the Cursor Development Kit into a project: rules, slash commands, skills, stack profiles, quality gates, and a project-local learning memory in `.cdk/`.

Current release: **0.5.0**. CDK supports Cursor and Claude Code through native agent adapters, with one shared project-learning core and an initial engineering-delivery layer. Project delivery records use local JSON/Markdown files under `.cdk/`; no central database or vector database is required.

## Requirements

- Node.js 20 or newer
- npm
- Git, when installing from a Git URL

## Install globally

From the default branch after this release is merged:

```powershell
npm install --global git+https://github.com/shibushaba/Senpaii.git
```

From a clone you are working on:

```powershell
npm install --global .
```

`prepare` compiles `src/` to `dist/cli.js`. That compiled file is the `cdk-kit` executable.

## Use CDK in a project

```powershell
cdk-kit init --agent cursor --dry-run
cdk-kit init --agent cursor
cdk-kit init --agent claude
cdk-kit init --agent both
cdk-kit doctor
cdk-kit status
cdk-kit profiles
cdk-kit project init --risk-profile standard
cdk-kit project status
cdk-kit project validate
cdk-kit work create "Add a feature" --type feature --priority high
cdk-kit work list
cdk-kit phase list
```

`init` prints the plan and asks before writing. `--agent` accepts `cursor` (the backward-compatible default), `claude`, or `both`. `cdk-kit init --yes` applies the plan without a prompt. `cdk-kit update --agent claude` reconciles the Claude Code adapter.

## Terminal commands

| Command | Purpose |
| --- | --- |
| `cdk-kit init` | Preview and install the toolkit |
| `cdk-kit doctor` | Check Node, the manifest, profiles, and gates |
| `cdk-kit status` | Show version, managed files, matched profiles, and active gates |
| `cdk-kit profiles` | List six profiles and the gates this stack activates |
| `cdk-kit update` | Reconcile CDK-managed files with this CLI version |
| `cdk-kit learn` | List Cursor learning commands and the terminal knowledge commands |
| `cdk-kit knowledge --query "terms"` | Search this project's `.cdk/` memory |
| `cdk-kit knowledge --query "terms" --global` | Also search the user-level library |
| `cdk-kit promote <verified-lesson> --dry-run` | Preview a sanitized global copy |
| `cdk-kit promote <verified-lesson> --yes` | Approve that copy into the local global library |
| `cdk-kit sync` | Rebuild the local index; refresh `.cdk/global-mirror/` only when the project opts in |
| `cdk-kit retract GLB-YYYYMMDD-001 --yes` | Move one approved global lesson into the local archive |
| `cdk-kit uninstall` | Remove unchanged CDK-managed files |
| `cdk-kit project init` | Preview or initialize delivery project metadata and lifecycle state |
| `cdk-kit project status` | Show current engineering phase, risk profile and work summary |
| `cdk-kit project validate` | Validate project metadata, state, lifecycle and work items |
| `cdk-kit work create/list/update` | Manage engineering work items with stable IDs |
| `cdk-kit phase list/advance` | Inspect E0–E10 lifecycle and record evidence-backed phase transitions |

## What gets installed

- 8 engineering rules (`00-core-contract` through `07-release-and-operations`) plus `08-learning-boundaries` and `09-proactive-learning`.
- 41 engineering and learning workflows as Cursor commands (`00-cdk-init` through `40-learning-report`) and Claude Code skills (`.claude/skills/`).
- Learning commands `00-cdk-init` and `31-learn` through `40-learning-report`.
- 14 engineering/specialist skills plus `cdk-learning` (15 total), available natively to Cursor and Claude Code.
- 6 technology profiles in `.cdk/profiles/`.
- 8 quality gates in `.cdk/quality-gates/`.
- Operating docs in `.cdk/docs/`.
- Advanced 3D Realism & Visual Fidelity specialist skill, with shared references/templates under `.cdk/skills/advanced-3d-visual-fidelity/`, native Cursor and Claude Code skill adapters, and Cursor commands `44-3d-master` through `48-3d-optimize`.
- Project learning memory plus delivery catalogs, schemas, and work-item storage under `.cdk/`.
- `.cdk/activation.yaml`, generated from the repository. It records which profiles matched and which gates are active.
- For Claude Code: a concise root `CLAUDE.md`, ten `.claude/rules/*.md` files and 56 native `.claude/skills/*/SKILL.md` workflows. Existing user-owned `CLAUDE.md` and `.claude/` files are preserved.

Profiles and gates are reference material. The agent should read matched profiles and active gates, then confirm the stack from source. They do not override the repository.

The proactive-learning rules tell both Cursor and Claude Code to search `.cdk/` before non-trivial work and to propose a lesson after a fix, a failed attempt, a review, or a release. Proposed lessons stay proposed until a person verifies them.

## Engineering delivery core (v0.5.0)

The first delivery slice adds `.cdk/project.json`, `.cdk/state.json`, the E0–E10 engineering lifecycle, four engineering-risk profiles, stable work items, validation, status, and sequential phase transitions. It also installs equivalent Cursor commands and Claude Code skills. Delivery metadata is separate from the existing learning memory and installer manifest.

Phase advances and work status changes are human-authorized record updates. The entered approver/evidence fields are project notes, not cryptographic signatures. A local file lock prevents concurrent delivery writers from silently colliding. See `.cdk/docs/DELIVERY-MANUAL.md` in an initialized project.

The first v0.5 slice does not yet include the local dashboard, computed quality gates, full test/defect/traceability management, or deployment automation; those remain later milestones.

## Global knowledge

The global library lives on the machine, at `$CDK_HOME` or `~/.cdk-kit` when `CDK_HOME` is unset. It is not inside the project and it is not shared over the network.

- Project memory in `.cdk/` is visible only to that project.
- `global_knowledge.enabled` defaults to `false`.
- `cdk-kit promote --yes` is the approval that copies one verified lesson into the library. A dry run writes nothing. Lessons that look like credentials are refused. A duplicate title is refused unless `--allow-duplicate` is passed.
- `cdk-kit sync` writes `.cdk/global-mirror/INDEX.md` only after the project sets `global_knowledge.enabled: true`.
- Editing `config.yaml` to enable that flag makes the file locally modified, so a later `cdk-kit update` will keep the edit.

## Safety model

- Files that are not in the CDK manifest are user-owned and are never overwritten.
- On update, a managed file is replaced only when its SHA-256 still matches the last installed version.
- Locally modified files are preserved and reported.
- Uninstall removes only unchanged managed files, plus a generated global-mirror index.
- The CLI does not modify application source, install project dependencies, commit, push, or deploy.

The manifest is `.cdk/cli-manifest.json`.

## Development

```powershell
npm install
npm run typecheck
npm test
```

See [Architecture](docs/ARCHITECTURE.md), [Installation](docs/INSTALLATION.md), [Security](docs/SECURITY.md), and [Changelog](CHANGELOG.md).
