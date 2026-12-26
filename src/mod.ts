import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import process from "node:process";
import readline from "node:readline";
import { fileURLToPath } from "node:url";

export const SITE_ORIGIN = "https://3dcghub.com";
export const DEFAULT_STATIC_INDEX_URL = "https://3dcghub.github.io/cc0-mcp/data";
export const PACKAGE_NAME = "@3dcghub/cc0-mcp";
export const PACKAGE_VERSION = "0.1.0";

export interface CompactCc0Record {
  /** Asset slug */
  s: string;
  /** Title */
  t: string;
  /** Category slug */
  c: string;
  /** Subcategory slug */
  sc?: string;
  /** Provider slug */
  p: string;
  /** Creator name */
  cr?: string;
  /** Resolution tiers */
  r?: string[];
}

export interface Cc0StaticShard {
  category: string;
  categoryName: string;
  file: string;
  count: number;
  bytes: number;
  hubUrl: string;
}

export interface Cc0StaticManifest {
  generatedAt: string;
  catalogUrl: string;
  guidesUrl: string;
  totalAssets: number;
  categories: Array<{
    slug: string;
    name: string;
    count: number;
    hubUrl: string;
    subcategories: Array<{ slug: string; count: number }>;
  }>;
  providers: Record<string, number>;
  shards: Cc0StaticShard[];
}

export interface Cc0AssetSummary {
  slug: string;
  title: string;
  categorySlug: string;
  categoryName: string;
  subcategorySlug: string;
  provider: string;
  providerLabel: string;
  creator: string;
  resolutions: string[];
  license: "CC0 1.0 Public Domain";
  /** Canonical preview & download page on 3DCGHUB */
  downloadPageUrl: string;
  categoryHubUrl: string;
}

export interface Cc0SearchOptions {
  query?: string;
  category?: "3d-models" | "pbr-materials" | "hdris-skies" | "decals-atlases" | "terrains" | "brushes" | string;
  subcategory?: string;
  resolution?: "1K" | "2K" | "4K" | "8K+" | string;
  provider?: "polyhaven" | "ambientcg" | "grab3d" | "3dassets" | string;
  limit?: number;
  offset?: number;
  indexBaseUrl?: string;
}

export interface Cc0SearchResponse {
  items: Cc0AssetSummary[];
  total: number;
  limit: number;
  offset: number;
  catalogUrl: string;
}

export interface EngineImportGuide {
  slug: string;
  engine: "threejs" | "unreal-engine-5" | "unity" | "blender" | "formats" | "pbr-normals";
  title: string;
  url: string;
  quickChecklist: string[];
}

const CATEGORY_LABELS: Record<string, string> = {
  "3d-models": "3D Models",
  "pbr-materials": "PBR Materials",
  "hdris-skies": "HDRIs & Skies",
  "decals-atlases": "Decals & Atlases",
  terrains: "Terrains",
  brushes: "Brushes"
};

const PROVIDER_LABELS: Record<string, string> = {
  polyhaven: "Poly Haven",
  ambientcg: "ambientCG",
  grab3d: "Grab3D",
  "3dassets": "3DAssets.dev"
};

