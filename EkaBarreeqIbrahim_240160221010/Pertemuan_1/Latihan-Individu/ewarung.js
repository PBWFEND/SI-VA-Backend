/**
 * ============================================================
 * Implementasi Referensi Tugas 1 Individu — API E-Warung Kampus
 * ============================================================
 * Node.js murni (tanpa Express) — port 3003
 * Jalankan:
 *   node ewarung.js
 *
 * Contoh uji (curl):
 *   curl http://localhost:3003/menu
 *   curl http://localhost:3003/menu/99
 *   curl -X POST http://localhost:3003/pesanan \
 *     -H "Content-Type: application/json" \
 *     -d '{"pelangganId":1,"menuId":1,"jumlah":2}'
 */

const http = require("node:http");
const { URL } = require("node:url");

const PORT = 3003;

// ---------- Data sementara di memori ----------
let menu = [
  { id: 1, nama: "Nasi Goreng Kampus", kategori: "makanan", harga: 15000, stok: 20 },
  { id: 2, nama: "Es Teh Manis", kategori: "minuman", harga: 5000, stok: 3 },
];
let pelanggan = [
  { id: 1, nim: "F1D022001", nama: "Budi Santoso", noHp: "081234567890" },
];
let pesanan = [];

let nextMenuId = 3;
let nextPelangganId = 2;
let nextPesananId = 1;

