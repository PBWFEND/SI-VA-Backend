/**
 * Penampil dokumentasi HTML sederhana (BUKAN Swagger UI resmi) yang dibentuk
 * dari objek OpenAPI yang sama dengan /openapi.json. Seluruh teks di-escape
 * untuk mencegah injeksi HTML.
 */

import type { DokumenOpenAPI, OperasiDokumen, ParameterDokumen, ResponsDokumen } from "./openapi.ts";

const amankan = (nilai: string): string =>
  nilai
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

const daftarParameter = (parameter: ParameterDokumen[]): string =>
  [
    "<h3>Parameter</h3><ul>",
    ...parameter.map(
      (p) => `<li><code>${amankan(p.name)}</code> (${amankan(p.in)}): ${amankan(p.description)}</li>`,
    ),
    "</ul>",
  ].join("");

const deskripsiRespons = (dokumen: DokumenOpenAPI, respons: ResponsDokumen): string => {
  if (respons.description) return respons.description;
  if (respons.$ref) {
    const nama = respons.$ref.split("/").at(-1) ?? "";
    return dokumen.components.responses?.[nama]?.description ?? nama;
  }
  return "";
};

const daftarRespons = (dokumen: DokumenOpenAPI, operasi: OperasiDokumen): string =>
  [
    "<h3>Response</h3><ul>",
    ...Object.entries(operasi.responses).map(
      ([status, respons]) =>
        `<li><code>${amankan(status)}</code> ${amankan(deskripsiRespons(dokumen, respons))}</li>`,
    ),
    "</ul>",
  ].join("");

const badanPermintaan = (operasi: OperasiDokumen): string => {
  const media = operasi.requestBody?.content["application/json"];
  if (!media?.example) return "";
  return `<h3>Request body (contoh)</h3><pre>${amankan(JSON.stringify(media.example, null, 2))}</pre>`;
};

const methodDikenal = new Set(["get", "post", "put", "patch", "delete"]);

export const halamanDokumentasi = (dokumen: DokumenOpenAPI): string => {
  const bagian = Object.entries(dokumen.paths).flatMap(([path, ops]) =>
    Object.entries(ops)
      .filter(([method]) => methodDikenal.has(method))
      .map(([method, op]) =>
        [
          "<article>",
          `<h2>${amankan(method.toUpperCase())} ${amankan(path)}</h2>`,
          `<p>${amankan(op.summary)}</p>`,
          op.security ? "<p><strong>Auth:</strong> Bearer JWT</p>" : "",
          op.parameters ? daftarParameter(op.parameters) : "",
          badanPermintaan(op),
          daftarRespons(dokumen, op),
          "</article>",
        ].join(""),
      ),
  );

  return [
    "<!doctype html>",
    '<html lang="id"><head><meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    `<title>${amankan(dokumen.info.title)}</title>`,
    "<style>body{font-family:system-ui,sans-serif;max-width:56rem;margin:2rem auto;padding:0 1rem;line-height:1.5}article{border-top:1px solid #ccc;padding:1rem 0}code,pre{background:#f3f3f3;padding:.1rem .3rem}pre{padding:.6rem;overflow:auto}</style>",
    `</head><body><h1>${amankan(dokumen.info.title)}</h1>`,
    `<p>Versi ${amankan(dokumen.info.version)}. Sumber kontrak: <a href="/openapi.json">/openapi.json</a>. <em>(Penampil HTML sederhana, bukan Swagger UI resmi.)</em></p>`,
    `<p>${amankan(dokumen.info.description)}</p>`,
    ...bagian,
    "</body></html>",
  ].join("\n");
};
