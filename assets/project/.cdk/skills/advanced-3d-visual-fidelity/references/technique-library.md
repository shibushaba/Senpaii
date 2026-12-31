# 3D Technique Library

Use this as a selection reference, not a checklist. For each candidate, state the observed problem, expected benefit, platform support, cost and style risk.

## Geometry and scene management
- **Instancing:** render repeated meshes efficiently; consider batching, per-instance variation and culling.
- **Displacement/microgeometry:** add real surface relief where silhouette, shadows or close-up detail benefit. Check tessellation/displacement support and geometry cost.
- **LOD:** reduce complexity with distance or screen-space size; prevent popping with suitable transitions.
- **Frustum/occlusion culling:** avoid processing invisible objects; confirm engine behaviour and scene partitioning.
- **Composition and silhouette:** improve shape readability, scale relationships, spacing and focal hierarchy.

## Materials
- **PBR:** choose base color/albedo, roughness, metallic, normal and supported auxiliary maps coherently. Respect color-space rules and texture conventions.
- **Reflections:** environment maps, probes, SSR, planar or ray-traced reflections have different accuracy, latency and cost. Choose by subject and renderer.
- **Refraction/transmission:** use for glass, water and translucent media; account for sorting, thickness, absorption and renderer limitations.
- **Subsurface scattering:** use for materials where light transport beneath the surface is visible; do not apply indiscriminately.
- **Imperfections:** add restrained roughness, wear, scratches, dirt or edge variation only when consistent with scale, use and art direction.
- **Stylized/hand-painted materials:** prefer them when physical shading would undermine the intended design.

## Lighting and atmosphere
- **Global illumination:** baked, probe-based, screen-space, voxel, path-traced or real-time methods differ by platform and scene.
- **HDRI/environment lighting:** useful for ambient illumination and reflections; match environment intensity and color to direct lights.
- **Volumetrics/fog:** use for motivated atmosphere and visible light shafts; watch overdraw and temporal noise.
- **Ambient occlusion:** local contact cue only; avoid black halos and using AO as a substitute for correct light placement.
- **Contact/soft shadows:** tune softness to source size and scale; check shadow bias, resolution and temporal stability.
- **Atmospheric perspective:** reduce distant contrast/detail and shift color/visibility consistently with environment.
- **Caustics:** use only when reflective/refractive light patterns materially support the scene; often expensive or renderer-specific.

## Post-processing and VFX
- **Emissive/bloom:** emissive surfaces provide radiance; bloom is a restrained image-space glow, not a replacement for light emission.
- **Color grading:** preserve exposure and color-space correctness; use tone mapping consistently.
- **Heat haze/distortion:** use localized distortion with a plausible source; avoid warping important UI or focal detail.
- **GPU particles:** dust, rain, snow, sparks, smoke and similar effects; cap counts and overdraw, consider mobile fallbacks.
- **Depth of field:** use to guide attention; ensure important content remains legible.
- **Motion blur:** match shutter/motion; avoid hiding interaction feedback or causing discomfort.
- **Lens characteristics:** subtle vignette, distortion and chromatic aberration only when part of the visual language.
- **Anti-aliasing/reconstruction:** select MSAA, TAA, FXAA, SMAA or upscaling according to renderer, motion and target hardware; inspect ghosting/sharpness.

## Camera, animation and simulation
- **Camera:** framing, focal length, exposure, movement and composition must serve the subject.
- **Handheld:** subtle, motivated motion only; avoid arbitrary shake.
- **Idle animation:** breathing, blinking, weight shift and small loops where appropriate; avoid robotic repetition.
- **Secondary animation:** overlap, follow-through, lag and anticipation for cloth, hair, accessories and appendages.
- **Environmental animation:** wind, vegetation, water, clouds and light changes; keep motion coherent and bounded.
- **Physics simulation:** cloth, rigid body, fluids and particles only when the behaviour adds value and can be controlled.

## Technique decision record
For each selected technique record:
- Problem addressed and evidence.
- Why this technique is appropriate.
- Engine/version and implementation mechanism.
- Expected visual benefit.
- Runtime/render cost and fallback.
- Style-identity risk.
- Verification method.

## Common anti-patterns
Do not stack bloom + fog + DOF + motion blur + chromatic aberration by default. Avoid excessive AO, over-sharpening, over-saturated grading, physically inconsistent reflections, noisy volumetrics, unnecessary high-poly geometry and particles used to conceal weak composition.
