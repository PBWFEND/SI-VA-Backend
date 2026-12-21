
/**
 * Pertemuan 11 - Latihan Individu
 * Project: Baloh Kopi Adhikari
 * Materi: Keamanan API
 */

import express, {
  type Request,
  type Response,
  type NextFunction,
} from "express";

import { rateLimit } from "express-rate-limit";
import cors from "cors";
import { prisma } from "../tugas/client.ts";

const app = express();
const port = 3011;

app.disable("x-powered-by");

// Membatasi ukuran request
app.use(express.json({ limit: "10kb" }));

// Konfigurasi CORS
const allowedOrigins = ["http://localhost:3008"];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(null, false);
      }
    },
  })
);

// Halaman utama
app.get("/", (_request: Request, response: Response) => {
  return response.status(200).json({
    success: true,
    message: "API Latihan Baloh Kopi Adhikari",
  });
});

// Validasi minimal nama menu
function validasiNamaMenu(
  request: Request,
  response: Response,
  next: NextFunction
) {
  const { nama } = request.body;

  if (typeof nama !== "string" || nama.trim().length < 3) {
    return response.status(400).json({
      success: false,
      message: "Nama menu minimal harus 3 karakter",
    });
  }

  next();
}

// Rate limiting khusus POST /menu
const menuLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 3,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Terlalu banyak request. Silakan coba lagi nanti.",
  },
});

// Endpoint POST /menu
app.post(
  "/menu",
  validasiNamaMenu,
  menuLimiter,
  async (request: Request, response: Response) => {
    try {
      const { nama, kategori, harga, stok, tersedia } = request.body;

      if (
        typeof kategori !== "string" ||
        kategori.trim().length === 0 ||
        !Number.isInteger(harga) ||
        harga <= 0 ||
        !Number.isInteger(stok) ||
        stok < 0 ||
        (tersedia !== undefined && typeof tersedia !== "boolean")
      ) {
        return response.status(400).json({
          success: false,
          message: "Data menu tidak valid",
        });
      }

      const menu = await prisma.menu.create({
        data: {
          nama: nama.trim(),
          kategori: kategori.trim(),
          harga,
          stok,
          tersedia: tersedia ?? true,
        },
      });

      return response.status(201).json({
        success: true,
        message: "Menu berhasil ditambahkan",
        data: menu,
      });
    } catch (error) {
      console.error("Kesalahan:", error);

      return response.status(500).json({
        success: false,
        message: "Terjadi kesalahan pada server",
      });
    }
  }
);

// Menangani ukuran request terlalu besar
app.use(
  (
    error: any,
    _request: Request,
    response: Response,
    _next: NextFunction
  ) => {
    if (error.status === 413) {
      return response.status(413).json({
        success: false,
        message: "Ukuran request body terlalu besar",
      });
    }

    return response.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada server",
    });
  }
);

// Menjalankan server
app.listen(port, () => {
  console.log(`API Latihan berjalan di http://localhost:${port}`);
});
