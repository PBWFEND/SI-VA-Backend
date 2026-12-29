import type { LogLevel } from "../config/env.ts";

const LEVEL_PRIORITY: Record<LogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
  silent: 100,
};

const SENSITIVE_KEY = /password|passwordhash|token|authorization|cookie|secret|jwt.?secret|api.?key/i;
const REDACTED = "[REDACTED]";

function getActiveLogLevel(): LogLevel {
  const raw = (process.env.LOG_LEVEL ?? "info").toLowerCase();
  if (raw in LEVEL_PRIORITY) {
    return raw as LogLevel;
  }
  return "info";
}

export function redactSensitive(value: unknown, key = ""): unknown {
  if (SENSITIVE_KEY.test(key)) return REDACTED;
  if (Array.isArray(value)) return value.map((item) => redactSensitive(item));
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(([k, v]) => [k, redactSensitive(v, k)]),
    );
  }
  return value;
}

export function writeLog(
  level: Exclude<LogLevel, "silent">,
  event: string,
  fields: Record<string, unknown> = {},
  writer?: (line: string) => void,
): string | null {
  const minLevel = getActiveLogLevel();
  if (minLevel === "silent" || LEVEL_PRIORITY[level] < LEVEL_PRIORITY[minLevel]) {
    return null;
  }

  const entry = {
    timestamp: new Date().toISOString(),
    level,
    event,
    ...(redactSensitive(fields) as Record<string, unknown>),
  };
  const line = JSON.stringify(entry);
  if (writer) {
    writer(line);
  } else if (level === "error") {
    console.error(line);
  } else if (level === "warn") {
    console.warn(line);
  } else {
    console.log(line);
  }
  return line;
}

export const logger = {
  debug: (event: string, fields?: Record<string, unknown>) => writeLog("debug", event, fields),
  info: (event: string, fields?: Record<string, unknown>) => writeLog("info", event, fields),
  warn: (event: string, fields?: Record<string, unknown>) => writeLog("warn", event, fields),
  error: (event: string, fields?: Record<string, unknown>) => writeLog("error", event, fields),
};