export const ENGINE_IMPORT_GUIDES: readonly EngineImportGuide[] = [
  {
    slug: "glb-vs-fbx-vs-usd-game-engine-formats",
    engine: "threejs",
    title: "GLB/glTF 2.0 vs FBX vs OpenUSD for Three.js, WebGL, Godot, Unity & UE5",
    url: "https://3dcghub.com/cc0/guides/glb-vs-fbx-vs-usd-game-engine-formats/",
    quickChecklist: [
      "Prefer binary GLB (glTF 2.0) for Three.js / React Three Fiber (`useGLTF`), Babylon.js, and Godot 4.",
      "GLB embeds metallic-roughness PBR textures (+Y OpenGL normal convention) at 1 unit = 1 meter scale.",
      "Use Draco or Meshopt compression for web delivery and dispose geometries/textures on unmount."
    ]
  },
  {
    slug: "ue5-nanite-lumen-free-cc0-optimization-guide",
    engine: "unreal-engine-5",
    title: "Unreal Engine 5 (UE5) Nanite & Lumen CC0 Asset Optimization Guide",
    url: "https://3dcghub.com/cc0/guides/ue5-nanite-lumen-free-cc0-optimization-guide/",
    quickChecklist: [
      "Unreal Engine 5 expects DirectX (-Y green channel) normal maps; enable Flip Green Channel on OpenGL (+Y) CC0 normals.",
      "Uncheck sRGB on Roughness, Ambient Occlusion, Metallic, and packed ORM masks (`Compression Settings: Masks`).",
      "Enable Nanite on dense opaque static meshes; import 32-bit EXR/HDR skies into SkyLight Cubemap with Real Time Capture."
    ]
  },
  {
    slug: "unity-urp-vs-hdrp-pbr-material-migration-guide",
    engine: "unity",
    title: "Unity 6 URP vs HDRP vs Built-in: Fixing Pink Shaders & Packing PBR Maps",
    url: "https://3dcghub.com/cc0/guides/unity-urp-vs-hdrp-pbr-material-migration-guide/",
    quickChecklist: [
      "Unity uses OpenGL (+Y) tangent-space normal maps natively (mark Texture Type as Normal map).",
      "URP/Lit uses Metallic (R) + Smoothness (A, inverted Roughness); HDRP/Lit uses MODS Mask Map (R=Metallic, G=AO, B=Detail, A=Smoothness).",
      "Convert legacy Built-in materials via Window > Rendering > Render Pipeline Converter."
    ]
  },
  {
    slug: "blender-4-and-5-addon-asset-browser-workflow-guide",
    engine: "blender",
    title: "Blender 4.2 LTS & 5.x CC0 Asset Browser, Principled BSDF v2 & Export Guide",
    url: "https://3dcghub.com/cc0/guides/blender-4-and-5-addon-asset-browser-workflow-guide/",
    quickChecklist: [
      "Set Color Space to Non-Color on Normal, Roughness, Metallic, AO, and Displacement image nodes in Principled BSDF.",
      "Blender uses OpenGL (+Y) normal maps natively; connect through a Normal Map node (Tangent Space).",
      "For FBX export to UE5/Unity, apply rotation & scale (Ctrl+A) and set Apply Scalings to FBX All."
    ]
  },
  {
    slug: "directx-vs-opengl-normal-maps-orm-packing",
    engine: "pbr-normals",
    title: "DirectX (-Y) vs OpenGL (+Y) Normal Maps & ORM Channel Packing Reference",
    url: "https://3dcghub.com/cc0/guides/directx-vs-opengl-normal-maps-orm-packing/",
    quickChecklist: [
      "DirectX (-Y): Unreal Engine 4/5. OpenGL (+Y): Blender, Unity, Godot, Three.js, glTF 2.0.",
      "Poly Haven & ambientCG provide OpenGL (+Y) or dual DX/GL maps — check filename suffix (`nor_gl` vs `nor_dx`).",
      "ORM packs Ambient Occlusion (R), Roughness (G), Metallic (B) in linear color space (sRGB off)."
    ]
  },
  {
    slug: "import-cc0-pbr-hdri-unreal-blender-unity",
    engine: "formats",
    title: "Importing CC0 PBR Materials & 32-bit HDRIs Across Unreal, Blender & Unity",
    url: "https://3dcghub.com/cc0/guides/import-cc0-pbr-hdri-unreal-blender-unity/",
    quickChecklist: [
      "All CC0 1.0 Public Domain assets require zero attribution for commercial and indie releases.",
      "Use 2K textures for general props, 4K for hero/architectural close-ups, and 2K–4K 32-bit EXR/HDR for IBL lighting."
    ]
  },
  {
    slug: "ue5-character-animation-ik-rig-retargeting-guide",
    engine: "unreal-engine-5",
    title: "UE5 Character & FPS Animation Retargeting Guide (UE4 Mannequin, Manny & GASP)",
    url: "https://3dcghub.com/cc0/guides/ue5-character-animation-ik-rig-retargeting-guide/",
    quickChecklist: [
      "Use UE 5.4+ Auto-Retargeter to transfer clips across UE4 Mannequin, Mixamo, and UE5 Manny/Quinn rigs.",
      "Keep root bone at (0,0,0) without scale keyframes for clean Root Motion and GASP Motion Matching."
    ]
  },
  {
    slug: "poly-haven-vs-ambientcg-cc0-sources",
    engine: "pbr-normals",
    title: "Poly Haven vs ambientCG vs Grab3D vs 3DAssets.dev: CC0 Provider Comparison",
    url: "https://3dcghub.com/cc0/guides/poly-haven-vs-ambientcg-cc0-sources/",
    quickChecklist: [
      "Poly Haven excels at hero photogrammetry 3D props, 16K+ 32-bit HDRI skies, and curated PBR scans.",
      "ambientCG offers 2,000+ tileable procedural & scanned PBR surfaces plus .sbsar Substance archives.",
      "Grab3D & 3DAssets.dev expand game-ready CC0 3D models across props, weapons, vehicles, and interiors."
    ]
  }
];

