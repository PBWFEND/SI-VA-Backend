import { Router } from "express";
import { dokumenOpenAPI } from "./openapi.js";

const docsRoutes = Router();

const escapeHtml = (teks: string): string =>
  teks
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

docsRoutes.get("/openapi.json", (_req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.status(200).json(dokumenOpenAPI);
});

docsRoutes.get("/docs", (_req, res) => {
  const baris: string[] = [];
  for (const [path, methods] of Object.entries(dokumenOpenAPI.paths)) {
    for (const [method, op] of Object.entries(methods)) {
      if (!op) continue;
      const auth = op.security && op.security.length > 0 ? "Bearer JWT" : "Publik";
      baris.push(
        `<tr><td><strong>${escapeHtml(method.toUpperCase())}</strong></td><td><code>${escapeHtml(path)}</code></td><td>${escapeHtml(op.summary)}</td><td>${escapeHtml(auth)}</td></tr>`,
      );
    }
  }

  const html = `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(dokumenOpenAPI.info.title)}</title>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 900px; margin: 2rem auto; padding: 0 1rem; color: #1e293b; }
    table { width: 100%; border-collapse: collapse; margin-top: 1rem; }
    th, td { border: 1px solid #cbd5e1; padding: 0.6rem 0.75rem; text-align: left; }
    th { background: #f1f5f9; }
    code { background: #f1f5f9; padding: 0.1rem 0.3rem; border-radius: 4px; }
  </style>
</head>
<body>
  <h1>${escapeHtml(dokumenOpenAPI.info.title)} (v${escapeHtml(dokumenOpenAPI.info.version)})</h1>
  <p>${escapeHtml(dokumenOpenAPI.info.description)}</p>
  <p>Spesifikasi JSON: <a href="/openapi.json"><code>/openapi.json</code></a></p>
  <table>
    <thead><tr><th>Method</th><th>Path</th><th>Ringkasan</th><th>Akses</th></tr></thead>
    <tbody>${baris.join("")}</tbody>
  </table>
</body>
</html>`;

  res.status(200).type("text/html; charset=utf-8").send(html);
});

export default docsRoutes;
