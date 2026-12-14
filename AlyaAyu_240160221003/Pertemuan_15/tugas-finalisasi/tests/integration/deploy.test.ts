import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import type { Server } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, describe, it } from "node:test";
import { hentikanApp, kirim, mulaiApp, sebagaiObjek } from "../helpers.ts";
import { prisma } from "../../client.ts";
import { resetCacheKonfigurasi } from "../../src/config/env.ts";
import { dokumenOpenAPI } from "../../src/docs/openapi.ts";
import { cocokSkema } from "../../src/docs/skema.ts";
import { jalankanPreflight } from "../../scripts/preflight.ts";

let server: Server;
let baseUrl: string;

before(async () => {
  const hasil = await mulaiApp();
  server = hasil.server;
  baseUrl = hasil.baseUrl;
});

after(async () => {
  await prisma.$disconnect();
  await hentikanApp(server);
});

describe("Integrasi Deployment — /health, /ready, dan Preflight (Pertemuan 15)", () => {
  it("GET /health mengembalikan 200 dengan metadata liveness sesuai skema OpenAPI", async () => {
    const res = await kirim(baseUrl, "/health");
    const isi = sebagaiObjek(res.body);
    assert.equal(res.status, 200);
    assert.equal(isi.success, true);

    const skemaHealth = dokumenOpenAPI.paths["/health"]?.get?.responses["200"]?.content?.["application/json"]?.schema;
    assert.ok(skemaHealth);
    assert.equal(cocokSkema(skemaHealth, isi, dokumenOpenAPI.components.schemas), true);
  });

  it("GET /ready mengembalikan 200 status siap ketika konfigurasi dan SQLite tersedia", async () => {
    const res = await kirim(baseUrl, "/ready");
    const isi = sebagaiObjek(res.body);
    assert.equal(res.status, 200);
    assert.equal(isi.success, true);

    const skemaReady = dokumenOpenAPI.paths["/ready"]?.get?.responses["200"]?.content?.["application/json"]?.schema;
    assert.ok(skemaReady);
    assert.equal(cocokSkema(skemaReady, isi, dokumenOpenAPI.components.schemas), true);
  });

  it("GET /ready mengembalikan 503 ketika konfigurasi tidak valid sedangkan /health tetap 200", async () => {
    const secretAsli = process.env.JWT_SECRET;
    process.env.JWT_SECRET = "pendek";
    resetCacheKonfigurasi();

    try {
      const resReady = await kirim(baseUrl, "/ready");
      const isiReady = sebagaiObjek(resReady.body);
      assert.equal(resReady.status, 503);
      assert.equal(isiReady.success, false);

      const skemaGagal = dokumenOpenAPI.paths["/ready"]?.get?.responses["503"]?.content?.["application/json"]?.schema;
      assert.ok(skemaGagal);
      assert.equal(cocokSkema(skemaGagal, isiReady, dokumenOpenAPI.components.schemas), true);

      const resHealth = await kirim(baseUrl, "/health");
      assert.equal(resHealth.status, 200);
    } finally {
      process.env.JWT_SECRET = secretAsli;
      resetCacheKonfigurasi();
    }
  });

  it("jalankanPreflight menolak production tanpa DATABASE_URL/build dan lolos saat syarat terpenuhi", () => {
    const dirSementara = mkdtempSync(join(tmpdir(), "siva-preflight-"));
    const buildSementara = join(dirSementara, "server.js");

    try {
      const gagal = jalankanPreflight(
        {
          NODE_ENV: "production",
          JWT_SECRET: "rahasia-uji-preflight-alya-240160221003-panjang",
        },
        buildSementara,
      );
      assert.equal(gagal.siap, false);
      assert.equal(gagal.buildSiap, false);
      assert.ok(gagal.masalah.some((m) => m.includes("DATABASE_URL")));
      assert.ok(gagal.masalah.some((m) => m.includes("dist/server.js")));

      writeFileSync(buildSementara, "// dummy build check\n", "utf8");
      const sukses = jalankanPreflight(
        {
          NODE_ENV: "production",
          DATABASE_URL: "postgresql://user:rahasia@db:5432/perpustakaan",
          JWT_SECRET: "rahasia-uji-preflight-alya-240160221003-panjang",
        },
        buildSementara,
      );
      assert.equal(sukses.siap, true);
      assert.equal(sukses.buildSiap, true);
      assert.equal(sukses.database, "postgresql://user:***@db:5432/perpustakaan");
      assert.equal(sukses.masalah.length, 0);
    } finally {
      rmSync(dirSementara, { recursive: true, force: true });
    }
  });
});
