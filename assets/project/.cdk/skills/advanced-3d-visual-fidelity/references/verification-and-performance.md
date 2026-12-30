# Visual Verification and Performance

## Baseline
Before implementation, capture available evidence:
- Screenshot/render or preview.
- Camera, viewport and render settings.
- Engine version and target device.
- Existing frame-time/FPS/memory data, if measurable.
- Console/runtime warnings and known visual defects.

Use equivalent camera, scene state, resolution, lighting and quality settings for before/after comparisons.

## Visual review
Assess:
1. Art-direction and style fidelity.
2. Composition, focal hierarchy and silhouette readability.
3. Geometry and scale.
4. Material response and texture quality.
5. Lighting, shadow consistency and exposure.
6. Depth and atmosphere.
7. Camera and animation.
8. Aliasing, noise, ghosting, clipping and other artifacts.
9. Asset completeness and runtime errors.

If no rendered evidence is available, label the result "source-reviewed; visual result not verified."

## Performance
Measure where practical rather than guessing:
- Frame time and FPS under a reproducible workload.
- CPU and GPU time where tooling permits.
- Draw calls and visible object count.
- Triangle/vertex counts.
- Texture and render-target memory.
- Shader compilation and loading time.
- Particle count and overdraw.
- Shadow, reflection, volumetric and post-processing cost.

Record device, resolution, scene state, quality settings and measurement method. Do not invent metrics or compare measurements from materially different conditions.

## Optimization strategy
Prioritize measured bottlenecks. Consider instancing, LOD, culling, texture compression/resolution, geometry reduction, shader simplification, shadow/reflection quality, particle budgets and post-process passes. Preserve visual identity and functional correctness.

Do not run disruptive load tests or alter production systems without approval.

## Regression and completion
Check visual regressions, console errors, broken assets, animation stability, interaction and responsive quality. Inspect the final diff. Report verified outcomes separately from assumptions and unverified items.
