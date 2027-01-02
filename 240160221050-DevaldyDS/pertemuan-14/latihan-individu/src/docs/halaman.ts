import type { DokumenOpenAPI } from "./skema.js";

const esc = (s: string): string =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

export const halamanDokumentasi = (doc: DokumenOpenAPI): string => {
  const rows = Object.entries(doc.paths)
    .flatMap(([path, ops]) =>
      Object.entries(ops).map(
        ([method, op]) =>
          `<tr><td><strong>${esc(method.toUpperCase())}</strong></td><td><code>${esc(path)}</code></td><td>${esc(op.summary)}</td><td><code>${esc(op.operationId)}</code></td></tr>`,
      ),
    )
    .join("\n");

  return `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <title>${esc(doc.info.title)}</title>
  <style>body{font-family:system-ui,sans-serif;max-width:860px;margin:32px auto;padding:0 16px}table{width:100%;border-collapse:collapse}th,td{border:1px solid #ddd;padding:8px;text-align:left}</style>
</head>
<body>
  <h1>${esc(doc.info.title)}</h1>
  <p>${esc(doc.info.description)} (OpenAPI ${esc(doc.openapi)})</p>
  <p><a href="/openapi.json">Lihat /openapi.json</a></p>
  <table>
    <thead><tr><th>Method</th><th>Path</th><th>Ringkasan</th><th>operationId</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>
</body>
</html>`;
};
