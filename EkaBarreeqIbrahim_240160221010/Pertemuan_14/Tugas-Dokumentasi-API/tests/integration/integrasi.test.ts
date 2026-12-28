import assert from "node:assert/strict";
import type { Server } from "node:http";
import { after, before, beforeEach, describe, it } from "node:test";
import { dokumenOpenAPI } from "../../src/docs/openapi.ts";
import { cocokSkema } from "../../src/docs/skema.ts";
import { bersihkanToko, hentikanApp, kirim, mulaiApp } from "../helpers.ts";
let server: Server;
let baseUrl: string;
const sesuaiDokumen = (namaSkema: string, nilai: unknown): boolean =>
  cocokSkema({ $ref: `#/components/schemas/${namaSkema}` }, nilai, dokumenOpenAPI.components.schemas);
before(async () => { const hasil = await mulaiApp(); server = hasil.server; baseUrl = hasil.baseUrl; });
after(async () => { await hentikanApp(server); });
beforeEach(() => { bersihkanToko(); });
describe("Integrasi Kontrak OpenAPI", () => {
  it("GET /openapi.json mengembalikan dokumen OpenAPI 3.1.0", async () => {
    const res = await kirim(baseUrl, "/openapi.json");
    assert.equal(res.status, 200);
    assert.equal(res.headers.get("cache-control"), "no-store");
    assert.equal((res.body as { openapi: string }).openapi, "3.1.0");
  });
  it("GET /docs mengembalikan HTML dokumentasi", async () => {
    const response = await fetch(`${baseUrl}/docs`);
    const html = await response.text();
    assert.equal(response.status, 200);
    assert.match(html, /API E-Warung Kampus/);
  });
  it("GET /health sesuai skema ResponsHealth", async () => {
    const res = await kirim(baseUrl, "/health");
    assert.equal(res.status, 200);
    assert.equal(sesuaiDokumen("ResponsHealth", res.body), true);
  });
  it("POST /api/menu (201) dan duplikat (409) sesuai skema", async () => {
    const buat = await kirim(baseUrl, "/api/menu", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ nama: "Nasi Goreng", kategori: "Makanan", harga: 15000, stok: 10, deskripsi: "Pedas" }) });
    assert.equal(buat.status, 201);
    assert.equal(sesuaiDokumen("ResponsMenu", buat.body), true);
    const dup = await kirim(baseUrl, "/api/menu", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ nama: "nasi goreng", kategori: "makanan", harga: 15000 }) });
    assert.equal(dup.status, 409);
    assert.equal(sesuaiDokumen("ResponsError", dup.body), true);
  });
  it("GET /api/menu dan GET /api/menu/999 sesuai skema", async () => {
    const list = await kirim(baseUrl, "/api/menu");
    assert.equal(list.status, 200);
    assert.equal(sesuaiDokumen("ResponsDaftarMenu", list.body), true);
    const notFound = await kirim(baseUrl, "/api/menu/999");
    assert.equal(notFound.status, 404);
    assert.equal(sesuaiDokumen("ResponsError", notFound.body), true);
  });
  it("DELETE /api/menu/1 mengembalikan 204 tanpa body", async () => {
    await kirim(baseUrl, "/api/menu", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ nama: "Teh Manis", kategori: "Minuman", harga: 5000 }) });
    const del = await kirim(baseUrl, "/api/menu/1", { method: "DELETE" });
    assert.equal(del.status, 204);
  });
});
