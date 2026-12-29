/**
 * RuangLab Kampus — Pemrograman Web Backend (USA-WP2360225)
 * Nama  : Muhamad Khotim Mubarok
 * NIM   : 240160221024
 * Kelas : SI-VA
 */

import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import { after, beforeEach, describe, it } from "node:test";
import app from "../../app.ts";
import { kosongkanToko } from "../../src/service/ruang.service.ts";

const server = app.listen(0, "127.0.0.1");
const baseUrl = () => `http://127.0.0.1:${(server.address() as AddressInfo).port}`;

beforeEach(() => kosongkanToko());
after(() => server.close());

describe("Integrasi /api/ruang", () => {
  it("POST lalu GET dan DELETE berjalan konsisten", async () => {
    const buatRes = await fetch(`${baseUrl()}/api/ruang`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kode: "LAB-RPL", nama: "Lab RPL", gedung: "A", kapasitas: 40, kategori: "LAB" }),
    });
    assert.equal(buatRes.status, 201);
    const created = (await buatRes.json()) as { data: { id: number } };

    const getRes = await fetch(`${baseUrl()}/api/ruang/${created.data.id}`);
    assert.equal(getRes.status, 200);

    const delRes = await fetch(`${baseUrl()}/api/ruang/${created.data.id}`, { method: "DELETE" });
    assert.equal(delRes.status, 204);

    const missingRes = await fetch(`${baseUrl()}/api/ruang/${created.data.id}`);
    assert.equal(missingRes.status, 404);
  });

  it("menolak kode ruang duplikat dengan 409 CONFLICT", async () => {
    const body = JSON.stringify({ kode: "LAB-DB", nama: "Lab Basis Data", gedung: "A", kapasitas: 35, kategori: "LAB" });
    await fetch(`${baseUrl()}/api/ruang`, { method: "POST", headers: { "Content-Type": "application/json" }, body });
    const dupRes = await fetch(`${baseUrl()}/api/ruang`, { method: "POST", headers: { "Content-Type": "application/json" }, body });
    assert.equal(dupRes.status, 409);
  });
});
