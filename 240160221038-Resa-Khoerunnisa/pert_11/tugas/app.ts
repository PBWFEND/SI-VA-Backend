
import express, {
  type Request,
  type Response,
  type NextFunction
} from "express";

import cors from "cors";
import helmet from "helmet";

export { prisma } from "./client.ts";

import { menuRoutes } from "./src/routes/menu.routes.ts";
import { authRoutes } from "./src/routes/auth.routes.ts";
import { protectedRoutes } from "./src/routes/protected.routes.ts";

import { rateLimit } from "express-rate-limit";

const app = express();

// Membatasi jumlah request ke API
const limiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Terlalu banyak request. Silakan coba lagi nanti."
  }
});

// Menghilangkan informasi Express dari response
app.disable("x-powered-by");

// Mengaktifkan keamanan HTTP headers
app.use(helmet());

// Mengaktifkan Rate Limiting
app.use(limiter);

// Konfigurasi CORS
const allowedOrigins = [
  "http://localhost:3008"
];

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(null, false);
    }
  }
}));

// Membatasi ukuran JSON request maksimal 10 KB
app.use(express.json({ limit: "10kb" }));

// Mencatat setiap permintaan ke server
app.use((request: Request, _response: Response, next: NextFunction) => {
  console.log(
    `[${new Date().toISOString()}] ${request.method} ${request.originalUrl}`
  );
  next();
});

// Halaman utama API
app.get("/", (_request: Request, response: Response) => {
  response.status(200).json({
    success: true,
    project: "Sistem Informasi Manajemen Baloh Kopi Adhikari",
    business: "Baloh Kopi Adhikari",
    creator: {
      nama: "Resa Khoerunnisa",
      nim: "240160221038",
      prodi: "Sistem Informasi"
    },
    message: "Project Pertemuan 11"
  });
});

// Pemeriksaan kondisi API
app.get("/health", (_request: Request, response: Response) => {
  response.status(200).json({
    success: true,
    message: "API berjalan",
    data: { status: "up" }
  });
});

// Route menu
app.use("/menu", menuRoutes);

// Route authentication
app.use("/auth", authRoutes);

// Route endpoint terlindungi
app.use("/protected", protectedRoutes);

// Penanganan endpoint yang tidak ditemukan
app.use((_request: Request, response: Response) => {
  response.status(404).json({
    success: false,
    message: "Endpoint tidak ditemukan"
  });
});

// Penanganan error

app.use((
  error: Error & { status?: number; statusCode?: number },
  _request: Request,
  response: Response,
  _next: NextFunction
) => {
  const statusCode = error.status || error.statusCode || 500;

  console.error("Error:", error);

  response.status(statusCode).json({
    success: false,
    message: statusCode === 413
      ? "Ukuran request body terlalu besar"
      : "Terjadi kesalahan pada server"
  });
});

export { app };

