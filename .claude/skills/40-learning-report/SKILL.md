---
name: 40-learning-report
description: CDK workflow learning report.
---

Produce a learning report for this project. Read the records; do not rewrite them.

1. Count files in `.cdk/experiences/`, `.cdk/lessons/proposed/`, `.cdk/lessons/verified/`, `.cdk/lessons/rejected/`, `.cdk/decisions/`, `.cdk/workflows/`, `.cdk/uat/`, and `.cdk/incidents/`. Ignore `.gitkeep`.
2. List verified lessons that match the current stack in `.cdk/activation.yaml`, and proposed lessons that are blocked on evidence.
3. Point out contradictions, duplicates, and lessons that cite no source.
4. Name the records a new contributor should read first for this repository.
5. If global knowledge is enabled, list global summaries from `.cdk/global-mirror/INDEX.md` that look relevant and still need a human to decide whether they apply. If it is disabled, say that promotion has not been turned on.
6. Recommend at most five next captures. Do not create them in this command.
7. Do not verify, reject, or promote anything. Do not present proposed lessons as established practice.
8. End with the counts, the top gaps, and the single highest-value lesson to review next.
