import { AsyncLocalStorage } from "node:async_hooks";
import { ambilKonfigurasi, type LogLevel } from "../config/env.ts";
import { redactSensitiveData } from "./redact.ts";

export interface RequestLogStore {
  requestId: string;
}

export const requestContextStorage = new AsyncLocalStorage<RequestLogStore>();

const LOG_LEVEL_WEIGHT: Record<LogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

export interface LogMeta {
  requestId?: string;
  context?: unknown;
}

export interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  requestId?: string;
  context?: unknown;
}

export interface LoggerOptions {
  level?: LogLevel;
  writeOut?: (line: string) => void;
  writeErr?: (line: string) => void;
}

export interface StructuredLogger {
  getLevel(): LogLevel;
  debug(message: string, meta?: LogMeta): void;
  info(message: string, meta?: LogMeta): void;
  warn(message: string, meta?: LogMeta): void;
  error(message: string, meta?: LogMeta): void;
}

/**
 * Membuat instance logger terstruktur berformat JSON dengan penyamaran data sensitif.
 */
export function createLogger(options: LoggerOptions = {}): StructuredLogger {
  const resolveLevel = (): LogLevel =>
    options.level ?? ambilKonfigurasi().LOG_LEVEL;
  const writeOut =
    options.writeOut ?? ((line: string) => process.stdout.write(`${line}\n`));
  const writeErr =
    options.writeErr ?? ((line: string) => process.stderr.write(`${line}\n`));

  function shouldLog(level: LogLevel): boolean {
    return LOG_LEVEL_WEIGHT[level] >= LOG_LEVEL_WEIGHT[resolveLevel()];
  }

  function emit(level: LogLevel, message: string, meta?: LogMeta): void {
    if (!shouldLog(level)) {
      return;
    }

    const activeStore = requestContextStorage.getStore();
    const requestId = meta?.requestId ?? activeStore?.requestId;

    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
    };

    if (requestId) {
      entry.requestId = requestId;
    }

    if (meta?.context !== undefined) {
      entry.context = redactSensitiveData(meta.context);
    }

    const serialized = JSON.stringify(entry);
    if (level === "error") {
      writeErr(serialized);
    } else {
      writeOut(serialized);
    }
  }

  return {
    getLevel: resolveLevel,
    debug: (message: string, meta?: LogMeta) => emit("debug", message, meta),
    info: (message: string, meta?: LogMeta) => emit("info", message, meta),
    warn: (message: string, meta?: LogMeta) => emit("warn", message, meta),
    error: (message: string, meta?: LogMeta) => emit("error", message, meta),
  };
}

export const logger = createLogger();
