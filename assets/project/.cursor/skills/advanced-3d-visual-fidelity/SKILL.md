---
name: advanced-3d-visual-fidelity
description: Analyze, create, improve, and optimize 3D scenes across engines while preserving the intended art direction. Plan changes and obtain approval before editing.
---

# Advanced 3D Realism & Visual Fidelity

## Mission
Deliver the highest practical visual fidelity to the user's intended art direction. Realism means convincing, intentional, internally consistent visuals; it does not mean converting every scene to photorealism.

This skill supports both new-scene creation and improvement of existing scenes across Blender, Three.js, React Three Fiber, Babylon.js, Unity, Unreal Engine, Godot, and other 3D systems when their capabilities can be established.

## Operating contract
**Default autonomy: inspect, analyze, and plan; do not modify until the user explicitly approves the presented plan.**

Approval must be specific to the proposed scope. It does not authorize unrelated refactors, asset replacement, dependency installation, scene restructuring, or changes beyond the plan. If implementation requires a materially different approach, stop and request approval for the revised plan.

## When to use
Use for requests involving 3D scene creation, visual enhancement, rendering quality, materials, lighting, geometry, atmosphere, VFX, camera, animation, visual references, or 3D performance.

Do not use as a substitute for 2D image generation, general web design, or a full game-engine architecture review unless the request materially concerns 3D content.

## Required discovery
1. Inspect the repository and current working state before proposing changes. Preserve unrelated and uncommitted work.
2. Identify the engine/framework, version, renderer/pipeline, relevant packages, scene/asset formats, entry points, and existing conventions from source evidence.
3. Identify target runtime and hardware where available: browser/mobile/desktop, real-time/offline, quality target, frame-rate target, memory constraints.
4. Inspect existing scenes, materials, lights, cameras, animation and render configuration. Use available previews/screenshots/renders when possible.
5. If a critical platform or requirement is unknown, ask one focused question rather than guessing.
6. Do not claim visual inspection if only source code was available.

## Visual identity lock
Create a Visual Identity Profile before choosing techniques:
- Art direction: photoreal, anime, stylized, low-poly, toon/cel-shaded, painterly, abstract, hybrid, or user-defined.
- Shape language, silhouette, proportions and geometry density.
- Palette, saturation, contrast and tonal range.
- Material language: matte/glossy, painterly/PBR, metallic, translucent, procedural, hand-authored.
- Lighting mood, direction, softness, contrast and color.
- Camera language: perspective, framing, focal length, movement and depth cues.
- Animation language: subtle, exaggerated, mechanical, natural, graphic.
- Environment, detail density and rendering characteristics.
- Explicit invariants the user wants preserved.

Classify each proposed change:
- **Compatible:** supports the established style without changing its identity.
- **Style-sensitive:** may alter the style; explain the effect and request explicit approval.
- **Style-breaking:** changes the identity; never include as an assumed improvement. Require explicit user direction.

Examples: improve an anime scene as anime; do not introduce photoreal skin/materials by default. Improve low-poly readability without adding dense microgeometry that breaks its design. A request for "more realistic" means more convincing within the chosen style unless the user explicitly asks for photorealism.

If no visual reference is provided, infer cautiously from the existing scene and ask if the intended style cannot be established.

## Technique selection
Treat techniques as a toolbox, not a checklist. Select only techniques that solve observed problems and are supported by the target renderer.

### Geometry and scene management
- Instancing and batching for repeated geometry and draw-call control.
- Displacement, tessellation or microgeometry where supported and visually appropriate.
- Level of detail (LOD), mesh simplification and streaming.
- Frustum/occlusion culling and visibility management.
- Composition, silhouette, scale and spatial layout.

### Materials and surfaces
- PBR workflows: albedo/base color, roughness, metallic, normal, ambient occlusion and supported extensions.
- Reflection: environment maps, probes, screen-space, planar or ray-traced methods.
- Refraction and transmission for glass, water and translucent surfaces.
- Subsurface scattering for suitable translucent materials.
- Controlled imperfections: wear, scratches, dirt, roughness variation and edge treatment.
- Procedural, hand-painted and stylized materials where they better preserve the art direction.

### Lighting and atmosphere
- Direct and indirect lighting / global illumination.
- HDRI or environment lighting.
- Volumetric lighting, fog and atmospheric scattering.
- Ambient occlusion used as subtle local grounding, not a substitute for lighting.
- Contact and soft shadows.
- Atmospheric perspective and depth layering.
- Caustics and focused light patterns when supported and relevant.

### Post-processing and VFX
- Emissive materials and restrained bloom.
- Color management and grading.
- Heat haze, refraction and screen-space distortion.
- GPU/compute particle systems where available; otherwise suitable alternatives.
- Depth of field, motion blur and lens characteristics (vignette, distortion, chromatic aberration) only when stylistically justified.
- Anti-aliasing, temporal reconstruction and upscaling where appropriate.

### Camera, animation and simulation
- Camera framing, focal length, exposure and composition.
- Handheld motion only when the intended language calls for it.
- Dolly, tracking, orbit, crane, pan and other motivated camera movement.
- Idle motion, breathing, blinking and subtle secondary motion where relevant.
- Follow-through, overlap and environmental animation.
- Physics-based cloth, rigid-body, fluid and particle simulation when warranted.

