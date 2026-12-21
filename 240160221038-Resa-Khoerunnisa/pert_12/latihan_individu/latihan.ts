
/**
 * Pertemuan 12 - Latihan Individu
 * Project: Baloh Kopi Adhikari
 * Materi: Ketahanan Operasional API
 */

import express, {
  type Request,
  type Response,
  type NextFunction,
} from "express";
import cors from "cors";
import { randomUUID } from "node:crypto";
import { rateLimit } from "express-rate-limit";
import { prisma } from "../tugas/client.ts";

// =====================================================
// 1. VALIDASI ENVIRONMENT
// =====================================================

type TingkatLog = "debug" | "info" | "warn" | "error";

function bacaEnv(
  nama: string,
  nilaiDefault?: string
): string {
  const nilai = process.env[nama] ?? nilaiDefault;

  if (!nilai || nilai.trim() === "") {
    throw new Error(
      `Konfigurasi environment ${nama} wajib diisi`
    );
  }

  return nilai;
}

function bacaPort(): number {
  const port = Number(process.env.PORT ?? 3012);

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(
      "Konfigurasi PORT tidak valid. Gunakan angka 1 sampai 65535."
    );
  }

  return port;
}

function bacaLogLevel(): TingkatLog {
  const level = process.env.LOG_LEVEL ?? "info";
  const pilihan: TingkatLog[] = [
    "debug",
    "info",
    "warn",
    "error",
  ];

  if (!pilihan.includes(level as TingkatLog)) {
    throw new Error(
      `LOG_LEVEL tidak valid: ${level}. Pilihan: debug, info, warn, error`
    );
  }

  return level as TingkatLog;
}

const konfigurasi = {
  port: bacaPort(),
  nodeEnv: bacaEnv("NODE_ENV", "development"),
  databaseUrl: bacaEnv("DATABASE_URL"),
  logLevel: bacaLogLevel(),
  corsOrigin: bacaEnv(
    "CORS_ORIGIN",
    "http://localhost:3008"
  ),
};

// =====================================================
// 2. STRUCTURED LOGGER DAN REDACTION
// =====================================================

const bobotLog: Record<TingkatLog, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

const kunciRahasia = [
  "password",
  "katasandi",
  "token",
  "authorization",
  "secret",
  "cookie",
];

function sensorData(data: any): any {
  if (Array.isArray(data)) {
    return data.map(sensorData);
  }

  if (data !== null && typeof data === "object") {
    const hasil: Record<string, any> = {};

    for (const [kunci, nilai] of Object.entries(data)) {
      if (
        kunciRahasia.some((rahasia) =>
          kunci.toLowerCase().includes(rahasia)
        )
      ) {
        hasil[kunci] = "[REDACTED]";
      } else {
        hasil[kunci] = sensorData(nilai);
      }
    }

    return hasil;
  }

  return data;
}

function tulisLog(
  tingkat: TingkatLog,
  pesan: string,
  konteks: Record<string, any> = {}
) {
  if (bobotLog[tingkat] < bobotLog[konfigurasi.logLevel]) {
    return;
  }

  const dataLog = {
    waktu: new Date().toISOString(),
    tingkat,
    pesan,
    ...sensorData(konteks),
  };

  const hasil = JSON.stringify(dataLog);

  if (tingkat === "warn" || tingkat === "error") {
    console.error(hasil);
  } else {
    console.log(hasil);
  }
}

const logger = {
  debug: (pesan: string, konteks = {}) =>
    tulisLog("debug", pesan, konteks),

  info: (pesan: string, konteks = {}) =>
    tulisLog("info", pesan, konteks),

  warn: (pesan: string, konteks = {}) =>
    tulisLog("warn", pesan, konteks),

  error: (pesan: string, konteks = {}) =>
    tulisLog("error", pesan, konteks),
};

// =====================================================
// 3. APP ERROR
// =====================================================

type KodeError =
  | "VALIDATION_ERROR"
  | "NOT_FOUND"
  | "CONFLICT"
  | "FORBIDDEN"
  | "INTERNAL";

class AppError extends Error {
  readonly statusCode: number;
  readonly code: KodeError;
  readonly details?: unknown;
  readonly isOperational: boolean;

