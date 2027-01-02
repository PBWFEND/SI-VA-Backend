import {
  autentikasiWajib,
  periksaRole,
  type RequestDenganPengguna,
} from "./src/middleware/auth.middleware.ts";
import authRoutes from "./src/routes/auth.routes.ts";
import bukuRoutes from "./src/routes/buku.routes.ts";

import express from "express";
import helmet from "helmet";
import cors from "cors";
import { rateLimit } from "express-rate-limit";
import { randomUUID } from "node:crypto";

const app = express();

// Membuat ID unik untuk setiap request
app.use((req, res, next) => {
  const requestId = randomUUID();

  res.setHeader("X-Request-Id", requestId);
  next();
});

// Mencatat aktivitas request
app.use((req, res, next) => {
  console.log(
    `${new Date().toISOString()} ${req.method} ${req.url}`
  );
  next();
});

// Security headers
app.use(helmet());

// Pengaturan CORS berdasarkan daftar origin yang diizinkan
const allowedOrigins = (process.env.CORS_ORIGIN || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Request tanpa Origin, seperti Postman, tetap diizinkan
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(null, false);
      }
    },
  })
);

// Membatasi ukuran JSON maksimal 100 KB
app.use(express.json({ limit: "100kb" }));

// Rate limit umum untuk API
const generalLimiter = rateLimit({
  windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  limit: Number(process.env.RATE_LIMIT_MAX) || 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    pesan: "Terlalu banyak permintaan. Silakan coba lagi nanti.",
  },
});

app.use(generalLimiter);

// Rate limit khusus login dan register
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    pesan: "Terlalu banyak percobaan login atau register. Coba lagi nanti.",
  },
});

 // Rate limit khusus menambahkan buku
const bukuLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    pesan: "Terlalu banyak percobaan menambahkan buku. Coba lagi nanti.",
  },
});

// Halaman utama
app.get("/", (req, res) => {
  res.status(200).json({
    pesan: "API Perpustakaan berhasil dijalankan",
  });
});

// Endpoint untuk mengecek server
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "OK",
  });
});

// Routes autentikasi
app.use("/auth", authLimiter, authRoutes);

// Endpoint yang hanya bisa diakses setelah login
app.get(
  "/profil",
  autentikasiWajib,
  (req: RequestDenganPengguna, res) => {
    res.status(200).json({
      pesan: "Berhasil mengakses profil",
      pengguna: req.pengguna,
    });
  }
);

// Endpoint khusus admin
app.get(
  "/admin",
  autentikasiWajib,
  periksaRole("admin"),
  (req, res) => {
    res.status(200).json({
      pesan: "Selamat datang di halaman admin",
    });
  }
);

// Menggunakan routes buku
app.use("/buku", (req, res, next) => {
  if (req.method === "POST") {
    return bukuLimiter(req, res, next);
  }

  next();
}, bukuRoutes);

// Jika alamat tidak ditemukan
app.use((req, res) => {
  res.status(404).json({
    pesan: "Endpoint tidak ditemukan",
  });
});

// Error handler
app.use(
  (
    err: any,
    req: express.Request,
    res: express.Response,
    next: express.NextFunction
  ) => {
    console.error("Terjadi kesalahan:", err.message);

    if (err.type === "entity.too.large") {
      return res.status(413).json({
        pesan: "Ukuran request terlalu besar. Maksimal 100 KB.",
      });
    }

    if (err.type === "entity.parse.failed") {
      return res.status(400).json({
        pesan: "Format JSON tidak valid.",
      });
    }

    return res.status(500).json({
      pesan: "Terjadi kesalahan pada server.",
    });
  }
);

export default app;
