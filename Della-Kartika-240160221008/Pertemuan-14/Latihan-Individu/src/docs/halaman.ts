/**
 * Latihan Individu Pertemuan 14 — Pembentuk halaman HTML dokumentasi dari dokumen OpenAPI.
 */

import type { DokumenOpenAPI, OperasiDokumen, ParameterDokumen } from "./openapi.ts";

const amankan = (nilai: string): string => nilai
  .replaceAll("&", "&amp;")
  .replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;")
  .replaceAll('"', "&quot;");

const contohTeks = (nilai: unknown): string => {
  const teks = JSON.stringify(nilai);
  return teks === undefined ? "" : amankan(teks);
};

const daftarParameter = (parameter: ParameterDokumen[]): string => [
  "<h3>Parameter</h3>",
  "<ul>",
  ...parameter.map((item) =>
    `<li><code>${amankan(item.name)}</code> pada ${amankan(item.in)}: ${amankan(item.description)}</li>`),
  "</ul>",
].join("");

const daftarRespons = (operasi: OperasiDokumen): string => [
  "<h3>Response</h3>",
  "<ul>",
  ...Object.entries(operasi.responses).map(([status, respons]) =>
    `<li><code>${amankan(status)}</code> ${amankan(respons.description)}</li>`),
  "</ul>",
].join("");

const badanPermintaan = (operasi: OperasiDokumen): string => {
  if (operasi.requestBody === undefined) return "";
  const media = operasi.requestBody.content["application/json"];
  if (media === undefined) return "";
  return [
    "<h3>Request body</h3>",
    `<pre>${contohTeks(media.example)}</pre>`,
  ].join("");
};

const bagianOperasi = (method: string, path: string, operasi: OperasiDokumen): string => [
  "<article>",
  `<h2>${amankan(method.toUpperCase())} ${amankan(path)}</h2>`,
  `<p>${amankan(operasi.summary)}</p>`,
  operasi.parameters === undefined ? "" : daftarParameter(operasi.parameters),
  badanPermintaan(operasi),
  daftarRespons(operasi),
  "</article>",
].join("");

const methodDikenal = new Set(["get", "post", "put", "patch", "delete"]);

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
