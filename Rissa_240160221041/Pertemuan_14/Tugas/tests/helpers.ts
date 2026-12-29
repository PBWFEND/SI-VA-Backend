/**
 * Pertemuan 14 — Perlengkapan bersama test integrasi.
 * Tujuan: menyalakan app pada port sementara, mengirim request HTTP, dan
 *         menyediakan pembantu pembacaan body agar assertion tetap ringkas.
 * Cara menjalankan: diimpor oleh berkas di tests/integration/.
 * Contoh pengujian: `kirim(baseUrl, "/openapi.json")` mengembalikan dokumen API.
 */

import { once } from "node:events";
import type { Server } from "node:http";
import { app } from "../app.ts";
import { kosongkanToko } from "../src/service/buku.service.ts"; 

// Error handler membaca NODE_ENV saat request diproses. Menetapkannya di sini
// menjaga keluaran test tetap bersih tanpa mengubah skrip di sistem operasi lain.
process.env.NODE_ENV = "test";

/** Hasil request yang disederhanakan menjadi tiga bagian yang diuji. */
export type HasilRequest = {
  status: number;
  headers: Headers;
  body: unknown;
}; 

/**
 * Menyalakan app pada port 0. Sistem operasi yang memilih port kosong
 * menghindari bentrok ketika beberapa berkas test berjalan bersamaan.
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

/** Menutup server sementara setelah semua test dalam satu berkas selesai. */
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
  const body: unknown = teks === "" ? undefined : JSON.parse(teks) as unknown;
  return { status: response.status, headers: response.headers, body };
};

/** Mengambil response teks untuk endpoint yang tidak menghasilkan JSON. */
export const kirimTeks = async (baseUrl: string, path: string): Promise<{ status: number; teks: string }> => {
  const response = await fetch(`${baseUrl}${path}`);
  return { status: response.status, teks: await response.text() };
};

/** Membentuk request POST JSON agar tiap test tidak mengulang header. */
export const jsonPost = (data: unknown): RequestInit => ({
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(data),
});

/**
 * Memastikan body berupa objek sebelum `field`-nya diuji. Pelemparan di sini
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