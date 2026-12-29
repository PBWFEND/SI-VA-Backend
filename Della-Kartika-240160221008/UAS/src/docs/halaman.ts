/**
 * Pertemuan 14 (Tugas Individu) — Pembentuk halaman HTML dokumentasi API Absensi.
 */

import type { DokumenOpenAPI, OperasiDokumen, ParameterDokumen } from "./openapi.ts";

const amankan = (nilai: string): string =>
  nilai
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

const contohTeks = (nilai: unknown): string => {
  const teks = JSON.stringify(nilai, null, 2);
  return teks === undefined ? "" : amankan(teks);
};

const daftarParameter = (parameter: ParameterDokumen[]): string => [
  "<h3>Parameter</h3>",
  "<ul>",
  ...parameter.map(
    (item) =>
      `<li><code>${amankan(item.name)}</code> (${amankan(item.in)}${
        item.required ? ", wajib" : ", opsional"
      }): ${amankan(item.description)}</li>`
  ),
  "</ul>",
].join("");

const daftarRespons = (operasi: OperasiDokumen): string => [
  "<h3>Status Response</h3>",
  "<ul>",
  ...Object.entries(operasi.responses).map(
    ([status, respons]) =>
      `<li><code>${amankan(status)}</code> — ${amankan(respons.description)}</li>`
  ),
  "</ul>",
].join("");

const badanPermintaan = (operasi: OperasiDokumen): string => {
  if (operasi.requestBody === undefined) return "";
  const media = operasi.requestBody.content["application/json"];
  if (media === undefined) return "";
  return [
    "<h3>Request Body</h3>",
    `<p>${amankan(operasi.requestBody.description)}</p>`,
    `<pre>${contohTeks(media.example)}</pre>`,
  ].join("");
};

const bagianOperasi = (
  method: string,
  path: string,
  operasi: OperasiDokumen
): string => [
  "<article>",
  `<h2><span class="method">${amankan(method.toUpperCase())}</span> <code>${amankan(path)}</code></h2>`,
  `<p><strong>${amankan(operasi.summary)}</strong> — ${amankan(operasi.description)}</p>`,
  `<p class="meta">Operation ID: <code>${amankan(operasi.operationId)}</code></p>`,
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
      .map(([method, detail]) => bagianOperasi(method, path, detail))
  );

  return [
    "<!doctype html>",
    '<html lang="id">',
    "<head>",
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    `<title>${amankan(dokumen.info.title)}</title>`,
    "<style>body{font-family:system-ui,sans-serif;max-width:56rem;margin:2rem auto;padding:0 1rem;line-height:1.55;color:#1e293b}article{border-top:1px solid #cbd5e1;padding:1rem 0}code,pre{background:#f1f5f9;padding:.15rem .35rem;border-radius:4px}pre{padding:.75rem;overflow:auto}.method{display:inline-block;padding:.1rem .45rem;background:#0f172a;color:#fff;border-radius:4px;font-size:.85rem}.meta{color:#475569;font-size:.9rem}</style>",
    "</head>",
    "<body>",
    `<h1>${amankan(dokumen.info.title)}</h1>`,
    `<p>Versi <strong>${amankan(dokumen.info.version)}</strong> (OpenAPI ${amankan(dokumen.openapi)}). Sumber JSON: <a href="/openapi.json">/openapi.json</a>.</p>`,
    `<p>${amankan(dokumen.info.description)}</p>`,
    ...bagian,
    "</body>",
    "</html>",
  ].join("\n");
};
