export const REDACTED_VALUE = "[REDACTED]";

const SENSITIVE_KEY_EXACT = new Set([
  "password",
  "pass",
  "pwd",
  "newpassword",
  "oldpassword",
  "confirmpassword",
  "token",
  "accesstoken",
  "access_token",
  "refreshtoken",
  "refresh_token",
  "idtoken",
  "id_token",
  "authorization",
  "secret",
  "apikey",
  "api_key",
  "cookie",
  "set-cookie",
  "database_url",
]);

const SENSITIVE_KEY_PATTERN =
  /password|token|authorization|secret|api_?key/i;

export function isSensitiveKey(key: string): boolean {
  const normalized = key.trim().toLowerCase();
  return (
    SENSITIVE_KEY_EXACT.has(normalized) || SENSITIVE_KEY_PATTERN.test(key)
  );
}

function redactStringValue(value: string): string {
  if (/^bearer\s+\S+/i.test(value.trim())) {
    return REDACTED_VALUE;
  }
  return value;
}

/**
 * Menyaring dan menyamarkan data sensitif secara rekursif sebelum ditulis ke log.
 */
export function redactSensitiveData(
  value: unknown,
  seen: WeakSet<object> = new WeakSet()
): unknown {
  if (value === null || value === undefined) {
    return value;
  }

  if (typeof value === "string") {
    return redactStringValue(value);
  }

  if (typeof value !== "object") {
    return value;
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  if (seen.has(value)) {
    return "[Circular]";
  }
  seen.add(value);

  if (Array.isArray(value)) {
    return value.map((item) => redactSensitiveData(item, seen));
  }

  if (value instanceof Error) {
    const errorObject: Record<string, unknown> = {
      name: value.name,
      message: value.message,
    };

    if (value.stack) {
      errorObject.stack = value.stack;
    }

    for (const [k, v] of Object.entries(
      value as unknown as Record<string, unknown>
    )) {
      errorObject[k] = isSensitiveKey(k)
        ? REDACTED_VALUE
        : redactSensitiveData(v, seen);
    }

    return errorObject;
  }

  const result: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
    if (isSensitiveKey(key)) {
      result[key] = REDACTED_VALUE;
    } else {
      result[key] = redactSensitiveData(val, seen);
    }
  }

  return result;
}
