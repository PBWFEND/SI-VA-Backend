import type { DokumenOpenAPI } from "./openapi.ts";

/**
 * Menyandikan karakter khusus HTML agar nilai dokumen tidak dieksekusi sebagai markup.
 */
export const amankanHtml = (teks: string): string =>
  teks
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

export const halamanDokumentasi = (dokumen: DokumenOpenAPI): string => {
  const operasiHtml = Object.entries(dokumen.paths)
    .map(([pathUrl, methods]) =>
      Object.entries(methods)
        .map(([method, op]) => {
          const paramsHtml = (op.parameters ?? [])
            .map(
              (p) =>
                `<li><code>${amankanHtml(p.name)}</code> (${amankanHtml(p.in)}, ${
                  p.required ? "wajib" : "opsional"
                }): ${amankanHtml(p.description)}</li>`
            )
            .join("");

          const statusHtml = Object.keys(op.responses)
            .map((code) => `<code>${amankanHtml(code)}</code>`)
            .join(", ");

          const bodyContoh = op.requestBody?.content["application/json"].example;
          const bodyHtml =
            bodyContoh !== undefined
              ? `<pre>${amankanHtml(JSON.stringify(bodyContoh, null, 2))}</pre>`
              : "";

          return `<section class="card">
            <h3><span class="method">${amankanHtml(method.toUpperCase())}</span> <code>${amankanHtml(pathUrl)}</code></h3>
            <p><strong>Tag:</strong> ${amankanHtml(op.tags.join(", "))} | <strong>Ringkasan:</strong> ${amankanHtml(op.summary)}</p>
            <p><strong>Status Response:</strong> ${statusHtml}</p>
            ${paramsHtml ? `<ul>${paramsHtml}</ul>` : ""}
            ${bodyHtml}
          </section>`;
        })
        .join("\n")
    )
    .join("\n");

  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <title>${amankanHtml(dokumen.info.title)}</title>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 960px; margin: 2rem auto; padding: 0 1rem; color: #1f2937; }
    .card { border: 1px solid #e5e7eb; border-radius: 8px; padding: 1rem; margin-bottom: 1rem; }
    .method { background: #1d4ed8; color: #fff; padding: 0.15rem 0.5rem; border-radius: 4px; font-size: 0.85rem; }
    pre { background: #f3f4f6; padding: 0.75rem; border-radius: 6px; overflow-x: auto; }
  </style>
</head>
<body>
  <h1>${amankanHtml(dokumen.info.title)} (v${amankanHtml(dokumen.info.version)})</h1>
  <p>${amankanHtml(dokumen.info.description)}</p>
  <p>Spesifikasi JSON mentah tersedia di <a href="/openapi.json"><code>/openapi.json</code></a>.</p>
  ${operasiHtml}
</body>
</html>`;
};
