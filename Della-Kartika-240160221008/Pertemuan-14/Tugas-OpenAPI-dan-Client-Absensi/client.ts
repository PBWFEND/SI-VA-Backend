/**
 * Pertemuan 14 (Tugas Individu) — Client Integrasi Berbasis Kontrak OpenAPI 3.1.
 * Mengambil dokumen kontrak langsung dari GET /openapi.json melalui native fetch,
 * mencocokkan path template seperti `/api/absensi/{id}`, membuang query string,
 * memeriksa status HTTP, serta memvalidasi body terhadap `components.schemas` + `$ref`.
 */

import type { DokumenOpenAPI } from "./src/docs/openapi.ts";
import { cocokSkema, type DaftarSkema } from "./src/docs/skema.ts";

const baseUrl = process.env.API_BASE_URL ?? "http://localhost:3015";

const pathKontrak = (path: string): string => path.split("?")[0] ?? path;

const templatePath = (dokumen: DokumenOpenAPI, path: string): string | undefined => {
  const unsur = pathKontrak(path).split("/");
  return Object.keys(dokumen.paths).find((template) => {
    const pola = template.split("/");
    return (
      pola.length === unsur.length &&
      pola.every((bagian, indeks) => bagian.startsWith("{") || bagian === unsur[indeks])
    );
  });
};

const statusTerdokumentasi = (
  dokumen: DokumenOpenAPI,
  path: string,
  method: string
): number[] => {
  const template = templatePath(dokumen, path);
  if (template === undefined) return [];
  const operasi = dokumen.paths[template]?.[method.toLowerCase()];
  if (operasi === undefined) return [];
  return Object.keys(operasi.responses).map(Number);
};

const pastikanDokumenValid = (nilai: unknown): DokumenOpenAPI => {
  if (nilai === null || typeof nilai !== "object" || Array.isArray(nilai)) {
    throw new Error("Dokumen OpenAPI dari /openapi.json bukan objek JSON yang valid");
  }
  const kandidat = nilai as Partial<DokumenOpenAPI>;
  if (
    typeof kandidat.openapi !== "string" ||
    kandidat.paths === undefined ||
    typeof kandidat.paths !== "object" ||
    kandidat.components === undefined ||
    typeof kandidat.components.schemas !== "object"
  ) {
    throw new Error("Struktur dokumen OpenAPI tidak lengkap (openapi/paths/components.schemas)");
  }
  return kandidat as DokumenOpenAPI;
};

const pastikanStatus = (
  dokumen: DokumenOpenAPI,
  path: string,
  method: string,
  status: number
): void => {
  const daftar = statusTerdokumentasi(dokumen, path, method);
  if (!daftar.includes(status)) {
    throw new Error(
      `Status ${status} untuk ${method.toUpperCase()} ${
        templatePath(dokumen, path) ?? pathKontrak(path)
      } tidak terdokumentasi di OpenAPI`
    );
  }
};

const pastikanSkema = (
  schemas: DaftarSkema,
  namaSkema: string,
  nilai: unknown
): void => {
  if (
    schemas[namaSkema] === undefined ||
    !cocokSkema({ $ref: `#/components/schemas/${namaSkema}` }, nilai, schemas)
  ) {
    throw new Error(`Response tidak sesuai dengan kontrak skema ${namaSkema}`);
  }
};

const panggilTervalidasi = async (
  dokumen: DokumenOpenAPI,
  path: string,
  method: string,
  init: RequestInit = {}
): Promise<{ status: number; body: unknown }> => {
  const response = await fetch(`${baseUrl}${path}`, { ...init, method });
  const teks = await response.text();
  const body: unknown = teks === "" ? undefined : (JSON.parse(teks) as unknown);
  pastikanStatus(dokumen, path, method, response.status);
  return { status: response.status, body };
};

const laporkan = (langkah: string, keterangan: string): void => {
  process.stdout.write(`${langkah}: ${keterangan}\n`);
};

