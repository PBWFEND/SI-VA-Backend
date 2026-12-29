/**
 * Pertemuan 14 — Penampil dokumentasi tanpa dependency tambahan.
 * Tujuan: membentuk halaman HTML dari dokumen OpenAPI yang sama dengan endpoint
 *         `/openapi.json`, sehingga daftar endpoint tidak ditulis dua kali.
 * Cara menjalankan: dipanggil oleh route GET /docs.
 * Contoh pengujian: halaman memuat teks `GET /api/buku` dan tautan `/openapi.json`.
 *
 * Halaman ini bukan Swagger UI. Swagger UI dapat memakai berkas JSON yang sama
 * pada mini project mahasiswa, sedangkan contoh ini sengaja memakai HTML sederhana
 * agar praktikum tetap berjalan tanpa paket tambahan.
 */

import type { DokumenOpenAPI, OperasiDokumen, ParameterDokumen } from "./openapi.ts"; 

/** Karakter khusus HTML diubah agar teks dari dokumen tidak dibaca sebagai markup. */
const amankan = (nilai: string): string => nilai
  .replaceAll("&", "&amp;")
  .replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;")
  .replaceAll('"', "&quot;"); 

/** Contoh ditampilkan dalam bentuk JSON yang sudah diamankan. */
const contohTeks = (nilai: unknown): string => {
  const teks = JSON.stringify(nilai);
  return teks === undefined ? "" : amankan(teks);
}; 

/** Parameter ditulis dengan nama, lokasi, dan keterangan singkat. */
const daftarParameter = (parameter: ParameterDokumen[]): string => [
  "<h3>Parameter</h3>",
  "<ul>",
  ...parameter.map((item) =>
    `<li><code>${amankan(item.name)}</code> pada ${amankan(item.in)}: ${amankan(item.description)}</li>`),
  "</ul>",
].join("");

/** Response ditulis sebagai pasangan status code dan deskripsi. */
const daftarRespons = (operasi: OperasiDokumen): string => [
  "<h3>Response</h3>",
  "<ul>",
  ...Object.entries(operasi.responses).map(([status, respons]) =>
    `<li><code>${amankan(status)}</code> ${amankan(respons.description)}</li>`),
  "</ul>",
].join("");

/** Request body ditampilkan jika operasi memang menerimanya. */
const badanPermintaan = (operasi: OperasiDokumen): string => {
  if (operasi.requestBody === undefined) return "";
  const media = operasi.requestBody.content["application/json"];
  if (media === undefined) return "";
  return [
    "<h3>Request body</h3>",
    `<pre>${contohTeks(media.example)}</pre>`,
  ].join("");
};

/** Satu operasi menjadi satu bagian yang dapat dibaca tanpa pengetahuan OpenAPI. */
const bagianOperasi = (method: string, path: string, operasi: OperasiDokumen): string => [
  "<article>",
  `<h2>${amankan(method.toUpperCase())} ${amankan(path)}</h2>`,
  `<p>${amankan(operasi.summary)}</p>`,
  operasi.parameters === undefined ? "" : daftarParameter(operasi.parameters),
  badanPermintaan(operasi),
  daftarRespons(operasi),
  "</article>",
].join("");

/** Hanya method HTTP yang ditampilkan; kunci lain pada path diabaikan. */
const methodDikenal = new Set(["get", "post", "put", "patch", "delete"]);

/**
 * Menyusun seluruh halaman. Judul dan keterangan berasal dari `info`, sedangkan
 * isinya berasal dari `paths`.
 */
export const halamanDokumentasi = (dokumen: DokumenOpenAPI): string => {
  const bagian = Object.entries(dokumen.paths).flatMap(([path, operasi]) =>
    Object.entries(operasi)
      .filter(([method]) => methodDikenal.has(method))
      .map(([method, detail]) => bagianOperasi(method, path, detail)));

  return [
    "<!doctype html>",
    '<html lang="id">',
    "<head>",
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    `<title>${amankan(dokumen.info.title)}</title>`,
    "<style>body{font-family:system-ui,sans-serif;max-width:52rem;margin:2rem auto;padding:0 1rem;line-height:1.5}article{border-top:1px solid #ccc;padding:1rem 0}code,pre{background:#f3f3f3;padding:.1rem .3rem}pre{padding:.6rem;overflow:auto}</style>",
    "</head>",
    "<body>",
    `<h1>${amankan(dokumen.info.title)}</h1>`,
    `<p>Versi ${amankan(dokumen.info.version)}. Sumber: <a href="/openapi.json">/openapi.json</a>.</p>`,
    `<p>${amankan(dokumen.info.description)}</p>`,
    ...bagian,
    "</body>",
    "</html>",
  ].join("\n");
};