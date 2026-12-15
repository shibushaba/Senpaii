---
name: 22-refactor-safely
description: CDK workflow refactor safely.
---

Refactor [MODULE / AREA] without changing externally observable behavior.

First document current behavior, interfaces and tests. Identify code smells and propose a minimal sequence. Preserve public contracts and data semantics. Add characterization tests if coverage is weak. Refactor in small steps, running relevant tests after each. Avoid combining unrelated feature changes. Report behavior equivalence evidence and remaining risk.
