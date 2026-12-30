/**
 * Latihan 1 P13 (§19.1):
 * Menguji endpoint DELETE /api/buku/:id untuk status 204 dan 404.
 */
import { after, before, beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import { app, resetStore } from "../../Tugas-Test-Suite-Endpoint-Utama/app.ts";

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

beforeEach(() => resetStore());
after(async () => {
  await new Promise<void>((resolve, reject) => server.close((e) => (e ? reject(e) : resolve())));
});

describe("P13 Latihan 1 — DELETE /api/buku/:id (204 dan 404)", () => {
  it("menghapus buku yang ada (204) dan mengembalikan 404 saat dihapus ulang", async () => {
    const createRes = await fetch(`${baseUrl}/api/buku`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ judul: "Buku Dihapus", penulis: "Faishal", stok: 1 }),
    });
    const { data } = (await createRes.json()) as { data: { id: number } };
    assert.equal((await fetch(`${baseUrl}/api/buku/${data.id}`, { method: "DELETE" })).status, 204);
    assert.equal((await fetch(`${baseUrl}/api/buku/${data.id}`, { method: "DELETE" })).status, 404);
  });
});
