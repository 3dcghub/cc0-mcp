# @3dcghub/cc0-mcp — 32,000+ Free CC0 1.0 3D Models, PBR Materials & HDRIs MCP Server

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![CC0 1.0 Catalog](https://img.shields.io/badge/CC0%201.0%20Assets-32%2C000%2B-0ea5e9)](https://3dcghub.com/cc0/)
[![Documentation](https://img.shields.io/badge/Docs-Read%20the%20Docs-2563eb)](https://3dcghub.github.io/cc0-mcp/)

An open-source **Model Context Protocol (MCP) server**, **CLI**, and **zero-dependency TypeScript SDK** that connects AI coding agents (**Claude Desktop**, **Claude Code**, **Cursor**, **Windsurf**, **Cline**, **Antigravity**) directly to **[3DCGHUB's 32,000+ CC0 1.0 Public Domain 3D Asset Index](https://3dcghub.com/cc0/)**.

Search and download commercial-safe, zero-attribution **GLB/FBX 3D models**, **1K–8K tileable PBR texture maps**, **`.sbsar` Substance materials**, and **32-bit EXR/HDR skies** aggregated across Poly Haven, ambientCG, Grab3D, and 3DAssets.dev — ideal for **Three.js / React Three Fiber**, **Unreal Engine 5 (Nanite & Lumen)**, **Unity 6 (URP & HDRP)**, **Blender 4.2 LTS / 5.x**, and **Godot 4**.

---

## Features

- **32,000+ CC0 1.0 Public-Domain Assets** across 6 categories:
  - [CC0 3D Models (GLB, glTF, FBX, OBJ)](https://3dcghub.com/cc0/3d-models/) — props, furniture, weapons, foliage, architecture, vehicles
  - [CC0 PBR Materials (1K–8K PNG/JPG/EXR & .sbsar)](https://3dcghub.com/cc0/pbr-materials/) — wood, brick, stone, concrete, metal, fabric, terrain
  - [CC0 360° HDRIs & Skies (32-bit EXR / HDR)](https://3dcghub.com/cc0/hdris-skies/) — outdoor, studio, night, overcast IBL lighting
  - Decals & Atlases, Terrains, and Brushes
- **4 MCP Tools Built for 3D & WebGL Vibe-Coding**:
  1. `search_cc0_assets` — filter by keyword, category, subcategory, resolution (`1K`–`8K+`), and provider (`polyhaven`, `ambientcg`, `grab3d`, `3dassets`)
  2. `get_cc0_asset_details` — inspect direct download archive URLs, byte sizes, resolution variants, and canonical reference URLs
  3. `list_cc0_categories` — browse the live taxonomy tree and total asset counts
  4. `get_engine_import_guide` — retrieve engine-specific normal-map (`DirectX -Y` vs `OpenGL +Y`), channel-packing (`ORM` vs Unity `HDRP Mask Map`), and scale checklists
- **Zero Runtime Dependencies** — pure ESM TypeScript (`Node.js >= 18` & `Deno / JSR`), instant `< 30ms` stdio startup, no API key required.

---

## Quick Start (MCP Client Configuration)

### Cursor / Claude Desktop / Windsurf / Cline / Antigravity

Run directly from GitHub via `npx` (zero manual clone required):

```json
{
  "mcpServers": {
    "3dcghub-cc0": {
      "command": "npx",
      "args": ["-y", "github:3dcghub/cc0-mcp"]
    }
  }
}
```

Or from a local checkout:

```bash
git clone https://github.com/3dcghub/cc0-mcp.git
cd cc0-mcp
npm install && npm run build
```

```json
{
  "mcpServers": {
    "3dcghub-cc0": {
      "command": "node",
      "args": ["/absolute/path/to/cc0-mcp/bin/3dcghub-cc0-mcp.mjs"]
    }
  }
}
```

---

## CLI Usage

```bash
# List all CC0 categories, subcategories, and live asset counts
node ./bin/3dcghub-cc0-mcp.mjs categories

# Search 4K tileable wood PBR materials
node ./bin/3dcghub-cc0-mcp.mjs search "oak wood" --category=pbr-materials --resolution=4K --limit=5

# Inspect direct download URLs & resolution variants for a specific asset
node ./bin/3dcghub-cc0-mcp.mjs get polyhaven-cherry-veneer

# Print engine-specific import & normal-map checklists
node ./bin/3dcghub-cc0-mcp.mjs guides unreal-engine-5
```

---

## TypeScript / JavaScript SDK Usage

```ts
import { searchCc0Assets, getCc0Asset, listCc0Categories } from "@3dcghub/cc0-mcp";

const categories = await listCc0Categories();
console.log(`Indexed CC0 assets: ${categories.totalAssets}`);

const results = await searchCc0Assets({
  query: "brick wall",
  category: "pbr-materials",
  resolution: "4K",
  limit: 5,
});

for (const item of results.items) {
  console.log(item.title, item.resolutions.join(", "), item.detailUrl);
}

const detail = await getCc0Asset("polyhaven-cherry-veneer");
console.log(detail.variants);
```

---

## Engine Pipeline & Format Reference Guides

- [CC0 Technical Guides Hub](https://3dcghub.com/cc0/guides/)
- [GLB/glTF 2.0 vs FBX vs OpenUSD for Game Engines & Three.js](https://3dcghub.com/cc0/guides/glb-vs-fbx-vs-usd-game-engine-formats/)
- [DirectX (-Y) vs OpenGL (+Y) Normal Maps & ORM Channel Packing](https://3dcghub.com/cc0/guides/directx-vs-opengl-normal-maps-orm-packing/)
- [Unreal Engine 5 (UE5) Nanite & Lumen CC0 Asset Optimization Guide](https://3dcghub.com/cc0/guides/ue5-nanite-lumen-free-cc0-optimization-guide/)
- [Unity 6 URP vs HDRP vs Built-in: Fixing Pink Shaders & Packing PBR Maps](https://3dcghub.com/cc0/guides/unity-urp-vs-hdrp-pbr-material-migration-guide/)
- [Blender 4.2 LTS & 5.x Add-ons, Extensions & CC0 Asset Browser Setup](https://3dcghub.com/cc0/guides/blender-4-and-5-addon-asset-browser-workflow-guide/)
- [UE5 Character & FPS Animation Retargeting (UE4 Mannequin, Manny & GASP)](https://3dcghub.com/cc0/guides/ue5-character-animation-ik-rig-retargeting-guide/)
- [Importing CC0 PBR Materials & 32-bit HDRIs Across Unreal, Blender & Unity](https://3dcghub.com/cc0/guides/import-cc0-pbr-hdri-unreal-blender-unity/)
- [Poly Haven vs ambientCG vs Grab3D vs 3DAssets.dev Comparison](https://3dcghub.com/cc0/guides/compare-cc0-3d-asset-libraries/)
- [2027 UE5, Unity 6 & Blender 4/5 Curated Engine Asset Comparison Guides](https://3dcghub.com/guides/)

---

## License

Code in this repository is released under the [MIT License](./LICENSE). Indexed assets are dedicated to the public domain under **Creative Commons CC0 1.0 Universal** by their respective creators and upstream providers; verify individual asset metadata on [3dcghub.com/cc0/](https://3dcghub.com/cc0/).
