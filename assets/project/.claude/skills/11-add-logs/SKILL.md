---
name: 11-add-logs
description: CDK workflow add logs.
---

We do not know where [FLOW] fails. Design a temporary diagnostic strategy.

Trace the flow and identify the smallest useful observation points. Recommend structured, correlation-friendly logs that reveal control flow and safe metadata without logging secrets, tokens, personal data or payloads unnecessarily.

Tell me:
- Where logs should be placed and what each proves.
- How to reproduce and collect output.
- Expected patterns for success and failure.
- How to remove temporary instrumentation.
- How to test after removal.

Ask before editing if logging changes are not explicitly authorized. Do not add noisy permanent logs.
