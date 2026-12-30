/**
 * Latihan 1 P14 (§19.1):
 * Memverifikasi field opsional `penerbit` pada skema BukuBaru/Buku serta validasi endpoint POST /api/buku.
 */
import { after, before, beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import { openApiSpec } from "../../Tugas-Dokumentasi-API-dan-Demo-Integrasi/src/docs/openapi.ts";
import { app, resetBukuP14 } from "../../Tugas-Dokumentasi-API-dan-Demo-Integrasi/app.ts";

let server: Server;
let baseUrl = "";

before(async () => {
  await new Promise<void>((resolve) => {
    server = app.listen(0, () => {
      const addr = server.address();
      baseUrl = `http://127.0.0.1:${typeof addr === "object" && addr ? addr.port : 0}`;
      resolve();
    });
  });
});

beforeEach(() => resetBukuP14());
after(async () => {
  await new Promise<void>((resolve, reject) => server.close((e) => (e ? reject(e) : resolve())));
});

describe("P14 Latihan 1 — Field opsional penerbit pada skema & endpoint", () => {
  it("penerbit ada di BukuBaru dan Buku namun tidak wajib (not in required)", () => {
    assert.ok("penerbit" in openApiSpec.components.schemas.BukuBaru.properties);
    assert.ok("penerbit" in openApiSpec.components.schemas.Buku.properties);
    assert.equal(openApiSpec.components.schemas.BukuBaru.required.includes("penerbit"), false);
  });

  it("POST /api/buku menerima payload tanpa penerbit (201) dan dengan penerbit valid (201), menolak 1 char (400)", async () => {
    const r1 = await fetch(`${baseUrl}/api/buku`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ judul: "Buku Tanpa Penerbit", penulis: "Faishal", stok: 2 }),
    });
    assert.equal(r1.status, 201);

    const r2 = await fetch(`${baseUrl}/api/buku`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ judul: "Buku Dengan Penerbit", penulis: "Faishal", stok: 2, penerbit: "UNSAP" }),
    });
    assert.equal(r2.status, 201);

    const r3 = await fetch(`${baseUrl}/api/buku`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ judul: "Buku Salah Penerbit", penulis: "Faishal", stok: 2, penerbit: "X" }),
    });
    assert.equal(r3.status, 400);
  });
});
