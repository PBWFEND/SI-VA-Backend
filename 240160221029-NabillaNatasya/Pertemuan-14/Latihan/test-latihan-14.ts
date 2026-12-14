/**
 * Latihan Individu Pertemuan 14 — Nabilla Natasya Putri (240160221029)
 * Memverifikasi ke-6 topik Latihan P14 secara terukur pada domain Sistem Informasi Absensi.
 */

import assert from "node:assert/strict";
import { dokumenOpenAPI } from "../tugas-dokumentasi-api/src/docs/openapi.ts";
import { cocokSkema, type DokumenOpenAPI } from "../tugas-dokumentasi-api/src/docs/skema.ts";

const jalankan = () => {
  console.log("=== LATIHAN INDIVIDU PERTEMUAN 14 ===");

  // Latihan 1 (adaptasi Absensi): Validasi field opsional `keterangan` pada AbsensiBaru & Absensi
  const skemaBaru = dokumenOpenAPI.components!.schemas!["AbsensiBaru"]!;
  const cocokDenganKeterangan = cocokSkema(
    { nim: "240160221029", nama: "Nabilla Natasya", tanggal: "2026-12-04", status: "Hadir", keterangan: "Sesi pagi" },
    skemaBaru,
    dokumenOpenAPI
  );
  const cocokTanpaKeterangan = cocokSkema(
    { nim: "240160221029", nama: "Nabilla Natasya", tanggal: "2026-12-04", status: "Hadir" },
    skemaBaru,
    dokumenOpenAPI
  );
  assert.deepEqual(cocokDenganKeterangan, []);
  assert.deepEqual(cocokTanpaKeterangan, []);
  console.log("Latihan 1 PASS | Field opsional keterangan tervalidasi baik saat diisi maupun dihilangkan");

  // Latihan 2: Endpoint POST /absensi mendokumentasikan status 429
  const postAbsensi = dokumenOpenAPI.paths["/absensi"]?.["post"] as { responses?: Record<string, unknown> };
  assert.ok(postAbsensi.responses?.["429"]);
  console.log("Latihan 2 PASS | POST /absensi mendokumentasikan respons 429 TooManyRequests");

  // Latihan 3: Menguji contoh ResponsError dengan code INTERNAL
  const skemaError = dokumenOpenAPI.components!.schemas!["ResponsError"]!;
  const contohInternal = {
    success: false,
    code: "INTERNAL",
    message: "Terjadi kesalahan pada server",
    requestId: "req-internal-001",
  };
  assert.deepEqual(cocokSkema(contohInternal, skemaError, dokumenOpenAPI), []);
  console.log("Latihan 3 PASS | Contoh ResponsError dengan code INTERNAL valid terhadap skema OpenAPI");

  // Latihan 4: Simulasi perubahan maxLength hanya di salinan dokumen (contract drift risk)
  const salinanDok: DokumenOpenAPI = JSON.parse(JSON.stringify(dokumenOpenAPI)) as DokumenOpenAPI;
  salinanDok.components!.schemas!["AbsensiBaru"]!.properties!["nama"]!.maxLength = 50;
  // Contoh bawaan ("Nabilla Natasya Putri" = 21 karakter) tetap lulus uji contoh, meski tidak lagi sinkron dengan batas server (100 karakter)
  assert.deepEqual(cocokSkema(salinanDok.components!.schemas!["AbsensiBaru"]!.example, salinanDok.components!.schemas!["AbsensiBaru"]!, salinanDok), []);
  // Namun payload 80 karakter yang sah di server akan gagal terhadap dokumen salinan -> membuktikan perlunya integrasi live!
  const masalahDrift = cocokSkema(
    { nim: "240160221029", nama: "A".repeat(80), tanggal: "2026-12-04", status: "Hadir" },
    salinanDok.components!.schemas!["AbsensiBaru"]!,
    salinanDok
  );
  assert.ok(masalahDrift.length > 0);
  console.log("Latihan 4 PASS | Simulasi contract drift terdeteksi saat panjang input nyata melebihi batas dokumen yang diubah");

  // Latihan 6: Endpoint DELETE /absensi/{id} mendokumentasikan 204 dan 404
  const delAbsensi = dokumenOpenAPI.paths["/absensi/{id}"]?.["delete"] as { responses?: Record<string, unknown> };
  assert.ok(delAbsensi.responses?.["204"]);
  assert.ok(delAbsensi.responses?.["404"]);
  console.log("Latihan 6 PASS | DELETE /absensi/{id} mendokumentasikan status 204 & 404");
};

jalankan();
