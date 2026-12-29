/**
 * RuangLab Kampus — Pemrograman Web Backend (USA-WP2360225)
 * Nama  : Muhamad Khotim Mubarok
 * NIM   : 240160221024
 * Kelas : SI-VA
 */

export const renderHalamanDocs = (judul: string) => `<!doctype html>
<html lang="id">
<head><meta charset="utf-8" /><title>${judul.replaceAll("<", "&lt;")}</title></head>
<body style="font-family: system-ui, sans-serif; max-width: 780px; margin: 2rem auto; padding: 0 1rem;">
  <h1>${judul.replaceAll("<", "&lt;")}</h1>
  <p>Spesifikasi mesin tersedia di <a href="/openapi.json">/openapi.json</a>.</p>
  <pre id="spec">Memuat dokumen OpenAPI...</pre>
  <script>
    fetch('/openapi.json').then(r => r.json()).then(d => {
      document.getElementById('spec').textContent = JSON.stringify(d, null, 2);
    });
  </script>
</body>
</html>`;
