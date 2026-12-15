export type Skema = {
  type?: string;
  nullable?: boolean;
  required?: string[];
  properties?: Record<string, Skema>;
  items?: Skema;
  enum?: unknown[];
  minLength?: number;
  maxLength?: number;
  minimum?: number;
  maximum?: number;
  pattern?: string;
  format?: string;
  description?: string;
  $ref?: string;
  example?: unknown;
};

export function selesaikanRef(
  skema: Skema,
  daftarSkema: Record<string, Skema>
): Skema {
  if (!skema.$ref) return skema;
  const prefix = "#/components/schemas/";
  if (!skema.$ref.startsWith(prefix)) {
    throw new Error(`Referensi skema tidak didukung: ${skema.$ref}`);
  }
  const nama = skema.$ref.slice(prefix.length);
  const target = daftarSkema[nama];
  if (!target) {
    throw new Error(`Skema '${nama}' tidak ditemukan di components.schemas`);
  }
  return target;
}

export function cocokSkema(
  skemaMentah: Skema,
  nilai: unknown,
  daftarSkema: Record<string, Skema>
): boolean {
  const skema = selesaikanRef(skemaMentah, daftarSkema);

  if (nilai === null) {
    return skema.nullable === true;
  }

  if (skema.enum && !skema.enum.includes(nilai)) {
    return false;
  }

  if (skema.type === "string") {
    if (typeof nilai !== "string") return false;
    if (skema.minLength !== undefined && nilai.length < skema.minLength) return false;
    if (skema.maxLength !== undefined && nilai.length > skema.maxLength) return false;
    return true;
  }

  if (skema.type === "integer" || skema.type === "number") {
    if (typeof nilai !== "number" || Number.isNaN(nilai)) return false;
    if (skema.type === "integer" && !Number.isInteger(nilai)) return false;
    if (skema.minimum !== undefined && nilai < skema.minimum) return false;
    if (skema.maximum !== undefined && nilai > skema.maximum) return false;
    return true;
  }

  if (skema.type === "boolean") {
    return typeof nilai === "boolean";
  }

  if (skema.type === "array") {
    if (!Array.isArray(nilai)) return false;
    if (!skema.items) return true;
    return nilai.every((item) => cocokSkema(skema.items!, item, daftarSkema));
  }

  if (skema.type === "object") {
    if (typeof nilai !== "object" || nilai === null || Array.isArray(nilai)) {
      return false;
    }
    const obj = nilai as Record<string, unknown>;
    if (skema.required) {
      for (const field of skema.required) {
        if (!(field in obj) || obj[field] === undefined) return false;
      }
    }
    if (skema.properties) {
      for (const [k, propSchema] of Object.entries(skema.properties)) {
        if (k in obj && obj[k] !== undefined) {
          if (!cocokSkema(propSchema, obj[k], daftarSkema)) return false;
        }
      }
    }
    return true;
  }

  return true;
}
