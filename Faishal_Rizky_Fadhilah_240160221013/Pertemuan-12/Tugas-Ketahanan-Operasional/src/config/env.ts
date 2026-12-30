export interface AppEnv {
  port: number;
  logLevel: "debug" | "info" | "warn" | "error";
  shutdownTimeoutMs: number;
}

const VALID_LEVELS = new Set(["debug", "info", "warn", "error"]);

export const bacaKonfigurasi = (source: NodeJS.ProcessEnv = process.env): AppEnv => {
  const errors: string[] = [];

  const port = Number(source.PORT ?? 3012);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    errors.push(`PORT tidak valid: "${source.PORT}" (harus bilangan bulat 1..65535)`);
  }

  const logLevel = (source.LOG_LEVEL ?? "info").toLowerCase();
  if (!VALID_LEVELS.has(logLevel)) {
    errors.push(`LOG_LEVEL tidak valid: "${source.LOG_LEVEL}" (pilihan: debug, info, warn, error)`);
  }

  const shutdownTimeoutMs = Number(source.SHUTDOWN_TIMEOUT_MS ?? 5000);
  if (!Number.isInteger(shutdownTimeoutMs) || shutdownTimeoutMs < 100) {
    errors.push(`SHUTDOWN_TIMEOUT_MS tidak valid: "${source.SHUTDOWN_TIMEOUT_MS}" (minimal 100)`);
  }

  if (errors.length > 0) {
    throw new Error(`Konfigurasi environment tidak valid:\n- ${errors.join("\n- ")}`);
  }

  return {
    port,
    logLevel: logLevel as AppEnv["logLevel"],
    shutdownTimeoutMs,
  };
};
