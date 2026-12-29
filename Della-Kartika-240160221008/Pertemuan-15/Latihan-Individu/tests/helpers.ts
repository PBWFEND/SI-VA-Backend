/**
 * Pertemuan 15 — Perlengkapan bersama test integrasi.
 * Tujuan: menyalakan app pada port sementara, mengirim request HTTP, dan
 *         menyediakan pembantu pembacaan body agar assertion tetap ringkas.
 * Cara menjalankan: diimpor oleh tests/integration/deploy.test.ts.
 * Contoh pengujian: `kirim(baseUrl, "/health")` mengembalikan status 200.
 */

import { once } from "node:events";
import type { Server } from "node:http";
import { app } from "../app.ts";
import { kosongkanToko } from "../src/service/buku.service.ts";

// Error handler membaca NODE_ENV saat request diproses. Menetapkannya di sini
// menjaga keluaran test tetap bersih dan tidak bergantung pada shell pemanggil.
process.env.NODE_ENV = "test";

/** Hasil request yang disederhanakan menjadi tiga bagian yang diuji. */
export type HasilRequest = {
  status: number;
  headers: Headers;
  body: unknown;
};

/**
 * Port 0 membuat sistem operasi memilih port kosong, sehingga beberapa berkas
 * test dapat berjalan bersamaan tanpa bentrok.
 */
export const mulaiApp = async (): Promise<{ server: Server; baseUrl: string }> => {
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");

  const alamat = server.address();
  if (alamat === null || typeof alamat === "string") {
    throw new Error("Alamat server tidak tersedia");
  }
  return { server, baseUrl: `http://127.0.0.1:${alamat.port}` };
};

/** Menutup server sementara setelah seluruh test dalam satu berkas selesai. */
export const hentikanApp = async (server: Server): Promise<void> => {
  await new Promise<void>((resolve, reject) => {
    server.close((galat) => {
      if (galat === undefined || galat === null) resolve();
      else reject(galat);
    });
  });
};

/** Mengirim request dan mengurai body JSON menjadi nilai bertipe unknown. */
export const kirim = async (
  baseUrl: string,
  path: string,
  init: RequestInit = {},
): Promise<HasilRequest> => {
  const response = await fetch(`${baseUrl}${path}`, init);
  const teks = await response.text();
  const body: unknown = teks === "" ? undefined : (JSON.parse(teks) as unknown);
  return { status: response.status, headers: response.headers, body };
};

/** Membentuk request POST JSON agar tiap test tidak mengulang header. */
export const jsonPost = (data: unknown): RequestInit => ({
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(data),
});

/**
 * Memastikan body berupa objek sebelum field-nya diuji. Pelemparan di sini
 * membuat test gagal dengan pesan jelas jika response bukan JSON objek.
 */
export const sebagaiObjek = (body: unknown): Record<string, unknown> => {
  if (body === null || typeof body !== "object" || Array.isArray(body)) {
    throw new Error("Body bukan objek JSON");
  }
  return body as Record<string, unknown>;
};

/** Mengembalikan penyimpanan ke keadaan awal sebelum setiap test. */
export const bersihkanToko = (): void => kosongkanToko();
