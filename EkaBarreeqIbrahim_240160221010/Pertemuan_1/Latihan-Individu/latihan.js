/**
 * ============================================================
 * Latihan Individu Pertemuan 1 — API Mahasiswa 
 * ============================================================
 * Jalankan:
 *   node latihan.js
 *
 * Uji:
 *   curl http://localhost:3001/about
 *   curl http://localhost:3001/mahasiswa
 *   curl -X POST http://localhost:3001/mahasiswa \
 *     -H "Content-Type: application/json" \
 *     -d '{"nim":"240160221010","nama":"<Eka Barreeq Ibrahim>"}'
 */

const http = require("node:http");

const PORT = 3001;

const mahasiswa = [
  { nim: "240160221010", nama: "Eka Barreeq Ibrahim" },
  { nim: "240160221026", nama: "Muhammad Mulky" },
];

function sendJSON(res, statusCode, payload) {
  res.writeHead(statusCode, { "Content-Type": "application/json" });
  res.end(JSON.stringify(payload, null, 2));
}

function readBody(req) {
  return new Promise((resolve) => {
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        resolve(null);
      }
    });
  });
}

const server = http.createServer(async (req, res) => {
  const { method, url } = req;
  console.log(`${method} ${url}`);

  // GET /about
  if (method === "GET" && url === "/about") {
    return sendJSON(res, 200, {
      success: true,
      message: "API Pertemuan 1",
      author: "<NAMA_ANDA>",
    });
  }

  // POST /mahasiswa
  if (method === "POST" && url === "/mahasiswa") {
    const body = await readBody(req);
    const { nim, nama } = body || {};

    if (!nim || !nama) {
      return sendJSON(res, 400, {
        success: false,
        message: "Field 'nim' dan 'nama' wajib diisi",
      });
    }

    const baru = { nim, nama };
    mahasiswa.push(baru);
    return sendJSON(res, 201, {
      success: true,
      message: "Mahasiswa berhasil ditambahkan",
      data: baru,
    });
  }

  // GET /mahasiswa
  if (method === "GET" && url === "/mahasiswa") {
    return sendJSON(res, 200, {
      success: true,
      total: mahasiswa.length,
      data: mahasiswa,
    });
  }

  // Selain endpoint di atas → 404
  return sendJSON(res, 404, {
    success: false,
    message: `Endpoint ${method} ${url} tidak ditemukan`,
  });
});

server.listen(PORT, () => {
  console.log(`Latihan berjalan di http://localhost:${PORT}`);
});