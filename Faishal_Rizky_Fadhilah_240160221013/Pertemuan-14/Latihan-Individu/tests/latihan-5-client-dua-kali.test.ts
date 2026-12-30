/**
 * Latihan 5 P14 (§19.5):
 * Menjalankan client demo dua kali berturut-turut dan membandingkan hasilnya.
 */
import { after, before, beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import { app, resetBukuP14 } from "../../Tugas-Dokumentasi-API-dan-Demo-Integrasi/app.ts";
import { jalankanClientDemo } from "../../Tugas-Dokumentasi-API-dan-Demo-Integrasi/client.ts";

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

describe("P14 Latihan 5 — Perbandingan Dua Eksekusi Client Demo", () => {
  it("kedua eksekusi client mengembalikan struktur dan versi kontrak yang konsisten", async () => {
    const out1 = await jalankanClientDemo(baseUrl);
    const out2 = await jalankanClientDemo(baseUrl);
    assert.equal(out1.openapiVersion, out2.openapiVersion);
    assert.equal(out1.pathCount, out2.pathCount);
    assert.equal(out1.judul, out2.judul);
    assert.notEqual(out1.createdId, out2.createdId);
  });
});
