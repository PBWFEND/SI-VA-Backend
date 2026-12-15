import cors from "cors";
import helmet from "helmet";
import { ambilKonfigurasi } from "../config/env.ts";

export const securityHeaders = helmet();

export const corsTerbatas = cors({
  origin: (origin, callback) => {
    const { corsOrigin } = ambilKonfigurasi();
    if (!origin) {
      callback(null, true);
      return;
    }
    callback(null, corsOrigin.includes(origin));
  },
});