  constructor(
    pesan: string,
    statusCode: number,
    code: KodeError,
    details?: unknown,
    isOperational = true
  ) {
    super(pesan);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.isOperational = isOperational;
  }
}

const validationError = (
  details: unknown,
  pesan = "Data tidak valid"
) => new AppError(pesan, 400, "VALIDATION_ERROR", details);

const notFoundError = (
  pesan = "Data tidak ditemukan"
) => new AppError(pesan, 404, "NOT_FOUND");

const conflictError = (
  pesan = "Data sudah ada"
) => new AppError(pesan, 409, "CONFLICT");

const forbiddenError = (
  pesan = "Anda tidak memiliki izin untuk mengakses data ini"
) => new AppError(pesan, 403, "FORBIDDEN");

// =====================================================
// 4. APLIKASI EXPRESS
// =====================================================

const app = express();

app.disable("x-powered-by");

app.use(express.json({ limit: "10kb" }));

app.use(
  cors({
    origin: (origin, callback) => {
      const allowedOrigins = konfigurasi.corsOrigin
        .split(",")
        .map((item) => item.trim());

      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(null, false);
      }
    },
  })
);

// =====================================================
// 5. REQUEST ID DAN DURASI REQUEST
// =====================================================

app.use((request: Request, response: Response, next: NextFunction) => {
  const requestId = request.headers["x-request-id"];

  const id =
    typeof requestId === "string" && requestId.trim()
      ? requestId
      : randomUUID();

  const waktuMulai = Date.now();

  response.setHeader("X-Request-Id", id);

  logger.info("Request diterima", {
    requestId: id,
    method: request.method,
    path: request.path,
  });

  response.on("finish", () => {
    logger.info("Request selesai", {
      requestId: id,
      method: request.method,
      path: request.path,
      statusCode: response.statusCode,
      durasiMs: Date.now() - waktuMulai,
    });
  });

  next();
});

// =====================================================
// 6. RATE LIMITING
// =====================================================

const menuLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 3,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    code: "TOO_MANY_REQUESTS",
    message: "Terlalu banyak request. Silakan coba lagi nanti.",
  },
});

// =====================================================
// 7. HALAMAN UTAMA
// =====================================================

app.get("/", (_request: Request, response: Response) => {
  logger.debug("Halaman utama diakses");

  return response.status(200).json({
    success: true,
    message: "API Latihan Baloh Kopi Adhikari P12",
  });
});

// =====================================================
// 8. ENDPOINT GET BUKU / MENU BERDASARKAN ID
// =====================================================

// Menggunakan data menu Baloh Kopi Adhikari sebagai data latihan.
// Endpoint /api/buku/:id mengikuti instruksi latihan.
// Endpoint /api/menu/:id disediakan sebagai alias sesuai domain proyek.

async function cariMenu(
  request: Request,
  response: Response,
  next: NextFunction
) {
  try {
    const id = Number(request.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      throw validationError(
        { id: request.params.id },
        "ID harus berupa angka positif"
      );
    }

    const menu = await prisma.menu.findUnique({
      where: { id },
    });

    if (!menu) {
      throw notFoundError("Data buku/menu tidak ditemukan");
    }

    return response.status(200).json({
      success: true,
      message: "Data berhasil ditemukan",
      data: menu,
    });
  } catch (error) {
    next(error);
  }
}

app.get("/api/buku/:id", cariMenu);
app.get("/api/menu/:id", cariMenu);

// =====================================================
// 9. CONTOH ERROR FORBIDDEN
// =====================================================

app.get("/api/terlarang", (_request, _response, next) => {
  next(forbiddenError());
});

// =====================================================
// 10. CONTOH LOG DENGAN DATA PASSWORD
// =====================================================

app.post("/api/uji-log", (request, response) => {
  logger.info("Pengujian redaction password", {
    username: request.body.username,
    password: request.body.password,
  });

  return response.status(200).json({
    success: true,
    message: "Log berhasil dibuat. Password disamarkan.",
  });
});

// =====================================================
// 11. CONTOH VALIDASI DATA MENU
// =====================================================

