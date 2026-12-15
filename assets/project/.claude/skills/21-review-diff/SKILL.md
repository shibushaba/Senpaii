---
name: 21-review-diff
description: CDK workflow review diff.
---

Review the current working-tree diff only. Do not edit files.

Check for accidental changes, incomplete implementations, debug code, secrets, unsafe defaults, missing error handling, broken contracts, untested behavior, generated files and unrelated formatting. Inspect enough surrounding context to understand each finding.

Return findings ordered by severity with file/line evidence. If no issues are found, state the scope and checks performed; do not imply a complete audit.
