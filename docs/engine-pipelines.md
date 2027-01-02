# 3D Engine Import Pipelines (Three.js, UE5, Unity 6 & Blender)

Different real-time 3D renderers expect opposite normal-map green-channel orientations, linear mask-packing layouts, and coordinate scales. Use the matrix below alongside the full **[3DCGHUB Technical Import Guides](https://3dcghub.com/cc0/guides/)** when wiring CC0 assets into a project.

## Cross-Engine Compatibility Matrix

| Target Engine | Preferred 3D Format | Normal Map Convention | Roughness / Metallic Packing | Full Step-by-Step Guide |
| :--- | :--- | :--- | :--- | :--- |
| **Three.js / React Three Fiber / WebGL** | Binary `.glb` (glTF 2.0) | OpenGL (`+Y`) | glTF standard: Green = Roughness, Blue = Metallic | [GLB vs FBX vs OpenUSD Format Guide](https://3dcghub.com/cc0/guides/glb-vs-fbx-vs-usd-game-engine-formats/) |
| **Unreal Engine 5 (5.0–5.8)** | `.fbx`, `.glb` (Interchange), `.usd` | **DirectX (`-Y`)** — check *Flip Green Channel* on `+Y` maps | Linear **ORM** (`R=AO, G=Roughness, B=Metallic`, `sRGB` off) | [UE5 Nanite & Lumen CC0 Optimization Guide](https://3dcghub.com/cc0/guides/ue5-nanite-lumen-free-cc0-optimization-guide/) |
| **Unity 6 / LTS (URP & HDRP)** | `.fbx` or `.glb` | OpenGL (`+Y`) | URP: `R=Metallic, A=Smoothness`; HDRP: **MODS Mask Map** (`R=Metal, G=AO, B=Detail, A=Smooth`) | [Unity 6 URP vs HDRP PBR Migration Guide](https://3dcghub.com/cc0/guides/unity-urp-vs-hdrp-pbr-material-migration-guide/) |
| **Blender 4.2 LTS & 5.x** | `.blend`, `.glb`, `.fbx`, `.usd` | OpenGL (`+Y`) (`Non-Color`) | Separate linear image nodes into **Principled BSDF v2** | [Blender 4.x & 5.x Asset Browser Guide](https://3dcghub.com/cc0/guides/blender-4-and-5-addon-asset-browser-workflow-guide/) |

## Deep-Dive Technical References

1. **[DirectX (-Y) vs OpenGL (+Y) Normal Maps & ORM Packing](https://3dcghub.com/cc0/guides/directx-vs-opengl-normal-maps-orm-packing/)** — avoid inverted surface relief and shiny sRGB roughness bugs.
2. **[Importing CC0 PBR Materials & 32-bit HDRIs Across Unreal, Blender & Unity](https://3dcghub.com/cc0/guides/import-cc0-pbr-hdri-unreal-blender-unity/)** — end-to-end node wiring and IBL sky setup.
3. **[UE5 Character & FPS Animation Retargeting Guide](https://3dcghub.com/cc0/guides/ue5-character-animation-ik-rig-retargeting-guide/)** — retargeting UE4 Mannequin, Mixamo, and custom rigs onto UE5 Manny/Quinn & GASP.
4. **[Poly Haven vs ambientCG vs Grab3D vs 3DAssets.dev](https://3dcghub.com/cc0/guides/compare-cc0-3d-asset-libraries/)** — choosing the right CC0 upstream source per asset type.
5. **[2027 UE5, Unity 6 & Blender 4/5 Curated Asset Roundups](https://3dcghub.com/guides/)** — side-by-side compatibility matrices across 70 production workflows ([UE5 FPS & Tactical Shooters](https://3dcghub.com/guides/best-ue5-fps-bodycam-tactical-shooter-templates/), [Unity 6 RPG & FPS Templates](https://3dcghub.com/guides/best-unity-6-rpg-fps-multiplayer-game-templates/), [Blender 4 & 5 Modeling Add-ons](https://3dcghub.com/guides/best-blender-4-and-5-modeling-geometry-nodes-addons/)).
