import helmet from "helmet";
import cors, { type CorsOptions } from "cors";
import { konfigurasi } from "../config/env.js";
import { forbiddenError } from "../errors/app-error.js";

export const securityHeaders = helmet();

const corsOptions: CorsOptions = {
  origin(origin, callback) {
    if (!origin || konfigurasi.corsOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(forbiddenError("Origin tidak diizinkan mengakses API"));
  },
  methods: ["GET", "POST", "PATCH", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"],
  exposedHeaders: ["X-Request-Id", "RateLimit", "RateLimit-Policy"],
};

export const corsMiddleware = cors(corsOptions);
