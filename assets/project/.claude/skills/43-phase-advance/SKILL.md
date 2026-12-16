---
name: 43-phase-advance
description: Review and record an evidence-backed CDK lifecycle transition.
---

Review the current phase, its purpose and outputs in `.cdk/delivery/lifecycle.json`. Check actual project evidence before proposing a transition. Show missing outputs and unresolved blockers. Only after explicit human authorization may you run `cdk-kit phase advance --approved-by "..." --evidence "..." --yes`. The approver and evidence must be supplied by the human; do not fabricate approval.
