import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { dokumenOpenAPI } from "../../src/docs/openapi.ts";
import { cocokSkema, type Skema } from "../../src/docs/skema.ts";

const ambilSkema = (nama: string): Skema => {
  const hasil = dokumenOpenAPI.components.schemas[nama];
  assert.ok(hasil !== undefined, `Skema ${nama} tidak ditemukan`);
  return hasil;
};

describe("Unit Test — Pemeriksa Skema & Kelengkapan Dokumen OpenAPI Absensi", () => {
  describe("cocokSkema() — tipe, required, batas nilai, enum, dan $ref", () => {
    it("memvalidasi contoh skema Anggota, Absensi, AbsensiBaru, AbsensiPerubahan, ResponsSehat, dan ResponsSiap", () => {
      for (const nama of [
        "Anggota",
        "Absensi",
        "AbsensiBaru",
        "AbsensiPerubahan",
        "ResponsSehat",
        "ResponsSiap",
      ]) {
        const skema = ambilSkema(nama);
        assert.equal(
          cocokSkema(skema, skema.example, dokumenOpenAPI.components.schemas),
          true,
          `Contoh skema ${nama} harus valid`
        );
      }
    });

    it("menolak data apabila field required tidak lengkap pada AbsensiBaru", () => {
      const tanpaStatus = {
        anggotaId: 1,
        tanggal: "2026-12-17T00:00:00.000Z",
      };
      assert.equal(
        cocokSkema(ambilSkema("AbsensiBaru"), tanpaStatus, dokumenOpenAPI.components.schemas),
        false
      );
    });

    it("memeriksa batas nilai minimum (anggotaId >= 1) dan maxLength (keterangan <= 100)", () => {
      const anggotaIdNol = {
        anggotaId: 0,
        tanggal: "2026-12-17T00:00:00.000Z",
        status: "Hadir",
      };
      assert.equal(
        cocokSkema(ambilSkema("AbsensiBaru"), anggotaIdNol, dokumenOpenAPI.components.schemas),
        false
      );

      const keterangan101 = {
        anggotaId: 1,
        tanggal: "2026-12-17T00:00:00.000Z",
        status: "Hadir",
        keterangan: "k".repeat(101),
      };
      assert.equal(
        cocokSkema(ambilSkema("AbsensiBaru"), keterangan101, dokumenOpenAPI.components.schemas),
        false
      );

      const keteranganNull = {
        anggotaId: 1,
        tanggal: "2026-12-17T00:00:00.000Z",
        status: "Hadir",
        keterangan: null,
      };
      assert.equal(
        cocokSkema(ambilSkema("AbsensiBaru"), keteranganNull, dokumenOpenAPI.components.schemas),
        true
      );
    });

    it("memeriksa enum status absensi dan kode error pada ResponsError", () => {
      const statusSalah = {
        anggotaId: 1,
        tanggal: "2026-12-17T00:00:00.000Z",
        status: "Bolos",
      };
      assert.equal(
        cocokSkema(ambilSkema("AbsensiBaru"), statusSalah, dokumenOpenAPI.components.schemas),
        false
      );

      const errorValid = {
        success: false,
        message: "Data absensi tidak ditemukan",
        code: "NOT_FOUND",
        requestId: "8f14e45f-ea0a-4c1b-9d5e-6f0a1b2c3d4e",
        details: { id: 99 },
      };
      assert.equal(
        cocokSkema(ambilSkema("ResponsError"), errorValid, dokumenOpenAPI.components.schemas),
        true
      );

      const kodeErrorSalah = { ...errorValid, code: "UNKNOWN_ERROR" };
      assert.equal(
        cocokSkema(ambilSkema("ResponsError"), kodeErrorSalah, dokumenOpenAPI.components.schemas),
        false
      );
    });

    it("menyelesaikan rujukan $ref pada ResponsDaftarAbsensi dan melempar error jika $ref tidak ditemukan", () => {
      const daftar = ambilSkema("ResponsDaftarAbsensi").example;
      assert.equal(
        cocokSkema(
          { $ref: "#/components/schemas/ResponsDaftarAbsensi" },
          daftar,
          dokumenOpenAPI.components.schemas
        ),
        true
      );

      assert.throws(() =>
        cocokSkema({ $ref: "#/components/schemas/TidakAda" }, {}, dokumenOpenAPI.components.schemas)
      );
    });
  });

  describe("Kelengkapan dokumen OpenAPI 3.1.0", () => {
    it("memiliki versi openapi 3.1.0, info, servers, tags, dan seluruh path inti", () => {
      assert.equal(dokumenOpenAPI.openapi, "3.1.0");
      assert.ok(dokumenOpenAPI.info.title.length > 0);
      assert.ok(dokumenOpenAPI.servers.length > 0);
      assert.ok(dokumenOpenAPI.tags.length > 0);

      for (const path of ["/health", "/ready", "/api/absensi", "/api/absensi/{id}", "/openapi.json", "/docs"]) {
        assert.ok(Object.hasOwn(dokumenOpenAPI.paths, path), `Path ${path} harus tercantum`);
      }
    });

    it("setiap operasi memiliki tags, summary, description, operationId, dan deskripsi response", () => {
      for (const operasi of Object.values(dokumenOpenAPI.paths)) {
        for (const detail of Object.values(operasi)) {
          assert.ok(detail.tags.length > 0);
          assert.ok(detail.summary.length > 0);
          assert.ok(detail.description.length > 0);
          assert.ok(detail.operationId.length > 0);
          for (const resp of Object.values(detail.responses)) {
            assert.ok(resp.description.length > 0);
          }
        }
      }
    });
  });
});
