/**
 * Pertemuan 14 — Generator halaman HTML dokumentasi API (/docs).
 */

export const halamanDokumentasi = (judul: string, urlSpesifikasi = "/openapi.json"): string => `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${judul}</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5/swagger-ui.css" />
  <style>
    body { margin: 0; font-family: system-ui, -apple-system, sans-serif; background: #fafafa; }
    .topbar-custom { background: #1e293b; color: #f8fafc; padding: 12px 24px; display: flex; justify-content: space-between; align-items: center; }
    .topbar-custom a { color: #38bdf8; text-decoration: none; font-size: 14px; }
  </style>
</head>
<body>
  <div class="topbar-custom">
    <strong>${judul}</strong>
    <a href="${urlSpesifikasi}">Unduh Spesifikasi OpenAPI JSON (${urlSpesifikasi})</a>
  </div>
  <div id="swagger-ui"></div>
  <script src="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
  <script>
    if (window.SwaggerUIBundle) {
      window.SwaggerUIBundle({
        url: "${urlSpesifikasi}",
        dom_id: "#swagger-ui",
        deepLinking: true
      });
    }
  </script>
</body>
</html>`;