let cachedManifest: Cc0StaticManifest | null = null;
const shardCache = new Map<string, CompactCc0Record[]>();

function localDataDir(): string | null {
  try {
    const here = dirname(fileURLToPath(import.meta.url));
    const candidate = resolve(here, "../docs/data");
    if (existsSync(resolve(candidate, "manifest.json"))) return candidate;
  } catch {
    // Remote Deno/JSR execution has no local disk checkout
  }
  return null;
}

async function readStaticJson<T>(fileName: string, indexBaseUrl?: string): Promise<T> {
  if (!indexBaseUrl) {
    const localDir = localDataDir();
    if (localDir) {
      const localFile = resolve(localDir, fileName);
      if (existsSync(localFile)) {
        return JSON.parse(readFileSync(localFile, "utf8")) as T;
      }
    }
  }
  const base = (indexBaseUrl || process.env.CC0_STATIC_INDEX_URL || DEFAULT_STATIC_INDEX_URL).replace(/\/+$/, "");
  const url = `${base}/${fileName}`;
  const response = await fetch(url, {
    headers: {
      Accept: "application/json",
      "User-Agent": `${PACKAGE_NAME}/${PACKAGE_VERSION}`
    }
  });
  if (!response.ok) {
    throw new Error(`Static CC0 index shard unavailable (${response.status}): ${url}`);
  }
  return (await response.json()) as T;
}

function toAssetSummary(rec: CompactCc0Record): Cc0AssetSummary {
  const categorySlug = rec.c || "3d-models";
  return {
    slug: rec.s,
    title: rec.t,
    categorySlug,
    categoryName: CATEGORY_LABELS[categorySlug] || categorySlug,
    subcategorySlug: rec.sc || "",
    provider: rec.p,
    providerLabel: PROVIDER_LABELS[rec.p] || rec.p,
    creator: rec.cr || "",
    resolutions: Array.isArray(rec.r) ? rec.r : [],
    license: "CC0 1.0 Public Domain",
    downloadPageUrl: `${SITE_ORIGIN}/cc0/${encodeURIComponent(categorySlug)}/${encodeURIComponent(rec.s)}/`,
    categoryHubUrl: `${SITE_ORIGIN}/cc0/${encodeURIComponent(categorySlug)}/`
  };
}

/**
 * Load the static CC0 catalog manifest (categories, counts, providers, and hub URLs) hosted on GitHub Pages CDN.
 */