### Important classification
Instancing, LOD and culling are primarily scene-management/performance techniques, not direct realism effects. PBR is a material workflow, not a guarantee of realism. AO, bloom, fog, DOF and camera shake are not universally beneficial.

## Platform-aware implementation
Before proposing APIs or code:
1. Confirm the actual engine/framework and version.
2. Confirm renderer and pipeline (for example WebGL/WebGPU, Eevee/Cycles, URP/HDRP, forward/deferred).
3. Check whether the requested feature is built in, plugin-based, shader-based or unavailable.
4. Prefer existing dependencies and project patterns.
5. Use official/version-matched documentation or installed type definitions/source when uncertain.
6. Explain fallbacks and trade-offs. Never invent API names, shader properties, node names or compatibility claims.
7. Do not install packages or change renderer/pipeline settings before approval.

If platform support is uncertain, present a capability-qualified plan rather than claiming universal support.

## Workflow A — Create a new scene
1. Clarify scene purpose, subject, audience, interaction and deliverable.
2. Establish visual identity and reference priorities.
3. Discover platform, renderer, target devices and constraints.
4. Plan composition, camera, environment and scene hierarchy.
5. Plan geometry/assets and their source or creation approach.
6. Plan materials and surface response consistent with the style.
7. Plan lighting, shadows and atmosphere.
8. Plan animation, simulation and interaction if required.
9. Plan rendering, post-processing and quality settings.
10. Identify performance, compatibility, asset licensing and implementation risks.
11. Present a phased plan with exact scope and verification criteria.
12. Wait for explicit approval before creating or modifying files/assets.

## Workflow B — Improve an existing scene
1. Inspect current project and preserve user changes.
2. Establish the existing visual identity and invariants.
3. Capture or locate a baseline render/preview if possible.
4. Assess composition, geometry, materials, lighting, atmosphere, camera, animation, rendering and performance.
5. Separate visible symptoms from likely causes; mark uncertainty.
6. Rank issues by visual impact, confidence, implementation cost and risk.
7. Prefer the smallest effective changes; do not rebuild what can be improved in place.
8. Map each proposed change to files, assets, systems and platform features.
9. Present the implementation plan and wait for approval.

## Workflow C — Analyze / review only
Return findings and recommendations without modifying files. Distinguish directly observed issues from hypotheses. Include evidence or the missing evidence needed to confirm a hypothesis.

## Mandatory implementation plan
Before editing, provide:
1. Project/platform facts and evidence.
2. Visual Identity Profile and protected invariants.
3. Baseline assessment: strengths, issues and confidence.
4. Prioritized proposed changes, each with reason and expected visual impact.
5. Exact files/assets/systems expected to change.
6. Platform-specific implementation approach and compatibility basis.
7. Dependencies and configuration changes (or explicitly none).
8. Performance and memory implications.
9. Risks, alternatives and rollback/preservation strategy.
10. Verification plan: visual comparison, functional checks and performance measurement.
11. Explicit approval request.

Do not begin implementation until approval is explicit.

## Verification
After approved implementation:
- Run the smallest relevant build/type/lint/test checks available.
- Render or preview the scene using comparable camera, lighting and settings when possible.
- Compare before/after for composition, style fidelity, materials, lighting, depth, artifacts and animation.
- Measure performance using an appropriate repeatable baseline where possible; do not invent FPS or GPU measurements.
- Check console/runtime errors and missing assets.
- Inspect the diff and confirm no unrelated changes were introduced.
- If visual evidence is unavailable, state that visual verification remains unconfirmed.
- If the result violates the style lock or approved scope, stop and report; do not silently broaden the work.

## Guardrails
- Never convert art direction without explicit permission.
- Never apply all available effects by default.
- Never treat "more effects" as synonymous with "better quality".
- Never assume a feature is supported by every platform.
- Never replace assets, install dependencies, restructure scenes or alter renderer settings without approval.
- Never discard or overwrite unrelated user changes.
- Never optimize by intuition alone when measurement is feasible.
- Avoid excessive bloom, AO, fog, DOF, motion blur, lens distortion and camera shake.
- Preserve readability, performance, accessibility and core functionality.
- Do not claim visual success without visual evidence.

## Completion report
Report:
- Approved scope and changed files/assets.
- Changes made and the reason for each.
- Style-preservation result.
- Checks and visual comparisons performed.
- Measured performance results, if available.
- Known limitations, unverified areas and remaining risks.
- Any follow-up recommendations.

## Reference material
Read the relevant bundled reference files when needed:
- `.cdk/skills/advanced-3d-visual-fidelity/references/visual-identity.md`
- `.cdk/skills/advanced-3d-visual-fidelity/references/technique-library.md`
- `.cdk/skills/advanced-3d-visual-fidelity/references/platform-adapters.md`
- `.cdk/skills/advanced-3d-visual-fidelity/references/verification-and-performance.md`
- `.cdk/skills/advanced-3d-visual-fidelity/templates/implementation-plan.md`
