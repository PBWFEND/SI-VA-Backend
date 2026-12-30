export type LogLevel = "debug" | "info" | "warn" | "error";

const LEVEL_PRIORITY: Record<LogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

const SENSITIVE_KEYS = new Set(["password", "passwordhash", "token", "accesstoken", "secret", "authorization"]);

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
  const activePriority = LEVEL_PRIORITY[level] ?? LEVEL_PRIORITY.info;

  const write = (entryLevel: LogLevel, message: string, context?: Record<string, unknown>) => {
    if (LEVEL_PRIORITY[entryLevel] < activePriority) return null;
    const entry = {
      time: new Date().toISOString(),
      level: entryLevel,
      message,
      ...(context ? (redactSensitive(context) as Record<string, unknown>) : {}),
    };
    const line = JSON.stringify(entry);
    sink(line);
    return line;
  };

  return {
    debug: (msg: string, ctx?: Record<string, unknown>) => write("debug", msg, ctx),
    info: (msg: string, ctx?: Record<string, unknown>) => write("info", msg, ctx),
    warn: (msg: string, ctx?: Record<string, unknown>) => write("warn", msg, ctx),
    error: (msg: string, ctx?: Record<string, unknown>) => write("error", msg, ctx),
  };
};