// ---------- Helper ----------
function sendJSON(res, statusCode, payload) {
  res.writeHead(statusCode, { "Content-Type": "application/json" });
  if (statusCode === 204) return res.end();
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

// ---------- Server ----------
const server = http.createServer(async (req, res) => {
  const { method } = req;
  const path = new URL(req.url, `http://localhost:${PORT}`).pathname;
  console.log(`[${new Date().toLocaleTimeString()}] ${method} ${path}`);

  // ===== RESOURCE: /menu =====
  if (path === "/menu" && method === "GET") {
    return sendJSON(res, 200, { success: true, total: menu.length, data: menu });
  }

  if (path === "/menu" && method === "POST") {
    const body = await readBody(req);
    const { nama, kategori, harga, stok } = body || {};
    if (!nama || !kategori || harga === undefined || stok === undefined) {
      return sendJSON(res, 400, {
        success: false,
        message: "Field 'nama', 'kategori', 'harga', dan 'stok' wajib diisi",
      });
    }
    const baru = { id: nextMenuId++, nama, kategori, harga, stok };
    menu.push(baru);
    return sendJSON(res, 201, { success: true, message: "Menu berhasil ditambahkan", data: baru });
  }

  const menuMatch = path.match(/^\/menu\/(\d+)$/);
  if (menuMatch) {
    const id = Number(menuMatch[1]);
    const item = menu.find((m) => m.id === id);
    if (!item) {
      return sendJSON(res, 404, { success: false, message: `Menu dengan id ${id} tidak ditemukan` });
    }
    if (method === "GET") {
      return sendJSON(res, 200, { success: true, data: item });
    }
    if (method === "PUT") {
      const body = await readBody(req);
      const { nama, kategori, harga, stok } = body || {};
      if (!nama || !kategori || harga === undefined || stok === undefined) {
        return sendJSON(res, 400, {
          success: false,
          message: "PUT wajib mengirim semua field: 'nama', 'kategori', 'harga', 'stok'",
        });
      }
      Object.assign(item, { nama, kategori, harga, stok });
      return sendJSON(res, 200, { success: true, data: item });
    }
    if (method === "PATCH") {
      const body = await readBody(req);
      if (body?.stok === undefined) {
        return sendJSON(res, 400, { success: false, message: "Field 'stok' wajib diisi" });
      }
      item.stok = body.stok;
      return sendJSON(res, 200, { success: true, data: item });
    }
    if (method === "DELETE") {
      menu = menu.filter((m) => m.id !== id);
      return sendJSON(res, 204);
    }
  }

  // ===== RESOURCE: /pelanggan =====
  if (path === "/pelanggan" && method === "GET") {
    return sendJSON(res, 200, { success: true, total: pelanggan.length, data: pelanggan });
  }

  if (path === "/pelanggan" && method === "POST") {
    const body = await readBody(req);
    const { nim, nama, noHp } = body || {};
    if (!nim || !nama || !noHp) {
      return sendJSON(res, 400, {
        success: false,
        message: "Field 'nim', 'nama', dan 'noHp' wajib diisi",
      });
    }
    const baru = { id: nextPelangganId++, nim, nama, noHp };
    pelanggan.push(baru);
    return sendJSON(res, 201, { success: true, message: "Pelanggan berhasil didaftarkan", data: baru });
  }

  const pelangganMatch = path.match(/^\/pelanggan\/(\d+)$/);
  if (pelangganMatch && method === "GET") {
    const id = Number(pelangganMatch[1]);
    const item = pelanggan.find((p) => p.id === id);
    if (!item) {
      return sendJSON(res, 404, { success: false, message: `Pelanggan dengan id ${id} tidak ditemukan` });
    }
    return sendJSON(res, 200, { success: true, data: item });
  }

  // ===== RESOURCE: /pesanan =====
  if (path === "/pesanan" && method === "GET") {
    return sendJSON(res, 200, { success: true, total: pesanan.length, data: pesanan });
  }

  if (path === "/pesanan" && method === "POST") {
    const body = await readBody(req);
    const { pelangganId, menuId, jumlah } = body || {};
    if (!pelangganId || !menuId || !jumlah || jumlah <= 0) {
      return sendJSON(res, 400, {
        success: false,
        message: "Field 'pelangganId', 'menuId', dan 'jumlah' (> 0) wajib diisi",
      });
    }
    const plg = pelanggan.find((p) => p.id === Number(pelangganId));
    if (!plg) {
      return sendJSON(res, 404, { success: false, message: `Pelanggan dengan id ${pelangganId} tidak ditemukan` });
    }
    const mn = menu.find((m) => m.id === Number(menuId));
    if (!mn) {
      return sendJSON(res, 404, { success: false, message: `Menu dengan id ${menuId} tidak ditemukan` });
    }
    if (mn.stok < jumlah) {
      return sendJSON(res, 400, {
        success: false,
        message: `Stok menu "${mn.nama}" tidak mencukupi (tersisa: ${mn.stok})`,
      });
    }
    mn.stok -= jumlah;
    const baru = {
      id: nextPesananId++,
      pelangganId: plg.id,
      menuId: mn.id,
      jumlah,
      totalHarga: mn.harga * jumlah,
      status: "diproses",
    };
    pesanan.push(baru);
    return sendJSON(res, 201, { success: true, message: "Pesanan berhasil dibuat", data: baru });
  }

  const pesananMatch = path.match(/^\/pesanan\/(\d+)$/);
  if (pesananMatch && method === "PATCH") {
    const id = Number(pesananMatch[1]);
    const trx = pesanan.find((o) => o.id === id);
    if (!trx) {
      return sendJSON(res, 404, { success: false, message: `Pesanan dengan id ${id} tidak ditemukan` });
    }
    const body = await readBody(req);
    if (!body?.status || !["diproses", "selesai", "dibatalkan"].includes(body.status)) {
      return sendJSON(res, 400, {
        success: false,
        message: "Field 'status' wajib salah satu dari: diproses, selesai, dibatalkan",
      });
    }
    trx.status = body.status;
    return sendJSON(res, 200, { success: true, message: "Status pesanan diperbarui", data: trx });
  }

  return sendJSON(res, 404, { success: false, message: `Endpoint ${method} ${path} tidak ditemukan` });
});

server.listen(PORT, () => {
  console.log(`API E-Warung Kampus berjalan di http://localhost:${PORT}`);
});