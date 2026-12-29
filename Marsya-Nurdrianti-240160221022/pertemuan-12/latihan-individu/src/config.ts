import type { LogLevel } from "./logger.ts";

export interface LatihanConfig {
  port: number;
  logLevel: LogLevel;
}

const VALID_LOG_LEVELS: readonly LogLevel[] = [
  "debug",
  "info",
  "warn",
  "error",
  "silent",
];

export function loadConfig(env: NodeJS.ProcessEnv = process.env): LatihanConfig {
  const rawPort = env.PORT ?? "3012";
  const port = Number(rawPort);

  if (
    rawPort.trim() === "" ||
    !Number.isInteger(port) ||
    port < 1 ||
    port > 65535
  ) {
    throw new Error(
      `Konfigurasi PORT harus bilangan bulat positif (1-65535), diterima "${rawPort}"`,
    );
  }

  const rawLogLevel = (env.LOG_LEVEL ?? "info").toLowerCase();
  if (!(VALID_LOG_LEVELS as readonly string[]).includes(rawLogLevel)) {
    throw new Error(
      `Konfigurasi LOG_LEVEL harus salah satu dari ${VALID_LOG_LEVELS.join(", ")}, diterima "${env.LOG_LEVEL}"`,
    );
  }

  return {
    port,
    logLevel: rawLogLevel as LogLevel,
  };
}
