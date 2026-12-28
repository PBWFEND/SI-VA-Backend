import assert from "node:assert/strict";
import type { Server } from "node:http";
import { after, before, beforeEach, describe, it } from "node:test";
import { dokumenOpenAPI } from "../../src/docs/openapi.ts";
import { cocokSkema } from "../../src/docs/skema.ts";
import { bersihkanToko, hentikanApp, mulaiApp } from "../helpers.ts";

let server: Server;
let baseUrl: string;
const skema = dokumenOpenAPI.components.schemas;

before(async () => {
  const s = await mulaiApp();
  server = s.server;
  baseUrl = s.baseUrl;
});

after(async () => {
  await hentikanApp(server);
});

beforeEach(() => {
  bersihkanToko();
});

describe("Integrasi OpenAPI Latihan P14", () => {
  it("GET /openapi.json mengembalikan dokumen 3.1.0", async () => {
    const res = await fetch(`${baseUrl}/openapi.json`);
    const body = (await res.json()) as { openapi: string; paths: Record<string, unknown> };
    assert.equal(res.status, 200);
    assert.equal(res.headers.get("cache-control"), "no-store");
    assert.equal(body.openapi, "3.1.0");
    assert.ok(body.paths["/api/buku"]);
  });

  it("GET /docs mengembalikan halaman HTML yang memuat /openapi.json", async () => {
    const res = await fetch(`${baseUrl}/docs`);
    const html = await res.text();
    assert.equal(res.status, 200);
    assert.match(html, /\/openapi\.json/);
    assert.match(html, /POST \/api\/buku/);
  });

  it("POST /api/buku dengan penerbit mengembalikan response sesuai skema ResponsBuku", async () => {
    const res = await fetch(`${baseUrl}/api/buku`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ judul: "Clean Code", penulis: "Robert Martin", stok: 5, penerbit: "Prentice Hall" }),
    });
    const body = (await res.json()) as { data: { penerbit?: string } };
    assert.equal(res.status, 201);
    assert.equal(body.data.penerbit, "Prentice Hall");
    assert.equal(cocokSkema({ $ref: "#/components/schemas/ResponsBuku" }, body, skema), true);
  });
});
