---
name: 18-database-review
description: CDK workflow database review.
---

Review the proposed database change: [CHANGE].

Inspect schema, migrations, access patterns and repository conventions. Evaluate normalization, constraints, indexes, nullability, referential integrity, tenant boundaries, data retention, query patterns, transaction boundaries and concurrency.

For migrations, assess table size, lock risk, backfill strategy, compatibility during rolling deploys, rollback/forward-fix and backup needs. Propose a safe migration sequence and tests. Do not run migrations or destructive queries.
