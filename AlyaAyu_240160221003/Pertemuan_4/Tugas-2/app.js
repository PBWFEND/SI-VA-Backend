import express from "express";

const app = express();
app.disable("x-powered-by");

// Middleware parsing JSON body sebelum route
app.use(express.json());

// Middleware logger request
app.use((req, _res, next) => {
  const waktu = new Date().toISOString();
  console.log(`[${waktu}] ${req.method} ${req.originalUrl}`);
  next();
});

// Data awal resource Buku (sesuai rancangan Tugas 1 — Sistem Informasi Perpustakaan)
const buku = [
  {
    id: 1,
    kode_buku: "BK-001",
    judul: "Atomic Habits",
    kategori: "Pengembangan Diri",
    penerbit: "Gramedia",
    tahun_terbit: 2019,
    jumlah_tersedia: 4,
  },
  {
    id: 2,
    kode_buku: "BK-002",
    judul: "Laskar Pelangi",
    kategori: "Novel",
    penerbit: "Bentang Pustaka",
    tahun_terbit: 2005,
    jumlah_tersedia: 0,
  },
];

let nextId = 3;

const validasiBuku = (body, partial = false) => {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return ["Request body harus berupa objek JSON"];
  }

  const errors = [];
  const required = ["kode_buku", "judul", "kategori", "penerbit", "tahun_terbit", "jumlah_tersedia"];

  if (!partial) {
    for (const field of required) {
      if (body[field] === undefined) {
        errors.push(`Field '${field}' wajib diisi`);
      }
    }
  } else if (Object.keys(body).length === 0) {
    errors.push("Minimal satu field harus dikirim untuk pembaruan");
  }

  for (const field of ["kode_buku", "judul", "kategori", "penerbit"]) {
    if (body[field] !== undefined && (typeof body[field] !== "string" || body[field].trim() === "")) {
      errors.push(`Field '${field}' harus berupa teks tidak kosong`);
    }
  }

  if (
    body.tahun_terbit !== undefined &&
    (!Number.isInteger(body.tahun_terbit) || body.tahun_terbit < 1000 || body.tahun_terbit > 2100)
  ) {
    errors.push("Field 'tahun_terbit' harus bilangan bulat antara 1000–2100");
  }

  if (
    body.jumlah_tersedia !== undefined &&
    (!Number.isInteger(body.jumlah_tersedia) || body.jumlah_tersedia < 0)
  ) {
    errors.push("Field 'jumlah_tersedia' harus bilangan bulat minimal 0");
  }

  return errors;
};

// Endpoint informasi API
app.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "REST API Sistem Informasi Perpustakaan — Tugas 2 (Pertemuan 4)",
    author: "Alya Ayu Meysha (240160221003)",
    endpoints: [
      "GET /health",
      "GET /buku",
      "GET /buku/:id",
      "POST /buku",
      "PUT /buku/:id",
      "DELETE /buku/:id",
    ],
  });
});

// Endpoint pemeriksaan kesehatan server
app.get("/health", (_req, res) => {
  res.status(200).json({ success: true, status: "up" });
});

// GET /buku — daftar buku dengan query filter opsional (?kategori=...&tersedia=true|false)
app.get("/buku", (req, res) => {
  const { kategori, tersedia } = req.query;

  if (tersedia !== undefined && tersedia !== "true" && tersedia !== "false") {
    return res.status(400).json({
      success: false,
      message: "Query 'tersedia' harus bernilai 'true' atau 'false'",
    });
  }

  const hasil = buku.filter((item) => {
    const cocokKategori =
      typeof kategori !== "string" ||
      item.kategori.toLowerCase() === kategori.trim().toLowerCase();
    const cocokTersedia =
      tersedia === undefined ||
      (tersedia === "true" ? item.jumlah_tersedia > 0 : item.jumlah_tersedia === 0);
    return cocokKategori && cocokTersedia;
  });

  return res.status(200).json({
    success: true,
    total: hasil.length,
    data: hasil,
  });
});

// GET /buku/:id — detail buku berdasarkan route parameter :id
app.get("/buku/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({
      success: false,
      message: "Parameter 'id' harus berupa bilangan bulat positif",
    });
  }

  const item = buku.find((b) => b.id === id);
  if (!item) {
    return res.status(404).json({
      success: false,
      message: "Buku tidak ditemukan",
    });
  }

  return res.status(200).json({
    success: true,
    data: item,
  });
});

// POST /buku — menambahkan buku baru
app.post("/buku", (req, res) => {
  const errors = validasiBuku(req.body);
  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: "Data buku tidak valid",
      details: errors,
    });
  }

  const kodeBaru = req.body.kode_buku.trim();
  if (buku.some((b) => b.kode_buku.toLowerCase() === kodeBaru.toLowerCase())) {
    return res.status(400).json({
      success: false,
      message: `Kode buku '${kodeBaru}' sudah terdaftar`,
    });
  }

  const bukuBaru = {
    id: nextId++,
    kode_buku: kodeBaru,
    judul: req.body.judul.trim(),
    kategori: req.body.kategori.trim(),
    penerbit: req.body.penerbit.trim(),
    tahun_terbit: req.body.tahun_terbit,
    jumlah_tersedia: req.body.jumlah_tersedia,
  };

  buku.push(bukuBaru);
  return res.status(201).json({
    success: true,
    message: "Buku berhasil ditambahkan",
    data: bukuBaru,
  });
});

// PUT /buku/:id — memperbarui seluruh data buku
app.put("/buku/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({
      success: false,
      message: "Parameter 'id' harus berupa bilangan bulat positif",
    });
  }

  const index = buku.findIndex((b) => b.id === id);
  if (index === -1) {
    return res.status(404).json({
      success: false,
      message: "Buku tidak ditemukan",
    });
  }

  const errors = validasiBuku(req.body);
  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: "Data buku tidak valid",
      details: errors,
    });
  }

  buku[index] = {
    id,
    kode_buku: req.body.kode_buku.trim(),
    judul: req.body.judul.trim(),
    kategori: req.body.kategori.trim(),
    penerbit: req.body.penerbit.trim(),
    tahun_terbit: req.body.tahun_terbit,
    jumlah_tersedia: req.body.jumlah_tersedia,
  };

  return res.status(200).json({
    success: true,
    message: "Buku berhasil diperbarui",
    data: buku[index],
  });
});

// DELETE /buku/:id — menghapus buku
app.delete("/buku/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({
      success: false,
      message: "Parameter 'id' harus berupa bilangan bulat positif",
    });
  }

  const index = buku.findIndex((b) => b.id === id);
  if (index === -1) {
    return res.status(404).json({
      success: false,
      message: "Buku tidak ditemukan",
    });
  }

  const [dihapus] = buku.splice(index, 1);
  return res.status(200).json({
    success: true,
    message: "Buku berhasil dihapus",
    data: dihapus,
  });
});

// Handler 404 untuk endpoint tidak ditemukan
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan`,
  });
});

// Error middleware (termasuk JSON body syntax error)
app.use((error, _req, res, _next) => {
  if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
    return res.status(400).json({
      success: false,
      message: "Format JSON pada request body tidak valid",
    });
  }

  console.error("Kesalahan server:", error.message);
  return res.status(500).json({
    success: false,
    message: "Terjadi kesalahan pada server",
  });
});

export default app;