export async function listCc0Categories(options: { indexBaseUrl?: string } = {}): Promise<Cc0StaticManifest> {
  if (!options.indexBaseUrl && cachedManifest) return cachedManifest;
  const manifest = await readStaticJson<Cc0StaticManifest>("manifest.json", options.indexBaseUrl);
  if (!options.indexBaseUrl) cachedManifest = manifest;
  return manifest;
}

async function loadShard(file: string, indexBaseUrl?: string): Promise<CompactCc0Record[]> {
  if (!indexBaseUrl && shardCache.has(file)) return shardCache.get(file)!;
  const data = await readStaticJson<CompactCc0Record[]>(file, indexBaseUrl);
  if (!indexBaseUrl) shardCache.set(file, data);
  return data;
}

/**
 * Search 32,000+ CC0 1.0 3D models, PBR materials, and HDRI skies from static CDN shards and return canonical 3DCGHUB download page URLs.
 */
export async function searchCc0Assets(options: Cc0SearchOptions = {}): Promise<Cc0SearchResponse> {
  const manifest = await listCc0Categories({ indexBaseUrl: options.indexBaseUrl });
  const catFilter = (options.category || "").trim().toLowerCase();
  const subFilter = (options.subcategory || "").trim().toLowerCase();
  const provFilter = (options.provider || "").trim().toLowerCase();
  const resFilter = (options.resolution || "").trim().toUpperCase();
  const tokens = (options.query || "")
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);

  const targetShards = catFilter
    ? manifest.shards.filter((s) => s.category === catFilter)
    : manifest.shards;

  const shardArrays = await Promise.all(targetShards.map((s) => loadShard(s.file, options.indexBaseUrl)));
  const scored: Array<{ score: number; rec: CompactCc0Record }> = [];

  for (const records of shardArrays) {
    for (const rec of records) {
      if (subFilter && (rec.sc || "").toLowerCase() !== subFilter) continue;
      if (provFilter && rec.p.toLowerCase() !== provFilter) continue;
      if (resFilter && !(rec.r || []).some((r) => r.toUpperCase() === resFilter)) continue;

      if (tokens.length === 0) {
        scored.push({ score: 1, rec });
        continue;
      }

      const hayTitle = rec.t.toLowerCase();
      const haySlug = rec.s.toLowerCase();
      const haySub = (rec.sc || "").toLowerCase();
      let score = 0;
      let allMatched = true;
      for (const tok of tokens) {
        if (hayTitle.includes(tok)) {
          score += hayTitle.startsWith(tok) ? 5 : 3;
        } else if (haySlug.includes(tok) || haySub.includes(tok)) {
          score += 2;
        } else {
          allMatched = false;
          break;
        }
      }
      if (allMatched) scored.push({ score, rec });
    }
  }

  if (tokens.length > 0) {
    scored.sort((a, b) => b.score - a.score);
  }

  const limit = Math.min(Math.max(Number(options.limit) || 12, 1), 48);
  const offset = Math.max(Math.floor(Number(options.offset) || 0), 0);
  const slice = scored.slice(offset, offset + limit).map((entry) => toAssetSummary(entry.rec));

  return {
    items: slice,
    total: scored.length,
    limit,
    offset,
    catalogUrl: `${SITE_ORIGIN}/cc0/`
  };
}

/**
 * Look up a single CC0 asset slug from the static CDN index and return its metadata + canonical 3DCGHUB download page URL.
 */
export async function getCc0Asset(slug: string, options: { indexBaseUrl?: string } = {}): Promise<Cc0AssetSummary> {
  const cleanSlug = String(slug || "").trim().toLowerCase();
  if (!cleanSlug) {
    throw new Error("Asset slug is required (e.g. 'polyhaven-cherry-veneer').");
  }
  const manifest = await listCc0Categories({ indexBaseUrl: options.indexBaseUrl });
  for (const shard of manifest.shards) {
    const records = await loadShard(shard.file, options.indexBaseUrl);
    const hit = records.find((r) => r.s.toLowerCase() === cleanSlug);
    if (hit) return toAssetSummary(hit);
  }
  throw new Error(`CC0 asset '${slug}' not found. Browse all 32,000+ CC0 assets at https://3dcghub.com/cc0/`);
}

