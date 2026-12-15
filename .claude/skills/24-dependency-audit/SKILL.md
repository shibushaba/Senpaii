---
name: 24-dependency-audit
description: CDK workflow dependency audit.
---

Review dependencies relevant to [PROJECT / CHANGE].

Inspect manifests and lockfiles. Identify direct vs transitive dependencies, unused packages, version constraints, known advisories using available tooling, license or maintenance concerns where evidence is available, and supply-chain risks.

Do not upgrade packages automatically. Propose minimal changes, compatibility risks and verification steps. Never claim a dependency is vulnerability-free solely because a scan returned no findings.
