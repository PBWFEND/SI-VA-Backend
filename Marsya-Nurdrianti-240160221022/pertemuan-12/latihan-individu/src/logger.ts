export type LogLevel = "debug" | "info" | "warn" | "error" | "silent";

const LEVEL_PRIORITY: Record<LogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
  silent: 100,
};

const SENSITIVE_KEY = /password|token|authorization|cookie|secret|api.?key/i;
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
      Object.entries(value as Record<string, unknown>).map(([k, v]) => [
        k,
        redactSensitive(v, k),
      ]),
    );
  }
  return value;
}

export function writeLog(
  level: Exclude<LogLevel, "silent">,
  message: string,
  context?: Record<string, unknown>,
  writer: (line: string) => void = (line) => {
    if (level === "error") console.error(line);
    else if (level === "warn") console.warn(line);
    else console.log(line);
  },
): string | null {
  const minLevel = getActiveLogLevel();
  if (minLevel === "silent" || LEVEL_PRIORITY[level] < LEVEL_PRIORITY[minLevel]) {
    return null;
  }

  const entry: Record<string, unknown> = {
    timestamp: new Date().toISOString(),
    level,
    message,
  };
  if (context !== undefined) {
    entry.context = redactSensitive(context);
  }

  const line = JSON.stringify(entry);
  writer(line);
  return line;
}

export const logger = {
  debug: (message: string, context?: Record<string, unknown>) =>
    writeLog("debug", message, context),
  info: (message: string, context?: Record<string, unknown>) =>
    writeLog("info", message, context),
  warn: (message: string, context?: Record<string, unknown>) =>
    writeLog("warn", message, context),
  error: (message: string, context?: Record<string, unknown>) =>
    writeLog("error", message, context),
};
