---
name: 15-senior-review
description: CDK workflow senior review.
---

Review the current changes like a strict senior engineer before merge or launch.

Inspect the actual diff, surrounding code, tests and relevant architecture. Prioritize findings by severity and likelihood. Focus on:
- Correctness and edge cases.
- Security, authorization and privacy.
- Data integrity and migration safety.
- Reliability, concurrency and failure handling.
- Performance and scalability.
- Maintainability and coupling.
- Test quality and missing regression coverage.
- Operational readiness and observability.

Return the top five actionable findings first, each with evidence, impact and a concrete fix. Also list checks performed and areas not reviewed. Do not rewrite code unless asked.
