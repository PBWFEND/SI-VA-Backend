/**
 * Latihan 2 P13 (§19.2):
 * Memastikan filter query `judul` bersifat case-insensitive.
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

describe("P13 Latihan 2 — Filter judul case-insensitive", () => {
  it("mencocokkan huruf besar/kecil/campuran dengan hasil yang sama", async () => {
    await fetch(`${baseUrl}/api/buku`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ judul: "TypeScript Praktis", penulis: "Faishal", stok: 4 }),
    });
    for (const query of ["typescript", "TYPESCRIPT", "TyPeScRiPt"]) {
      const res = await fetch(`${baseUrl}/api/buku?judul=${query}`);
      const body = (await res.json()) as { total: number; data: Array<{ judul: string }> };
      assert.equal(res.status, 200);
      assert.equal(body.total, 1);
      assert.equal(body.data[0].judul, "TypeScript Praktis");
    }
  });
});
