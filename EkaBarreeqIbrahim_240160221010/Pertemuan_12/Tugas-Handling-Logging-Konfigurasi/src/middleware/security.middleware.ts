import cors from "cors";
import helmet from "helmet";
import { konfigurasi } from "../config/env.ts";

export const securityHeaders = helmet();

export const corsTerbatas = cors({
  origin: (origin, callback) => {
    if (!origin || konfigurasi.corsOrigin.includes(origin)) {
      callback(null, true);
      return;
    }
    callback(null, false);
  },
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"],
});
