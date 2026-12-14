export type Lingkungan = "development" | "test" | "production";

export type TingkatLog = "debug" | "info" | "warn" | "error";

export type Konfigurasi = {
  nodeEnv: Lingkungan;
  port: number;
  appName: string;
  appVersion: string;
  databaseUrl: string;
  logLevel: TingkatLog;
  corsOrigin: string[];
  jwtSecret: string;
  jwtExpiresIn: string;
  rateLimitWindowMs: number;
  rateLimitMax: number;
  authRateLimitMax: number;
};
