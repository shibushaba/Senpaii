---
name: 27-release-check
description: CDK workflow release check.
---

Prepare a release-readiness assessment for [VERSION / CHANGE].

Inspect project release docs, CI configuration, migrations, environment configuration and current diff. Check build/test status, compatibility, feature flags, observability, data migration, backup/restore, rollback/forward-fix, dependency changes and user-facing communication.

Produce a go/no-go recommendation with blockers, warnings, evidence and owner actions. Do not deploy or change production resources.
