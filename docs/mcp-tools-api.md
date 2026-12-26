# MCP Tools & Static Index Reference

`@3dcghub/cc0-mcp` exposes 4 read-only Model Context Protocol tools powered by prebuilt static JSON shards hosted on GitHub Pages CDN — zero API keys required, zero latency, and direct landing links to **[3dcghub.com/cc0/](https://3dcghub.com/cc0/)**.

## 1. `search_cc0_assets`

Searches across 32,000+ CC0 1.0 assets (`3d-models`, `pbr-materials`, `hdris-skies`, `decals-atlases`, `terrains`, `brushes`).

- **Parameters**:
  - `query` (`string`, optional): Search keywords (`"oak wood"`, `"medieval sword"`, `"studio hdri"`).
  - `category` (`string`, optional): `"3d-models"` | `"pbr-materials"` | `"hdris-skies"` | `"decals-atlases"` | `"terrains"` | `"brushes"`.
  - `subcategory` (`string`, optional): Subcategory slug (e.g. `"wood-bark"`, `"brick-stone"`, `"outdoor-natural"`).
  - `resolution` (`string`, optional): `"1K"` | `"2K"` | `"4K"` | `"8K+"`.
  - `provider` (`string`, optional): `"polyhaven"` | `"ambientcg"` | `"grab3d"` | `"3dassets"`.
  - `limit` (`number`, optional): `1`–`48` (default `10`).
- **Returns**: Matching items with `slug`, `title`, `providerLabel`, `resolutions`, and canonical `downloadPageUrl` (`https://3dcghub.com/cc0/{category}/{slug}/`).

## 2. `get_cc0_asset_details`

Fetches CC0 1.0 metadata, resolution tiers, creator credit, and the canonical download page URL on [3DCGHUB CC0 Library](https://3dcghub.com/cc0/) for one asset `slug`.

## 3. `list_cc0_categories`

Returns the category and subcategory tree, total indexed CC0 asset count, upstream provider counts, and canonical category hub URLs:

- [https://3dcghub.com/cc0/](https://3dcghub.com/cc0/)
- [https://3dcghub.com/cc0/3d-models/](https://3dcghub.com/cc0/3d-models/)
- [https://3dcghub.com/cc0/pbr-materials/](https://3dcghub.com/cc0/pbr-materials/)
- [https://3dcghub.com/cc0/hdris-skies/](https://3dcghub.com/cc0/hdris-skies/)

## 4. `get_engine_import_guide`

Returns structured engine import checklists and canonical links to [3DCGHUB's CC0 Technical Guides](https://3dcghub.com/cc0/guides/) filtered by `threejs`, `unreal-engine-5`, `unity`, `blender`, `formats`, or `pbr-normals`.
