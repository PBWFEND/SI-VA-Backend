/**
 * SaranaKampus — Sistem Inventaris & Peminjaman Alat Kampus (USA-WP2360225)
 * Nama  : Imam Abdillah Aulia
 * NIM   : 240160221016
 * Kelas : SI-VA
 */

import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import { after, beforeEach, describe, it } from "node:test";
import app from "../../app.ts";
import { kosongkanToko } from "../../src/service/alat.service.ts";

const server = app.listen(0, "127.0.0.1");
const baseUrl = () => `http://127.0.0.1:${(server.address() as AddressInfo).port}`;

beforeEach(() => kosongkanToko());
after(() => server.close());

describe("Integrasi /api/alat", () => {
  it("POST lalu GET dan DELETE berjalan konsisten", async () => {
    const buatRes = await fetch(`${baseUrl()}/api/alat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kode: "PRJ-01", nama: "Proyektor Epson", lokasi: "Gudang Utama", jumlahTotal: 5, kategori: "PROYEKTOR" }),
    });
    assert.equal(buatRes.status, 201);
    const created = (await buatRes.json()) as { data: { id: number } };

    const getRes = await fetch(`${baseUrl()}/api/alat/${created.data.id}`);
    assert.equal(getRes.status, 200);

    const delRes = await fetch(`${baseUrl()}/api/alat/${created.data.id}`, { method: "DELETE" });
    assert.equal(delRes.status, 204);

    const missingRes = await fetch(`${baseUrl()}/api/alat/${created.data.id}`);
    assert.equal(missingRes.status, 404);
  });

  it("menolak kode alat duplikat dengan 409 CONFLICT", async () => {
    const body = JSON.stringify({ kode: "MIC-01", nama: "Mikrofon Wireless", lokasi: "Ruang Audio", jumlahTotal: 6, kategori: "AUDIO" });
    await fetch(`${baseUrl()}/api/alat`, { method: "POST", headers: { "Content-Type": "application/json" }, body });
    const dupRes = await fetch(`${baseUrl()}/api/alat`, { method: "POST", headers: { "Content-Type": "application/json" }, body });
    assert.equal(dupRes.status, 409);
  });
});