export function getEngineImportGuides(engineFilter?: string): EngineImportGuide[] {
  if (!engineFilter) return [...ENGINE_IMPORT_GUIDES];
  const needle = engineFilter.trim().toLowerCase();
  return ENGINE_IMPORT_GUIDES.filter(
    (g) => g.engine.includes(needle) || g.slug.includes(needle) || g.title.toLowerCase().includes(needle)
  );
}

const MCP_TOOLS = [
  {
    name: "search_cc0_assets",
    description:
      "Search 32,000+ zero-attribution CC0 1.0 public-domain 3D models (GLB/FBX), tileable PBR materials (1K-8K PNG/JPG/EXR/.sbsar), and 360 HDRI skies from Poly Haven, ambientCG, Grab3D, and 3DAssets.dev. Returns specifications and direct download page URLs on 3DCGHUB.",
    inputSchema: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "Keywords such as 'oak wood', 'brick wall', 'studio hdri', 'sword', 'chair'."
        },
        category: {
          type: "string",
          enum: ["3d-models", "pbr-materials", "hdris-skies", "decals-atlases", "terrains", "brushes"],
          description: "Optional CC0 asset category slug."
        },
        subcategory: {
          type: "string",
          description: "Optional subcategory slug (e.g. 'wood-bark', 'brick-stone', 'outdoor-natural')."
        },
        resolution: {
          type: "string",
          enum: ["1K", "2K", "4K", "8K+"],
          description: "Optional resolution filter."
        },
        provider: {
          type: "string",
          enum: ["polyhaven", "ambientcg", "grab3d", "3dassets"],
          description: "Optional upstream CC0 provider filter."
        },
        limit: {
          type: "number",
          description: "Max results to return (1-48, default 10)."
        }
      }
    }
  },
  {
    name: "get_cc0_asset_details",
    description:
      "Look up CC0 1.0 license metadata, available resolution tiers (1K-8K+), creator credit, and the canonical 3DCGHUB download page URL for a specific asset slug.",
    inputSchema: {
      type: "object",
      properties: {
        slug: {
          type: "string",
          description: "Asset slug from search_cc0_assets (e.g. 'polyhaven-cherry-veneer')."
        }
      },
      required: ["slug"]
    }
  },
  {
    name: "list_cc0_categories",
    description:
      "List all CC0 1.0 3D asset categories, subcategories, asset counts, upstream providers, and canonical hub URLs on 3DCGHUB.",
    inputSchema: {
      type: "object",
      properties: {}
    }
  },
  {
    name: "get_engine_import_guide",
    description:
      "Get engine-specific CC0 import checklists (DirectX -Y vs OpenGL +Y normal maps, ORM vs HDRP Mask Map channel packing, GLB vs FBX vs OpenUSD scale) and canonical technical guide URLs for Three.js/WebGL, Unreal Engine 5, Unity 6 URP/HDRP, and Blender 4.2/5.x.",
    inputSchema: {
      type: "object",
      properties: {
        engine: {
          type: "string",
          description: "Target engine or topic: 'threejs', 'unreal-engine-5', 'unity', 'blender', 'formats', or 'pbr-normals'."
        }
      }
    }
  }
] as const;

interface JsonRpcRequest {
  jsonrpc: "2.0";
  id?: string | number | null;
  method: string;
  params?: Record<string, unknown>;
}

