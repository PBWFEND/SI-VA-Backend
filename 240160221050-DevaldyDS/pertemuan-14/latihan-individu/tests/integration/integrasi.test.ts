import assert from "node:assert/strict";
import { after, beforeEach, describe, it } from "node:test";
import { resetStoreBuku } from "../../src/service/buku.service.js";
import { mulaiServerUji } from "../helpers.js";

describe("Integrasi Latihan Individu", () => {
  let tutup: (() => Promise<void>) | undefined;
  let baseUrl = "";

  beforeEach(async () => {
    resetStoreBuku();
    if (!tutup) {
      const s = await mulaiServerUji();
      baseUrl = s.baseUrl;
      tutup = () =>
        new Promise<void>((resolve, reject) =>
          s.server.close((err) => (err ? reject(err) : resolve())),
        );
    }
  });

  after(async () => {
    if (tutup) await tutup();
  });

  it("menyajikan /openapi.json dan /docs", async () => {
    const jsonRes = await fetch(`${baseUrl}/openapi.json`);
    assert.equal(jsonRes.status, 200);
    assert.equal(jsonRes.headers.get("cache-control"), "no-store");

    const htmlRes = await fetch(`${baseUrl}/docs`);
    assert.equal(htmlRes.status, 200);
    assert.match(htmlRes.headers.get("content-type") ?? "", /text\/html/);
  });

  it("CRUD /buku berjalan dan mengembalikan 404 untuk id tidak ada", async () => {
    const dibuat = await fetch(`${baseUrl}/buku`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        judul: "Domain-Driven Design",
        penulis: "Eric Evans",
        tahun: 2003,
        stok: 2,
      }),
    });
    assert.equal(dibuat.status, 201);

    const hilang = await fetch(`${baseUrl}/buku/99999`);
    assert.equal(hilang.status, 404);
  });
});