const jalankan = async (): Promise<void> => {
  // 1. Ambil dokumen kontrak langsung dari endpoint /openapi.json
  const resKontrak = await fetch(`${baseUrl}/openapi.json`);
  if (!resKontrak.ok) {
    throw new Error(`Gagal mengambil /openapi.json: HTTP ${resKontrak.status}`);
  }
  const dokumen = pastikanDokumenValid((await resKontrak.json()) as unknown);
  const schemas = dokumen.components.schemas;
  laporkan(
    "1. Kontrak",
    `OpenAPI ${dokumen.openapi}, ${Object.keys(dokumen.paths).length} path termuat dari /openapi.json`
  );

  // 2. Periksa endpoint kesehatan
  const sehat = await panggilTervalidasi(dokumen, "/health", "GET");
  pastikanSkema(schemas, "ResponsSehat", sehat.body);
  laporkan("2. Kesehatan", `status ${sehat.status} (ResponsSehat valid)`);

  // 3. Ambil daftar absensi menggunakan query string (uji strip query string)
  const daftar = await panggilTervalidasi(dokumen, "/api/absensi?status=Hadir", "GET");
  pastikanSkema(schemas, "ResponsDaftarAbsensi", daftar.body);
  const daftarData = (daftar.body as { data: Array<{ id: number }> }).data;
  laporkan("3. Daftar absensi", `status ${daftar.status}, ${daftarData.length} baris valid`);

  // 4. Tambah absensi baru (POST /api/absensi)
  const buat = await panggilTervalidasi(dokumen, "/api/absensi", "POST", {
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      anggotaId: 1,
      tanggal: "2026-12-17T00:00:00.000Z",
      waktuMasuk: "08:00",
      status: "Hadir",
      keterangan: "Uji integrasi client berbasis kontrak OpenAPI",
    }),
  });
  pastikanSkema(schemas, "ResponsAbsensi", buat.body);
  const createdId = (buat.body as { data: { id: number } }).data.id;
  laporkan("4. Buat absensi", `status ${buat.status}, id=${createdId} (ResponsAbsensi valid)`);

  try {
    // 5. Ambil detail menggunakan parameter path (uji pencocokan template /api/absensi/{id})
    const detail = await panggilTervalidasi(dokumen, `/api/absensi/${createdId}`, "GET");
    pastikanSkema(schemas, "ResponsAbsensi", detail.body);
    laporkan("5. Detail absensi", `status ${detail.status}, template /api/absensi/{id} cocok`);

    // 6. Perbarui sebagian absensi (PATCH /api/absensi/{id})
    const ubah = await panggilTervalidasi(dokumen, `/api/absensi/${createdId}`, "PATCH", {
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: "Izin",
        keterangan: "Diperbarui oleh client tervalidasi",
      }),
    });
    pastikanSkema(schemas, "ResponsAbsensi", ubah.body);
    laporkan("6. Ubah absensi", `status ${ubah.status} (ResponsAbsensi valid)`);
  } finally {
    // 7. Hapus data uji agar database tetap bersih (DELETE /api/absensi/{id} -> 204)
    const hapus = await panggilTervalidasi(dokumen, `/api/absensi/${createdId}`, "DELETE");
    laporkan("7. Hapus data uji", `status ${hapus.status} (No Content)`);
  }

  // 8. Uji response error 404 terhadap skema ResponsError
  const tidakDitemukan = await panggilTervalidasi(dokumen, "/api/absensi/999999", "GET");
  pastikanSkema(schemas, "ResponsError", tidakDitemukan.body);
  const kodeError = (tidakDitemukan.body as { code: string }).code;
  laporkan("8. Validasi error 404", `status ${tidakDitemukan.status}, code=${kodeError} sesuai ResponsError`);

  // 9. Pemeriksaan skema lokal contoh input valid dan invalid
  const contohBenar = {
    anggotaId: 1,
    tanggal: "2026-12-17T00:00:00.000Z",
    status: "Hadir",
  };
  const contohSalah = { anggotaId: 0, status: "Bolos" };
  laporkan(
    "9. Contoh skema AbsensiBaru (benar)",
    String(cocokSkema({ $ref: "#/components/schemas/AbsensiBaru" }, contohBenar, schemas))
  );
  laporkan(
    "10. Contoh skema AbsensiBaru (salah)",
    String(cocokSkema({ $ref: "#/components/schemas/AbsensiBaru" }, contohSalah, schemas))
  );
};

try {
  await jalankan();
} catch (error_) {
  const pesan = error_ instanceof Error ? error_.message : "Kegagalan tidak dikenali";
  process.stderr.write(`client gagal: ${pesan}\n`);
  process.exitCode = 1;
}
