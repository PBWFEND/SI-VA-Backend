export interface Skema {
  $ref?: string;
  type?: string | string[];
  format?: string;
  pattern?: string;
  enum?: readonly unknown[];
  minLength?: number;
  maxLength?: number;
  minimum?: number;
  maximum?: number;
  required?: readonly string[];
  properties?: Record<string, Skema>;
  items?: Skema;
  description?: string;
  example?: unknown;
}

const cocokTipe = (tipe: string, nilai: unknown): boolean => {
  if (tipe === "null") return nilai === null;
  if (tipe === "string") return typeof nilai === "string";
  if (tipe === "boolean") return typeof nilai === "boolean";
  if (tipe === "number") return typeof nilai === "number" && Number.isFinite(nilai);
  if (tipe === "integer") return typeof nilai === "number" && Number.isInteger(nilai);
  if (tipe === "array") return Array.isArray(nilai);
  if (tipe === "object") {
    return typeof nilai === "object" && nilai !== null && !Array.isArray(nilai);
  }
  return true;
};

/**
 * Memeriksa apakah suatu nilai memenuhi definisi skema OpenAPI 3.1 dan rujukan $ref.
 */
export const cocokSkema = (
  skema: Skema,
  nilai: unknown,
  kamusSkema: Record<string, Skema>
): boolean => {
  if (skema.$ref) {
    const prefix = "#/components/schemas/";
    if (!skema.$ref.startsWith(prefix)) return false;
    const nama = skema.$ref.slice(prefix.length);
    const target = kamusSkema[nama];
    if (!target) return false;
    return cocokSkema(target, nilai, kamusSkema);
  }

  if (skema.type !== undefined) {
    const daftarTipe = Array.isArray(skema.type) ? skema.type : [skema.type];
    if (!daftarTipe.some((t) => cocokTipe(t, nilai))) {
      return false;
    }
    if (nilai === null) {
      return true;
    }
  }

  if (skema.enum !== undefined && !skema.enum.includes(nilai)) {
    return false;
  }

  if (typeof nilai === "string") {
    if (skema.minLength !== undefined && nilai.length < skema.minLength) return false;
    if (skema.maxLength !== undefined && nilai.length > skema.maxLength) return false;
  }

  if (typeof nilai === "number") {
    if (skema.minimum !== undefined && nilai < skema.minimum) return false;
    if (skema.maximum !== undefined && nilai > skema.maximum) return false;
  }

  if (Array.isArray(nilai) && skema.items) {
    return nilai.every((item) => cocokSkema(skema.items as Skema, item, kamusSkema));
  }

  if (typeof nilai === "object" && nilai !== null && !Array.isArray(nilai)) {
    const obj = nilai as Record<string, unknown>;
    if (skema.required) {
      for (const field of skema.required) {
        if (!Object.prototype.hasOwnProperty.call(obj, field)) {
          return false;
        }
      }
    }
    if (skema.properties) {
      for (const [kunci, subSkema] of Object.entries(skema.properties)) {
        if (Object.prototype.hasOwnProperty.call(obj, kunci)) {
          if (!cocokSkema(subSkema, obj[kunci], kamusSkema)) {
            return false;
          }
        }
      }
    }
  }

  return true;
};
