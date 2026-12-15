import type { DokumenOpenAPI } from "./openapi.ts";

function amankan(teks: string): string {
  return teks
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function halamanDokumentasi(dokumen: DokumenOpenAPI): string {
  const items: string[] = [];
  for (const [pathStr, metodeMap] of Object.entries(dokumen.paths)) {
    for (const [method, op] of Object.entries(metodeMap)) {
      const codes = Object.keys(op.responses)
        .map((c) => `<code>${amankan(c)}</code>`)
        .join(" ");
      items.push(
        `<li><strong>${amankan(method.toUpperCase())}</strong> <code>${amankan(pathStr)}</code> — ${amankan(op.summary)} (Status: ${codes})</li>`
      );
    }
  }
  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <title>${amankan(dokumen.info.title)}</title>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 960px; margin: 2rem auto; padding: 0 1rem; line-height: 1.6; }
    code { background: #f4f4f5; padding: 2px 6px; border-radius: 4px; }
    li { margin-bottom: 0.5rem; }
  </style>
</head>
<body>
  <h1>${amankan(dokumen.info.title)} (v${amankan(dokumen.info.version)})</h1>
  <p>${amankan(dokumen.info.description)}</p>
  <p>Dokumen OpenAPI JSON: <a href="/openapi.json">/openapi.json</a></p>
  <h2>Endpoint Tersedia</h2>
  <ul>${items.join("\n")}</ul>
</body>
</html>`;
}
