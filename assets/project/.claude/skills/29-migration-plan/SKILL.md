---
name: 29-migration-plan
description: CDK workflow migration plan.
---

Create a safe migration plan for [DATA / SCHEMA / SERVICE CHANGE].

Inspect current state and consumers. Include preconditions, compatibility window, expand-and-contract sequence where appropriate, backfill, batching, idempotency, observability, validation, rollback/forward-fix, backup and deployment ordering. Identify lock/downtime risks and data-loss hazards.

Do not execute migration commands or modify production data.