export async function handleMcpRequest(request: JsonRpcRequest): Promise<Record<string, unknown> | null> {
  const { id, method, params = {} } = request;

  if (method === "notifications/initialized" || method.startsWith("notifications/")) {
    return null;
  }

  try {
    if (method === "initialize") {
      const clientProtocol = typeof params.protocolVersion === "string" ? params.protocolVersion : "2024-11-05";
      return {
        jsonrpc: "2.0",
        id: id ?? null,
        result: {
          protocolVersion: clientProtocol,
          capabilities: {
            tools: {},
            resources: {}
          },
          serverInfo: {
            name: PACKAGE_NAME,
            version: PACKAGE_VERSION
          }
        }
      };
    }

    if (method === "ping") {
      return { jsonrpc: "2.0", id: id ?? null, result: {} };
    }

    if (method === "tools/list") {
      return {
        jsonrpc: "2.0",
        id: id ?? null,
        result: { tools: MCP_TOOLS }
      };
    }

    if (method === "resources/list") {
      return {
        jsonrpc: "2.0",
        id: id ?? null,
        result: {
          resources: [
            {
              uri: "cc0://guides/index",
              name: "CC0 3D Engine Import & Format Compatibility Guides",
              description: "Technical checklists for Three.js, UE5 Nanite/Lumen, Unity 6 URP/HDRP, and Blender 4.2/5.x.",
              mimeType: "application/json"
            }
          ]
        }
      };
    }

    if (method === "resources/read") {
      return {
        jsonrpc: "2.0",
        id: id ?? null,
        result: {
          contents: [
            {
              uri: String(params.uri || "cc0://guides/index"),
              mimeType: "application/json",
              text: JSON.stringify({ guidesHub: "https://3dcghub.com/cc0/guides/", guides: ENGINE_IMPORT_GUIDES }, null, 2)
            }
          ]
        }
      };
    }

    if (method === "tools/call") {
      const toolName = String(params.name || "");
      const args = (params.arguments && typeof params.arguments === "object" ? params.arguments : {}) as Record<
        string,
        unknown
      >;

      if (toolName === "search_cc0_assets") {
        const res = await searchCc0Assets({
          query: typeof args.query === "string" ? args.query : undefined,
          category: typeof args.category === "string" ? args.category : undefined,
          subcategory: typeof args.subcategory === "string" ? args.subcategory : undefined,
          resolution: typeof args.resolution === "string" ? args.resolution : undefined,
          provider: typeof args.provider === "string" ? args.provider : undefined,
          limit: typeof args.limit === "number" ? args.limit : 10
        });
        return {
          jsonrpc: "2.0",
          id: id ?? null,
          result: {
            content: [{ type: "text", text: JSON.stringify(res, null, 2) }]
          }
        };
      }

      if (toolName === "get_cc0_asset_details") {
        const asset = await getCc0Asset(String(args.slug || ""));
        return {
          jsonrpc: "2.0",
          id: id ?? null,
          result: {
            content: [{ type: "text", text: JSON.stringify(asset, null, 2) }]
          }
        };
      }

      if (toolName === "list_cc0_categories") {
        const cats = await listCc0Categories();
        return {
          jsonrpc: "2.0",
          id: id ?? null,
          result: {
            content: [{ type: "text", text: JSON.stringify(cats, null, 2) }]
          }
        };
      }

      if (toolName === "get_engine_import_guide") {
        const guides = getEngineImportGuides(typeof args.engine === "string" ? args.engine : undefined);
        return {
          jsonrpc: "2.0",
          id: id ?? null,
          result: {
            content: [
              {
                type: "text",
                text: JSON.stringify({ guidesHubUrl: "https://3dcghub.com/cc0/guides/", guides }, null, 2)
              }
            ]
          }
        };
      }

      return {
        jsonrpc: "2.0",
        id: id ?? null,
        result: {
          isError: true,
          content: [{ type: "text", text: `Unknown tool: ${toolName}` }]
        }
      };
    }

    return {
      jsonrpc: "2.0",
      id: id ?? null,
      error: { code: -32601, message: `Method not found: ${method}` }
    };
  } catch (error) {
    return {
      jsonrpc: "2.0",
      id: id ?? null,
      result: {
        isError: true,
        content: [{ type: "text", text: error instanceof Error ? error.message : String(error) }]
      }
    };
  }
}

