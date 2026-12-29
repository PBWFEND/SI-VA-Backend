/**
 * Pertemuan 14 — Client integrasi yang memakai dokumen OpenAPI sebagai kontrak.
 * Tujuan: menunjukkan cara client membaca kontrak, memeriksa status yang
 *         terdokumentasi, dan memvalidasi response sebelum memakai datanya.
 * Cara menjalankan: jalankan `npm start` pada terminal lain, lalu `npm run client`.
 * Contoh pengujian: client mencetak enam langkah integrasi dan dua validasi gagal.
 */

import { cocokSkema } from "./src/docs/skema.ts";
import { dokumenOpenAPI } from "./src/docs/openapi.ts";
 
const baseUrl = process.env.API_BASE_URL ?? "http://localhost:3014";

/** Kontrak diambil dari objek yang sama dengan yang disajikan server. */
const skemaDokumen = dokumenOpenAPI.components.schemas;

/** Query tidak menjadi bagian dari kunci path pada dokumen OpenAPI. */
const pathKontrak = (path: string): string => path.split("?")[0] ?? path; 

/**
 * Path konkret dicocokkan dengan template pada dokumen. Unsur `{id}` menerima
 * nilai apa pun pada posisinya, sehingga `/api/buku/1` memakai `/api/buku/{id}`.
 */
const templatePath = (path: string): string | undefined => {
  const unsur = pathKontrak(path).split("/");
  return Object.keys(dokumenOpenAPI.paths).find((template) => {
    const pola = template.split("/");
    return pola.length === unsur.length
      && pola.every((bagian, indeks) => bagian.startsWith("{") || bagian === unsur[indeks]);
  });
};

/** Status yang terdokumentasi untuk satu path dan method, termasuk error. */
const statusTerdokumentasi = (path: string, method: string): number[] => {
  const template = templatePath(path);
  if (template === undefined) return [];
  const operasi = dokumenOpenAPI.paths[template]?.[method];
  if (operasi === undefined) return [];
  return Object.keys(operasi.responses).map(Number);
};

/**
 * Memeriksa status response terhadap dokumen sebelum body diurai. Pemeriksaan
 * ini membuat ketidaksesuaian kontrak terlihat lebih awal daripada error TypeError.
 */
const pastikanStatus = (path: string, method: string, status: number): void => {
  const daftar = statusTerdokumentasi(path, method);
  if (!daftar.includes(status)) {
    throw new Error(`Status ${status} untuk ${method.toUpperCase()} ${templatePath(path) ?? pathKontrak(path)} tidak terdokumentasi`);
  }
};

/** Memeriksa body terhadap skema di `components.schemas` dokumen. */
const pastikanSkema = (nama: string, nilai: unknown): void => {
  const skema = skemaDokumen[nama];
  if (skema === undefined || !cocokSkema({ $ref: `#/components/schemas/${nama}` }, nilai, skemaDokumen)) {
    throw new Error(`Response tidak sesuai dengan skema ${nama}`);
  }
};

/** Mengirim request dan mengembalikan status bersama body yang sudah diurai. */
const panggil = async (
  path: string,
  method: string,
  init: RequestInit = {},
): Promise<{ status: number; body: unknown }> => {
  const response = await fetch(`${baseUrl}${path}`, init);
  const teks = await response.text();
  const body: unknown = teks === "" ? undefined : JSON.parse(teks) as unknown;
  pastikanStatus(path, method, response.status);
  return { status: response.status, body };
};

/** Mencetak satu langkah agar alur integrasi mudah diikuti pada terminal. */
const laporkan = (langkah: string, keterangan: string): void => {
  process.stdout.write(`${langkah}: ${keterangan}\n`);
};

/** Menjalankan seluruh alur dari pembacaan kontrak hingga validasi error. */
const jalankan = async (): Promise<void> => {
  const kontrak = await panggil("/openapi.json", "get");
  const dokumen = kontrak.body;
  if (dokumen === null || typeof dokumen !== "object") {
    throw new Error("Dokumen OpenAPI bukan objek");
  }
  laporkan("1. Kontrak", `OpenAPI ${dokumenOpenAPI.openapi}, ${Object.keys(dokumenOpenAPI.paths).length} path`);

  const sehat = await panggil("/health", "get");
  pastikanSkema("ResponsSehat", sehat.body);
  laporkan("2. Kesehatan", `status ${sehat.status}`);

  const buku = await panggil("/api/buku", "post", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ judul: "Clean Code", penulis: "Robert Martin", stok: 5 }),
  });
  pastikanSkema("ResponsBuku", buku.body);
  laporkan("3. Buat buku", `status ${buku.status}`);

  const daftar = await panggil("/api/buku?judul=clean&minStok=3", "get");
  pastikanSkema("ResponsDaftarBuku", daftar.body);
  laporkan("4. Daftar buku", `status ${daftar.status}`);

  const detail = await panggil("/api/buku/1", "get");
  pastikanSkema("ResponsBuku", detail.body);
  laporkan("5. Detail buku", `status ${detail.status}`);

  const gagal = await panggil("/api/buku", "post", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ judul: "", penulis: "Robert Martin" }),
  });
  pastikanSkema("ResponsError", gagal.body);
  laporkan("6. Validasi gagal", `status ${gagal.status}, skema error sesuai`);

  const contohBenar = { judul: "Clean Code", penulis: "Robert Martin", stok: 5 };
  const contohSalah = { judul: "", penulis: "Robert Martin" };
  const benar = cocokSkema({ $ref: "#/components/schemas/BukuBaru" }, contohBenar, skemaDokumen);
  const salah = cocokSkema({ $ref: "#/components/schemas/BukuBaru" }, contohSalah, skemaDokumen);
  laporkan("7. Contoh skema benar", benar ? "true" : "false");
  laporkan("8. Contoh skema salah", salah ? "true" : "false");
};

try {
  await jalankan();
} catch (error_) {
  const pesan = error_ instanceof Error ? error_.message : "Kegagalan tidak dikenali";
  process.stderr.write(`client gagal: ${pesan}\n`);
  process.exitCode = 1;
}