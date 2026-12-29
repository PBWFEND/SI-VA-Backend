export type LogLevel = "debug" | "info" | "warn" | "error" | "silent";

const LEVEL_PRIORITY: Record<LogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
  silent: 100,
};

const SECRET_KEYS = /password|token|authorization|cookie|secret|api.?key/i;
const REDACTED = "[REDACTED]";

function getActiveLogLevel(): LogLevel {
  const raw = (process.env.LOG_LEVEL ?? "info").toLowerCase();
  if (raw in LEVEL_PRIORITY) {
    return raw as LogLevel;
  }
  return "info";
}

export function redact(value: unknown, key = ""): unknown {
  if (SECRET_KEYS.test(key)) return REDACTED;
  if (Array.isArray(value)) return value.map((item) => redact(item));
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(([k, v]) => [k, redact(v, k)]),
    );
  }
  return value;
}

export function log(
  level: Exclude<LogLevel, "silent">,
  event: string,
  fields: Record<string, unknown> = {},
): string | null {
  const minLevel = getActiveLogLevel();
  if (minLevel === "silent" || LEVEL_PRIORITY[level] < LEVEL_PRIORITY[minLevel]) {
    return null;
  }

  const entry = {
    timestamp: new Date().toISOString(),
    level,
    event,
    ...(redact(fields) as Record<string, unknown>),
  };
  const output = JSON.stringify(entry);
  if (level === "error") console.error(output);
  else if (level === "warn") console.warn(output);
  else console.log(output);
  return output;
}
