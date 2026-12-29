import express, { type Request, type Response, type NextFunction } from "express";
import helmet from "helmet";
import { ambilKonfigurasi } from "./config/env.ts";
import { errorHandler } from "./middleware/errorHandler.ts";
import { notFoundHandler } from "./middleware/notFoundHandler.ts";
import { requestLogger } from "./middleware/requestLogger.ts";
import absensiRoutes from "./routes/absensiRoutes.ts";
import { authRoutes } from "./routes/auth.routes.ts";
import { docsRoutes } from "./routes/docs.routes.ts";
import { healthRoutes } from "./routes/health.routes.ts";

const app = express();
app.disable("x-powered-by");

// Security headers (Helmet) — tetap mengizinkan inline style sederhana untuk halaman /docs
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", "data:"],
        objectSrc: ["'none'"],
        frameSrc: ["'none'"],
      },
    },
    crossOriginEmbedderPolicy: false,
  })
);

// Correlation ID (UUID v4 server-side), X-Request-Id header, dan durasi request
app.use(requestLogger);

// CORS dinamis sesuai konfigurasi environment tervalidasi
app.use((req: Request, res: Response, next: NextFunction) => {
  const { CORS_ORIGIN } = ambilKonfigurasi();
  if (!CORS_ORIGIN) {
    next();
    return;
  }

  const allowedOrigins = CORS_ORIGIN.split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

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

app.use(express.json({ limit: "100kb" }));

// Endpoint Liveness (/health) & Readiness (/ready) — publik
app.use(healthRoutes);

// Endpoint Dokumentasi OpenAPI JSON & HTML Viewer — publik
app.use(docsRoutes);

// Endpoint Autentikasi (register, login, me)
app.use("/api/auth", authRoutes);

// Routes Absensi — terproteksi JWT & RBAC
app.use("/absensi", absensiRoutes);
app.use("/api/absensi", absensiRoutes);

// Middleware 404 & Centralized Error Handler
app.use(notFoundHandler);
app.use(errorHandler);

export { app };
export default app;
