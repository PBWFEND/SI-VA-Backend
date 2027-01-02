export function halamanDokumentasi(): string {
  return `
    <!DOCTYPE html>
    <html lang="id">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Dokumentasi API Perpustakaan</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            max-width: 900px;
            margin: 40px auto;
            padding: 0 20px;
            line-height: 1.6;
            color: #222;
          }

          h1, h2 {
            color: #2457a7;
          }

          .endpoint {
            background: #f1f3f5;
            border-left: 4px solid #2457a7;
            padding: 12px;
            margin: 12px 0;
            border-radius: 4px;
          }

          code {
            font-size: 14px;
          }

          a {
            color: #2457a7;
          }
        </style>
      </head>
      <body>
        <h1>Dokumentasi REST API Perpustakaan</h1>

        <p>
          Dokumentasi ini berisi daftar endpoint API,
          parameter, request body, dan response yang tersedia.
        </p>

        <h2>Informasi API</h2>
        <p>Base URL: http://localhost:3014</p>
        <p>Format data: JSON</p>

        <h2>Daftar Endpoint</h2>

        <div class="endpoint">
          <strong>GET /health</strong>
          <p>Memeriksa kondisi server API.</p>
        </div>

        <div class="endpoint">
          <strong>GET /api/buku</strong>
          <p>Menampilkan daftar buku.</p>
          <p>Parameter query: judul, minStok.</p>
        </div>

        <div class="endpoint">
          <strong>GET /api/buku/:id</strong>
          <p>Menampilkan detail buku berdasarkan ID.</p>
          <p>Parameter path: id.</p>
        </div>

        <div class="endpoint">
          <strong>POST /api/buku</strong>
          <p>Menambahkan buku baru.</p>
          <p>Request body: judul, penulis, tahun, stok.</p>
        </div>

        <h2>Dokumen OpenAPI</h2>
        <p>
          <a href="/openapi.json" target="_blank">
            Lihat dokumen OpenAPI dalam format JSON
          </a>
        </p>
      </body>
    </html>
  `;
}
