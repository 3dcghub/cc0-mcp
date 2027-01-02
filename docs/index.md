# 3DCGHUB CC0 3D Assets MCP Server & TypeScript SDK

`@3dcghub/cc0-mcp` connects AI coding assistants (**Claude**, **Cursor**, **Windsurf**, **Cline**, **Antigravity**) and command-line build pipelines directly to the **[3DCGHUB CC0 1.0 Public Domain 3D Asset Library](https://3dcghub.com/cc0/)**.

Instead of hallucinating broken asset URLs or placeholder cubes during Three.js, WebGL, Godot, Unity, or Unreal Engine development, AI agents can query **32,000+ real, zero-attribution CC0 1.0 assets** aggregated from Poly Haven, ambientCG, Grab3D, and 3DAssets.dev.

## Browse Live CC0 Catalog Hubs

| Asset Category | Indexed Count | Primary Formats | Live Web Directory |
| :--- | :--- | :--- | :--- |
| **3D Models** | 27,000+ | `.glb`, `.gltf`, `.fbx`, `.obj`, `.blend` | [3DCGHUB CC0 3D Models](https://3dcghub.com/cc0/3d-models/) |
| **PBR Materials** | 3,160+ | `1K`–`8K` `.png`, `.jpg`, `.exr`, `.sbsar` | [3DCGHUB CC0 PBR Materials](https://3dcghub.com/cc0/pbr-materials/) |
| **HDRIs & Skies** | 1,530+ | `1K`–`16K+` 32-bit `.exr`, `.hdr` | [3DCGHUB CC0 HDRIs & Skies](https://3dcghub.com/cc0/hdris-skies/) |
| **Engine & Format Guides** | 8 Guides | UE5, Unity 6, Blender 4/5, Three.js | [CC0 Technical Guides Hub](https://3dcghub.com/cc0/guides/) |
| **2027 Engine Comparisons** | 70 Roundups | UE5, Unity 6 URP/HDRP, Blender 4/5 | [2027 Engine Asset Comparison Hub](https://3dcghub.com/guides/) |

## Configure in Your MCP Client

Add `@3dcghub/cc0-mcp` to `claude_desktop_config.json`, `.cursor/mcp.json`, or your IDE's MCP settings:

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

## Example Agent Prompts

- *"Search 3DCGHUB CC0 for a 2K weathered brick wall PBR material and generate a Three.js `MeshStandardMaterial` loader snippet."*
- *"Find 3 CC0 studio or overcast 4K HDRI environment maps for a React Three Fiber product configurator."*
- *"Give me the Unreal Engine 5 Nanite & DirectX normal-map checklist for importing OpenGL CC0 PBR textures."*
