import type { Konfigurasi } from "../config/env.ts";

export type Kesiapan = {
  status: "ready" | "not_ready";
  uptime: number;
  version: string;
  environment: string;
  checks: {
    config: boolean;
    storage: boolean;
  };
};

const waktuMulai = Date.now();

export const hitungUptime = (): number => {
  return Math.floor((Date.now() - waktuMulai) / 1000);
};

export const susunKesiapan = (
  config: Konfigurasi,
  storageReady = true,
): Kesiapan => {
  const configReady = Boolean(config.APP_NAME && config.DATABASE_URL);

  return {
    status: configReady && storageReady ? "ready" : "not_ready",
    uptime: hitungUptime(),
    version: config.APP_VERSION,
    environment: config.NODE_ENV,
    checks: {
      config: configReady,
      storage: storageReady,
    },
  };
};