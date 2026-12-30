/**
 * Modul implementasi Latihan 3 & 4 P12 (§17.3–17.4):
 * Helper untuk membandingkan keluaran LOG_LEVEL=warn vs LOG_LEVEL=debug dan redaksi field sensitif.
 */
import { createLogger, type LogLevel } from "../../Tugas-Ketahanan-Operasional/src/logger/logger.ts";

export const jalankanSkenarioLog = (level: LogLevel): string[] => {
  const lines: string[] = [];
  const logger = createLogger(level, (line) => lines.push(line));
  logger.debug("detail query");
  logger.info("request masuk");
  logger.warn("ambang lambat");
  logger.error("gagal db");
  return lines;
};

export const catatKonteksSensitif = (context: Record<string, unknown>): string => {
  const lines: string[] = [];
  const logger = createLogger("info", (line) => lines.push(line));
  logger.info("login attempt", context);
  return lines[0] ?? "";
};