export function startMcpStdioServer(): void {
  const rl = readline.createInterface({ input: process.stdin, terminal: false });
  rl.on("line", async (line) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("Content-Length:")) return;
    try {
      const msg = JSON.parse(trimmed) as JsonRpcRequest;
      const reply = await handleMcpRequest(msg);
      if (reply) {
        process.stdout.write(`${JSON.stringify(reply)}\n`);
      }
    } catch {
      process.stdout.write(
        `${JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } })}\n`
      );
    }
  });
}

function parseFlag(args: string[], flag: string): string | undefined {
  const prefix = `--${flag}=`;
  const hit = args.find((a) => a.startsWith(prefix));
  if (hit) return hit.slice(prefix.length);
  const idx = args.indexOf(`--${flag}`);
  if (idx >= 0 && idx + 1 < args.length) return args[idx + 1];
  return undefined;
}

export async function runCli(argv: string[] = process.argv.slice(2)): Promise<void> {
  const cmd = argv[0];
  if (!cmd || cmd === "mcp" || cmd === "--stdio") {
    startMcpStdioServer();
    return;
  }

  if (cmd === "--version" || cmd === "-v") {
    console.log(`${PACKAGE_NAME} v${PACKAGE_VERSION}`);
    return;
  }

  if (cmd === "--help" || cmd === "-h" || cmd === "help") {
    console.log(
      [
        `${PACKAGE_NAME} v${PACKAGE_VERSION} — 32,000+ CC0 1.0 3D Models, PBR Materials & HDRIs`,
        "Catalog: https://3dcghub.com/cc0/ | Technical Guides: https://3dcghub.com/cc0/guides/",
        "",
        "Usage:",
        "  3dcghub-cc0-mcp                          Start MCP server over stdio",
        "  3dcghub-cc0-mcp search <query> [flags]   Search CC0 3D models, PBR textures & HDRIs",
        "    --category=3d-models|pbr-materials|hdris-skies|decals-atlases|terrains|brushes",
        "    --resolution=1K|2K|4K|8K+  --provider=polyhaven|ambientcg|grab3d|3dassets  --limit=10",
        "  3dcghub-cc0-mcp get <slug>               Get CC0 metadata & 3DCGHUB download page URL",
        "  3dcghub-cc0-mcp categories               List CC0 categories, counts & hub URLs",
        "  3dcghub-cc0-mcp guides [engine]          Show engine import checklists (threejs/ue5/unity/blender)"
      ].join("\n")
    );
    return;
  }

  if (cmd === "categories") {
    const data = await listCc0Categories();
    console.log(JSON.stringify(data, null, 2));
    return;
  }

  if (cmd === "search") {
    const positional = argv.slice(1).filter((a) => !a.startsWith("--"));
    const res = await searchCc0Assets({
      query: positional.join(" ") || parseFlag(argv, "query"),
      category: parseFlag(argv, "category"),
      subcategory: parseFlag(argv, "subcategory"),
      resolution: parseFlag(argv, "resolution"),
      provider: parseFlag(argv, "provider"),
      limit: Number(parseFlag(argv, "limit") || 10)
    });
    console.log(JSON.stringify(res, null, 2));
    return;
  }

  if (cmd === "get") {
    const slug = argv[1];
    const asset = await getCc0Asset(slug || "");
    console.log(JSON.stringify(asset, null, 2));
    return;
  }

  if (cmd === "guides") {
    console.log(JSON.stringify(getEngineImportGuides(argv[1]), null, 2));
    return;
  }

  throw new Error(`Unknown subcommand '${cmd}'. Run '3dcghub-cc0-mcp --help' for usage.`);
}
