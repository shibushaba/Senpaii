# Platform Adapter Guidance

This reference is a discovery checklist, not a promise that every technique is available in every version or pipeline. Verify the project version and renderer before proposing implementation.

## Universal discovery
1. Read package manifests, project files, lockfiles and engine configuration.
2. Identify engine/framework version and render backend.
3. Identify active pipeline and quality settings.
4. Locate scene entry points, asset loaders, materials, lights, cameras, render loop and post-processing.
5. Identify existing plugins and shader conventions.
6. Establish deployment target and device constraints.
7. Consult version-matched official documentation or installed types/source for uncertain APIs.

## Blender
Determine Blender version and whether the project uses Eevee or Cycles. Inspect scene, collections, nodes, world, camera, render settings, compositor, geometry nodes and simulations. Do not assume a node or property is identical across versions or render engines.

## Three.js / React Three Fiber
Determine Three.js and R3F versions, WebGL or WebGPU renderer, color management, tone mapping, shadow configuration, loaders and post-processing stack. Inspect render loop ownership and React lifecycle before proposing changes. Avoid duplicate render loops and unnecessary per-frame React state updates. Verify addon imports against the installed version.

## Babylon.js
Determine Babylon.js version, engine backend, scene configuration, material system, pipeline and post-process setup. Verify feature availability and GPU capability fallbacks.

## Unity
Determine Unity version and active Built-in/URP/HDRP pipeline. Inspect render pipeline assets, renderer features, volume profiles, lighting settings, shader graph and quality tiers. Do not assume an HDRP-only feature is available in URP or Built-in.

## Unreal Engine
Determine engine version and project rendering settings. Inspect Lumen/Nanite/Virtual Shadow Maps/TSR availability and target hardware. Check material, Niagara, post-process and camera systems before proposing changes.

## Godot
Determine Godot version and Compatibility/Mobile/Forward+ renderer. Inspect environment, material, shader, shadow, GI and particle support. Verify feature availability for the selected renderer.

## Other or custom engines
Identify graphics API, shader language, render graph, asset pipeline, color space, coordinate conventions and platform capabilities. If these cannot be established, state the uncertainty and ask for the missing facts.

## Adapter output
Every platform-specific plan should state:
- Verified engine/framework version and renderer.
- Relevant existing implementation and conventions.
- Feature support status: verified / likely / unknown / unsupported.
- Proposed API, node, shader or plugin and evidence basis.
- Fallback path.
- Compatibility and performance implications.

Never present a platform as fully supported merely because it appears in this list.
