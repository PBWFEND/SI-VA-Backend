import express, {
  type Request,
  type Response,
  type NextFunction
} 
from "express";

import type { RequestHandler } from "express";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";

export { prisma } from "./client.ts";

import { menuRoutes } from "./src/routes/menu.routes.ts";
import { authRoutes } from "./src/routes/auth.routes.ts";
import { protectedRoutes } from "./src/routes/protected.routes.ts";

import { errorHandler } from "./src/errors/error-handler.ts";
import { konfigurasi } from "./src/config/env.ts";
import { logger } from "./src/logger/logger.ts";

const app = express();

const limiter: RequestHandler =
  konfigurasi.nodeEnv === "test"
    ? (_req, _res, next) => next()
    : rateLimit({
        windowMs: 1 * 60 * 1000,
        limit: 5,
        standardHeaders: true,
        legacyHeaders: false,
        message: {
          success: false,
          message: "Terlalu banyak permintaan",
        },
      });


app.disable("x-powered-by");
app.use(helmet());
app.use(limiter);

app.use(cors({
  origin: konfigurasi.corsOrigin,
  credentials: true
}));

app.use(express.json({ limit: "10kb" }));

// Logging setiap permintaan ke server
app.use((request: Request, response: Response, next: NextFunction) => {
  logger.info("Permintaan API diterima", {
    method: request.method,
    url: request.originalUrl
  });

  next();
});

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
    message: "Project Pertemuan 13"
  });
});

app.get("/health", (_request: Request, response: Response) => {
  response.status(200).json({
    success: true,
    message: "API berjalan",
    data: {
      status: "up"
    }
  });
});

app.use("/menu", menuRoutes);
app.use("/auth", authRoutes);
app.use("/protected", protectedRoutes);

// Endpoint tidak ditemukan
app.use((_request: Request, response: Response) => {
  response.status(404).json({
    success: false,
    code: "NOT_FOUND",
    message: "Endpoint tidak ditemukan"
  });
});

// Penanganan error
app.use(errorHandler);

export { app };