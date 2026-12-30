import type { LogLevel } from "../config/env.ts";

const PRIORITY: Record<LogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

const SENSITIVE_KEYS = new Set([
  "password",
  "passwordhash",
  "token",
  "accesstoken",
  "authorization",
  "jwt_secret",
  "secret",
]);

export const redactSensitive = (value: unknown): unknown => {
  if (Array.isArray(value)) return value.map(redactSensitive);
  if (typeof value === "object" && value !== null) {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      out[k] = SENSITIVE_KEYS.has(k.toLowerCase()) ? "[REDACTED]" : redactSensitive(v);
    }
    return out;
  }
  return value;
};

export const createLogger = (
  level: LogLevel = (process.env.LOG_LEVEL as LogLevel) || "info",
  sink: (line: string) => void = (line) => console.log(line)
) => {
  const minPriority = PRIORITY[level] ?? PRIORITY.info;

  const log = (entryLevel: LogLevel, message: string, context?: Record<string, unknown>) => {
    if (PRIORITY[entryLevel] < minPriority) return null;
    const payload = {
      time: new Date().toISOString(),
      level: entryLevel,
      message,
      ...(context ? (redactSensitive(context) as Record<string, unknown>) : {}),
    };
    const line = JSON.stringify(payload);
    sink(line);
    return line;
  };

  return {
    debug: (message: string, context?: Record<string, unknown>) => log("debug", message, context),
    info: (message: string, context?: Record<string, unknown>) => log("info", message, context),
    warn: (message: string, context?: Record<string, unknown>) => log("warn", message, context),
    error: (message: string, context?: Record<string, unknown>) => log("error", message, context),
  };
};

export const logger = createLogger();
