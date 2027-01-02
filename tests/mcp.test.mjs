import assert from "node:assert/strict";
import test from "node:test";
import {
  ENGINE_IMPORT_GUIDES,
  getCc0Asset,
  getEngineImportGuides,
  handleMcpRequest,
  listCc0Categories,
  searchCc0Assets,
} from "../dist/mod.js";

test("MCP JSON-RPC initialize, tools/list, and get_engine_import_guide work over protocol handler", async () => {
  const init = await handleMcpRequest({
    jsonrpc: "2.0",
    id: 1,
    method: "initialize",
    params: { protocolVersion: "2024-11-05" },
  });
  assert.equal(init?.id, 1);
  assert.equal(init?.result?.serverInfo?.name, "@3dcghub/cc0-mcp");

  const tools = await handleMcpRequest({ jsonrpc: "2.0", id: 2, method: "tools/list" });
  assert.equal(tools?.result?.tools?.length, 4);

  const guideCall = await handleMcpRequest({
    jsonrpc: "2.0",
    id: 3,
    method: "tools/call",
    params: { name: "get_engine_import_guide", arguments: { engine: "unity" } },
  });
  const parsed = JSON.parse(guideCall.result.content[0].text);
  assert.ok(parsed.guides.length >= 1);
  assert.match(parsed.guides[0].url, /^https:\/\/3dcghub\.com\/cc0\/guides\//);
  assert.equal(ENGINE_IMPORT_GUIDES.length, 8);
  assert.equal(
    ENGINE_IMPORT_GUIDES.some((g) => g.url.includes("poly-haven-vs-ambientcg-cc0-sources")),
    false,
    "retired broken CC0 guide slug must not appear in MCP output",
  );
  assert.equal(
    ENGINE_IMPORT_GUIDES.some((g) => g.url === "https://3dcghub.com/cc0/guides/compare-cc0-3d-asset-libraries/"),
    true,
  );
  assert.ok(getEngineImportGuides("threejs").length >= 1);
});

test("static zero-API CC0 index searches 32k+ assets in memory and returns canonical 3dcghub.com landing URLs", async () => {
  const cats = await listCc0Categories();
  assert.ok(cats.totalAssets >= 30000, `expected >=30000 CC0 assets, got ${cats.totalAssets}`);
  assert.ok(cats.categories.some((c) => c.slug === "pbr-materials" && c.hubUrl === "https://3dcghub.com/cc0/pbr-materials/"));

  const search = await searchCc0Assets({ query: "wood", category: "pbr-materials", limit: 3 });
  assert.ok(search.total > 0);
  assert.ok(search.items.length >= 1);
  assert.match(search.items[0].downloadPageUrl, /^https:\/\/3dcghub\.com\/cc0\/pbr-materials\//);

  const detail = await getCc0Asset(search.items[0].slug);
  assert.equal(detail.slug, search.items[0].slug);
  assert.equal(detail.downloadPageUrl, search.items[0].downloadPageUrl);
});
