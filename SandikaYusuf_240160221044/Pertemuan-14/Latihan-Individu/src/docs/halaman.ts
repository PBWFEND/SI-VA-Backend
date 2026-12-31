import type { DokumenOpenAPI, OperasiDokumen, ParameterDokumen } from "./openapi.ts";

const amankan = (nilai: string): string =>
  nilai
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

const daftarParameter = (parameter: ParameterDokumen[]): string =>
  ["<h3>Parameter</h3><ul>", ...parameter.map((p) => `<li><code>${amankan(p.name)}</code> (${amankan(p.in)}): ${amankan(p.description)}</li>`), "</ul>"].join("");

const daftarRespons = (operasi: OperasiDokumen): string =>
  ["<h3>Response</h3><ul>", ...Object.entries(operasi.responses).map(([s, r]) => `<li><code>${amankan(s)}</code> ${amankan(r.description)}</li>`), "</ul>"].join("");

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
          op.parameters ? daftarParameter(op.parameters) : "",
          daftarRespons(op),
          "</article>",
        ].join(""),
      ),
  );

  return [
    "<!doctype html>",
    '<html lang="id"><head><meta charset="utf-8">',
    `<title>${amankan(dokumen.info.title)}</title>`,
    "<style>body{font-family:system-ui,sans-serif;max-width:52rem;margin:2rem auto;padding:0 1rem}article{border-top:1px solid #ccc;padding:1rem 0}code{background:#f3f3f3;padding:.1rem .3rem}</style>",
    `</head><body><h1>${amankan(dokumen.info.title)}</h1>`,
    `<p>Versi ${amankan(dokumen.info.version)}. Sumber: <a href="/openapi.json">/openapi.json</a>.</p>`,
    `<p>${amankan(dokumen.info.description)}</p>`,
    ...bagian,
    "</body></html>",
  ].join("\n");
};
