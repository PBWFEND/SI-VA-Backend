import assert from "node:assert/strict";
import type http from "node:http";
import { after, before, describe, it } from "node:test";
import { createBukuServer } from "./src/server.ts";
import { resetBukuStore } from "./src/data/buku.store.ts";

let server: http.Server | undefined;
let baseUrl = process.env.BASE_URL?.replace(/\/$/, "") ?? "";
let apiUrl = "";

type JsonObject = Record<string, any>;

async function readJson(response: Response): Promise<JsonObject> {
  const text = await response.text();
  if (!text) return {};
  return JSON.parse(text) as JsonObject;
}

async function createBook(judul: string, stok = 1): Promise<number> {
  const response = await fetch(apiUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ judul, stok }),
  });
  const body = await readJson(response);
  assert.equal(
    response.status,
    201,
    `Gagal membuat data uji. HTTP ${response.status}: ${JSON.stringify(body)}`,
  );
  assert.equal(body.success, true);
  assert.ok(Number.isInteger(body.data?.id));
  return body.data.id as number;
}

describe("Latihan Individu Pertemuan 13 — API Buku", () => {
  let deleteTargetId: number;
  let caseTitle: string;
  let caseTitleId: number;
  let zeroStockTitle: string;
  let zeroStockId: number;

  before(async () => {
    if (!baseUrl) {
      resetBukuStore();
      server = createBukuServer();
      await new Promise<void>((resolve, reject) => {
        server!.once("listening", resolve);
        server!.once("error", reject);
        server!.listen(0, "127.0.0.1");
      });
      const address = server.address();
      assert.ok(address && typeof address !== "string");
      baseUrl = `http://127.0.0.1:${address.port}`;
    }
    apiUrl = `${baseUrl}/api/buku`;

    const suffix = `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
    deleteTargetId = await createBook(`Buku Hapus ${suffix}`, 2);

    caseTitle = `Laskar Pelangi ${suffix}`;
    caseTitleId = await createBook(caseTitle, 3);

    zeroStockTitle = `Buku Stok Nol ${suffix}`;
    zeroStockId = await createBook(zeroStockTitle, 0);
  });

  after(async () => {
    for (const id of [caseTitleId, zeroStockId]) {
      await fetch(`${apiUrl}/${id}`, { method: "DELETE" }).catch(() => undefined);
    }
    if (server?.listening) {
      await new Promise<void>((resolve, reject) => {
        server!.close((err) => (err ? reject(err) : resolve()));
      });
      resetBukuStore();
    }
  });

  it("1. DELETE buku yang tersedia menghasilkan 204 tanpa body", async () => {
    const response = await fetch(`${apiUrl}/${deleteTargetId}`, {
      method: "DELETE",
    });

    assert.equal(response.status, 204);
    assert.equal(await response.text(), "");
  });

  it("2. DELETE ID yang tidak tersedia menghasilkan 404 NOT_FOUND dan requestId", async () => {
    const response = await fetch(`${apiUrl}/999999999`, {
      method: "DELETE",
      headers: { "x-request-id": "req-del-404" },
    });
    const body = await readJson(response);

    assert.equal(response.status, 404);
    assert.equal(body.success, false);
    assert.equal(body.code, "NOT_FOUND");
    assert.equal(body.requestId, "req-del-404");
  });

  it("2b. DELETE ID tidak valid menghasilkan 400 VALIDATION_ERROR", async () => {
    const response = await fetch(`${apiUrl}/bukan-angka`, {
      method: "DELETE",
    });
    const body = await readJson(response);

    assert.equal(response.status, 400);
    assert.equal(body.success, false);
    assert.equal(body.code, "VALIDATION_ERROR");
    assert.ok(body.requestId);
  });

  it("3. Filter judul tidak membedakan huruf besar dan kecil", async () => {
    const variants = [
      caseTitle,
      caseTitle.toLowerCase(),
      caseTitle.toUpperCase(),
    ];

    const resultSets: number[][] = [];
    for (const keyword of variants) {
      const url = new URL(apiUrl);
      url.searchParams.set("judul", keyword);

      const response = await fetch(url);
      assert.equal(response.status, 200);
      const body = await readJson(response);
      assert.equal(body.success, true);
      assert.ok(Array.isArray(body.data));
      assert.ok(body.data.some((item: JsonObject) => item.id === caseTitleId));
      resultSets.push(body.data.map((item: JsonObject) => item.id).sort());
    }

    assert.deepEqual(resultSets[1], resultSets[0]);
    assert.deepEqual(resultSets[2], resultSets[0]);
  });

  it("4. Conflict diperiksa menggunakan code CONFLICT, bukan teks message", async () => {
    const response = await fetch(apiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ judul: caseTitle, stok: 1 }),
    });
    const body = await readJson(response);

    assert.equal(response.status, 409);
    assert.equal(body.success, false);
    assert.equal(body.code, "CONFLICT");
    assert.ok(body.requestId);
  });

  it("5. Judul sepanjang 101 karakter ditolak dengan 400 VALIDATION_ERROR", async () => {
    const response = await fetch(apiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ judul: "A".repeat(101), stok: 1 }),
    });
    const body = await readJson(response);

    assert.equal(response.status, 400);
    assert.equal(body.success, false);
    assert.equal(body.code, "VALIDATION_ERROR");
  });

  it("6. Regresi aturan stok: stok 0 diterima dan stok negatif ditolak", async () => {
    const zeroResp = await fetch(`${apiUrl}/${zeroStockId}`);
    const zeroBody = await readJson(zeroResp);
    assert.equal(zeroResp.status, 200);
    assert.equal(zeroBody.data.stok, 0);
    assert.equal(zeroBody.data.judul, zeroStockTitle);

    const negResp = await fetch(apiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ judul: `Buku Stok Negatif ${Date.now()}`, stok: -1 }),
    });
    const negBody = await readJson(negResp);
    assert.equal(negResp.status, 400);
    assert.equal(negBody.code, "VALIDATION_ERROR");
  });
});
