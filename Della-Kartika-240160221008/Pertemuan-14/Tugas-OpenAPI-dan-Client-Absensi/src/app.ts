import express, { type Request, type Response, type NextFunction } from "express";
import { env } from "./config/env.ts";
import { errorHandler } from "./middleware/errorHandler.ts";
import { notFoundHandler } from "./middleware/notFoundHandler.ts";
import { requestLogger } from "./middleware/requestLogger.ts";
import absensiRoutes from "./routes/absensiRoutes.ts";
import { docsRoutes } from "./routes/docs.routes.ts";

const app = express();

// Correlation ID, X-Request-Id header, dan pencatatan durasi request
app.use(requestLogger);

// CORS opsional sesuai konfigurasi environment
if (env.CORS_ORIGIN) {
  const allowedOrigins = env.CORS_ORIGIN.split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.use((req: Request, res: Response, next: NextFunction) => {
    const requestOrigin = req.headers.origin;
    if (allowedOrigins.includes("*")) {
      res.setHeader("Access-Control-Allow-Origin", "*");
    } else if (requestOrigin && allowedOrigins.includes(requestOrigin)) {
      res.setHeader("Access-Control-Allow-Origin", requestOrigin);
      res.setHeader("Vary", "Origin");
    }

    res.setHeader(
      "Access-Control-Allow-Methods",
      "GET,POST,PATCH,DELETE,OPTIONS"
    );
    res.setHeader(
      "Access-Control-Allow-Headers",
      "Content-Type,Authorization,X-Request-Id"
    );

    if (req.method === "OPTIONS") {
      res.status(204).send();
      return;
    }

    next();
  });
}

app.use(express.json());

// Operational Health Endpoint
app.get("/health", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "Server beroperasi normal",
    data: {
      status: "ok",
      environment: env.NODE_ENV,
      requestId: req.requestId,
      timestamp: new Date().toISOString(),
    },
  });
});

// Endpoint Dokumentasi OpenAPI JSON & HTML Viewer
app.use(docsRoutes);

// Routes Absensi (mempertahankan path Tugas 5 sekaligus mendukung prefix /api/absensi)
app.use("/absensi", absensiRoutes);
app.use("/api/absensi", absensiRoutes);

// Middleware 404 jika endpoint tidak ditemukan
app.use(notFoundHandler);

// Centralized Error Handler
app.use(errorHandler);

export default app;
