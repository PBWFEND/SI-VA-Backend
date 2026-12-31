import cors from "cors";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import { ambilKonfigurasi } from "../config/env.ts";
import type { RequestBerId } from "./request-context.middleware.ts";

export const securityHeaders = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'none'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:"],
      objectSrc: ["'none'"],
      frameAncestors: ["'none'"],
      baseUri: ["'none'"],
    },
  },
  crossOriginEmbedderPolicy: false,
  frameguard: { action: "deny" },
  referrerPolicy: { policy: "no-referrer" },
});

export const permissionsPolicy = (
  _req: unknown,
  res: { setHeader: (k: string, v: string) => void },
  next: () => void,
): void => {
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  next();
};

export const corsTerbatas = () =>
  cors({
    origin: (origin, callback) => {
      const { corsOrigins } = ambilKonfigurasi();
      // Request tanpa Origin (curl, Postman, server-to-server) diizinkan lewat tanpa header CORS.
      if (!origin) {
        callback(null, true);
        return;
      }
      callback(null, corsOrigins.includes(origin));
    },
    methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    exposedHeaders: ["X-Request-Id"],
    credentials: false,
    maxAge: 600,
  });

export const buatPembatasiGlobal = () => {
  const { rateLimitWindowMs, rateLimitMax } = ambilKonfigurasi();
  return rateLimit({
    windowMs: rateLimitWindowMs,
    limit: rateLimitMax,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    handler: (request, response) => {
      response.status(429).json({
        success: false,
        code: "TOO_MANY_REQUESTS",
        message: "Terlalu banyak permintaan, coba lagi nanti",
        requestId: (request as RequestBerId).requestId ?? "-",
      });
    },
  });
};

export const buatPembatasiAuth = () => {
  const { authRateLimitWindowMs, authRateLimitMax } = ambilKonfigurasi();
  return rateLimit({
    windowMs: authRateLimitWindowMs,
    limit: authRateLimitMax,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    handler: (request, response) => {
      response.status(429).json({
        success: false,
        code: "TOO_MANY_REQUESTS",
        message: "Terlalu banyak percobaan autentikasi, coba lagi nanti",
        requestId: (request as RequestBerId).requestId ?? "-",
      });
    },
  });
};
