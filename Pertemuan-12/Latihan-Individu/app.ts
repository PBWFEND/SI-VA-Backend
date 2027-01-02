import express from "express";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";

import {
  autentikasiWajib,
  periksaRole,
  type RequestDenganPengguna,
} from "./src/middleware/auth.middleware.ts";

import authRoutes from "./src/routes/auth.routes.ts";
import bukuRoutes from "./src/routes/buku.routes.ts";

import {
  beriRequestId,
  catatAkses,
} from "./src/middleware/request-context.middleware.ts";

import {
  corsTerbatas,
  securityHeaders,
} from "./src/middleware/security.middleware.ts";

import { tanganiTidakDitemukan } from "./src/middleware/not-found.middleware.ts";
import { errorHandler } from "./src/errors/error-handler.ts";

const app = express();

app.disable("x-powered-by");

// Request ID dan pencatatan aktivitas
app.use(beriRequestId);
app.use(catatAkses);

// Security
app.use(securityHeaders);
app.use(corsTerbatas);

// Membatasi ukuran JSON maksimal 100 KB
app.use(express.json({ limit: "100kb" }));

// Rate limit umum
const generalLimiter = rateLimit({
  windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  limit: Number(process.env.RATE_LIMIT_MAX) || 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    code: "RATE_LIMIT_EXCEEDED",
    message: "Terlalu banyak permintaan. Silakan coba lagi nanti.",
  },
});

app.use(generalLimiter);

// Rate limit khusus autentikasi
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    code: "RATE_LIMIT_EXCEEDED",
    message: "Terlalu banyak percobaan login atau register. Coba lagi nanti.",
  },
});

// Halaman utama
app.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "API Perpustakaan berhasil dijalankan",
  });
});

// Health check
app.get("/health", (_req, res) => {
  res.status(200).json({
    success: true,
    status: "OK",
  });
});

// Routes autentikasi P11
app.use("/auth", authLimiter, authRoutes);

// Profil pengguna yang sudah login
app.get(
  "/profil",
  autentikasiWajib,
  (req: RequestDenganPengguna, res) => {
    res.status(200).json({
      success: true,
      message: "Berhasil mengakses profil",
      pengguna: req.pengguna,
    });
  }
);

// Endpoint khusus admin
app.get(
  "/admin",
  autentikasiWajib,
  periksaRole("admin"),
  (_req, res) => {
    res.status(200).json({
      success: true,
      message: "Selamat datang di halaman admin",
    });
  }
);

// Routes buku P12
app.use("/api/buku", bukuRoutes);

// Menangani endpoint yang tidak ditemukan
app.use(tanganiTidakDitemukan);

// Menangani seluruh error
app.use(errorHandler);

export { app };