app.post(
  "/menu",
  menuLimiter,
  async (request: Request, response: Response, next: NextFunction) => {
    try {
      const { nama, kategori, harga, stok, tersedia } = request.body;

      if (
        typeof nama !== "string" ||
        nama.trim().length < 3 ||
        typeof kategori !== "string" ||
        kategori.trim().length === 0 ||
        !Number.isInteger(harga) ||
        harga <= 0 ||
        !Number.isInteger(stok) ||
        stok < 0 ||
        (tersedia !== undefined && typeof tersedia !== "boolean")
      ) {
        throw validationError(
          request.body,
          "Data menu tidak valid"
        );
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

      logger.info("Menu berhasil ditambahkan", {
        menuId: menu.id,
      });

      return response.status(201).json({
        success: true,
        message: "Menu berhasil ditambahkan",
        data: menu,
      });
    } catch (error: any) {
      if (error?.code === "P2002") {
        next(conflictError("Data menu sudah ada"));
        return;
      }

      next(error);
    }
  }
);

// =====================================================
// 12. PENANGANAN ROUTE TIDAK DITEMUKAN
// =====================================================

app.use((request: Request, _response: Response, next: NextFunction) => {
  next(
    notFoundError(
      `Endpoint ${request.method} ${request.originalUrl} tidak ditemukan`
    )
  );
});

// =====================================================
// 13. CENTRALIZED ERROR HANDLER
// =====================================================

app.use(
  (
    error: any,
    request: Request,
    response: Response,
    _next: NextFunction
  ) => {
    let appError: AppError;

    if (error instanceof AppError) {
      appError = error;
    } else if (error?.type === "entity.too.large") {
      appError = new AppError(
        "Ukuran request body terlalu besar",
        413,
        "VALIDATION_ERROR"
      );
    } else if (error?.code === "P2002") {
      appError = conflictError("Data sudah ada");
    } else if (error?.code === "P2025") {
      appError = notFoundError("Data tidak ditemukan");
    } else {
      appError = new AppError(
        "Terjadi kesalahan pada server",
        500,
        "INTERNAL",
        undefined,
        false
      );
    }

    logger.error("Terjadi kesalahan pada request", {
      requestId: response.getHeader("X-Request-Id"),
      method: request.method,
      path: request.path,
      statusCode: appError.statusCode,
      errorCode: appError.code,
      message: appError.message,
    });

    return response.status(appError.statusCode).json({
      success: false,
      code: appError.code,
      message: appError.message,
      ...(appError.details !== undefined
        ? { details: appError.details }
        : {}),
      requestId: response.getHeader("X-Request-Id"),
    });
  }
);

// =====================================================
// 14. GRACEFUL SHUTDOWN
// =====================================================

let server: ReturnType<typeof app.listen>;

function gracefulShutdown(signal: string) {
  logger.warn("Server sedang melakukan graceful shutdown", {
    signal,
  });

  server.close(async () => {
    try {
      await prisma.$disconnect();

      logger.info("Koneksi database berhasil ditutup");
      process.exit(0);
    } catch (error) {
      logger.error("Gagal menutup koneksi database", {
        error: String(error),
      });

      process.exit(1);
    }
  });
}

process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
process.on("SIGINT", () => gracefulShutdown("SIGINT"));

// =====================================================
// 15. PENANGANAN ERROR PROSES
// =====================================================

process.on("uncaughtException", (error) => {
  logger.error("Uncaught Exception", {
    message: error.message,
    stack: error.stack,
  });

  // Proses dihentikan karena kondisi aplikasi tidak lagi aman.
  process.exit(1);
});

process.on("unhandledRejection", (reason) => {
  logger.error("Unhandled Rejection", {
    reason: String(reason),
  });

  // Dicatat untuk evaluasi. Tidak semua rejection
  // berarti proses harus langsung dihentikan.
});

// =====================================================
// 16. MENJALANKAN SERVER
// =====================================================

server = app.listen(konfigurasi.port, () => {
  logger.info("Server berhasil dijalankan", {
    port: konfigurasi.port,
    lingkungan: konfigurasi.nodeEnv,
    logLevel: konfigurasi.logLevel,
  });
});

export { app, AppError, logger };
