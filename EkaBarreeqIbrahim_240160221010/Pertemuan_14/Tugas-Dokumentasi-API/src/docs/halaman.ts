import type { DokumenOpenAPI } from "./openapi.ts";

const amankan = (teks: string): string =>
  teks.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");

export const halamanDokumentasi = (dok: DokumenOpenAPI): string => {
  const daftar = Object.entries(dok.paths)
    .flatMap(([path, metodeObj]) =>
      Object.entries(metodeObj).map(([method, op]) => {
        const statuses = Object.entries(op.responses)
          .map(([kode, res]) => `<li><strong>${amankan(kode)}</strong>: ${amankan(res.description)}</li>`)
          .join("");
        const params = (op.parameters ?? [])
          .map((p) => `<li><code>${amankan(p.name)}</code> (${amankan(p.in)}, ${p.required ? "wajib" : "opsional"}): ${amankan(p.description)}</li>`)
          .join("");
        return `<section style="border:1px solid #d1d5db;border-radius:8px;padding:12px 16px;margin:12px 0"><h3><span style="background:#111827;color:#fff;padding:2px 8px;border-radius:4px;font-size:12px">${amankan(method.toUpperCase())}</span> <code>${amankan(path)}</code></h3><p>${amankan(op.summary)}</p>${params ? `<p><strong>Parameter:</strong></p><ul>${params}</ul>` : ""}<p><strong>Response:</strong></p><ul>${statuses}</ul></section>`;
      }),
    )
    .join("");
  return `<!doctype html><html lang="id"><head><meta charset="utf-8" /><title>${amankan(dok.info.title)}</title><style>body{font-family:system-ui,sans-serif;max-width:860px;margin:2rem auto;padding:0 1rem;color:#111827;line-height:1.5}</style></head><body><h1>${amankan(dok.info.title)} <small style="color:#6b7280">v${amankan(dok.info.version)}</small></h1><p>${amankan(dok.info.description)}</p><p><a href="/openapi.json">Lihat kontrak mentah (/openapi.json)</a></p>${daftar}</body></html>`;
};
