/**
 * Pertemuan 14 — Validator skema OpenAPI 3.1 ringan untuk memverifikasi kesesuaian
 * antara dokumen OpenAPI, contoh payload, respons server, dan client integrasi.
 */

export interface SkemaOpenAPI {
  $ref?: string;
  type?: string | string[];
  format?: string;
  enum?: readonly unknown[];
  const?: unknown;
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  minimum?: number;
  maximum?: number;
  minItems?: number;
  required?: readonly string[];
  additionalProperties?: boolean;
  properties?: Record<string, SkemaOpenAPI>;
  items?: SkemaOpenAPI;
  example?: unknown;
  description?: string;
}

export interface DokumenOpenAPI {
  openapi: string;
  info: {
    title: string;
    version: string;
    description?: string;
  };
  servers?: Array<{ url: string; description?: string }>;
  tags?: Array<{ name: string; description?: string }>;
  components?: {
    securitySchemes?: Record<string, unknown>;
    headers?: Record<string, unknown>;
    schemas?: Record<string, SkemaOpenAPI>;
    responses?: Record<string, unknown>;
  };
  paths: Record<string, Record<string, unknown>>;
}

export const uraiRef = (ref: string, dokumen: DokumenOpenAPI): SkemaOpenAPI | null => {
  const prefix = "#/components/schemas/";
  if (!ref.startsWith(prefix)) {
    return null;
  }
  const nama = ref.slice(prefix.length);
  return dokumen.components?.schemas?.[nama] ?? null;
};

const cocokTipeTunggal = (nilai: unknown, tipe: string): boolean => {
  switch (tipe) {
    case "null":
      return nilai === null;
    case "string":
      return typeof nilai === "string";
    case "boolean":
      return typeof nilai === "boolean";
    case "number":
      return typeof nilai === "number" && Number.isFinite(nilai);
    case "integer":
      return typeof nilai === "number" && Number.isInteger(nilai);
    case "array":
      return Array.isArray(nilai);
    case "object":
      return typeof nilai === "object" && nilai !== null && !Array.isArray(nilai);
    default:
      return true;
  }
};

export const cocokSkema = (
  nilai: unknown,
  skemaMentah: SkemaOpenAPI,
  dokumen: DokumenOpenAPI,
  path: string = "$"
): string[] => {
  const errors: string[] = [];
  const skema = skemaMentah.$ref ? uraiRef(skemaMentah.$ref, dokumen) : skemaMentah;

  if (!skema) {
    errors.push(`${path}: Referensi skema '${skemaMentah.$ref}' tidak ditemukan`);
    return errors;
  }

  if (skema.const !== undefined && nilai !== skema.const) {
    errors.push(`${path}: Harus bernilai konstan ${JSON.stringify(skema.const)}`);
    return errors;
  }

  if (skema.enum !== undefined && !skema.enum.includes(nilai)) {
    errors.push(`${path}: Nilai ${JSON.stringify(nilai)} tidak termasuk enum [${skema.enum.join(", ")}]`);
    return errors;
  }

  if (skema.type !== undefined) {
    const daftarTipe = Array.isArray(skema.type) ? skema.type : [skema.type];
    const tipeValid = daftarTipe.some((t) => cocokTipeTunggal(nilai, t));
    if (!tipeValid) {
      errors.push(`${path}: Harus bertipe ${daftarTipe.join(" | ")}, tetapi menerima ${nilai === null ? "null" : typeof nilai}`);
      return errors;
    }
  }

  if (nilai === null || nilai === undefined) {
    return errors;
  }

  if (typeof nilai === "string") {
    if (skema.minLength !== undefined && nilai.length < skema.minLength) {
      errors.push(`${path}: Panjang minimum ${skema.minLength}, aktual ${nilai.length}`);
    }
    if (skema.maxLength !== undefined && nilai.length > skema.maxLength) {
      errors.push(`${path}: Panjang maksimum ${skema.maxLength}, aktual ${nilai.length}`);
    }
    if (skema.pattern !== undefined && !new RegExp(skema.pattern).test(nilai)) {
      errors.push(`${path}: Tidak memenuhi pola regex ${skema.pattern}`);
    }
    if (skema.format === "date-time" && Number.isNaN(Date.parse(nilai))) {
      errors.push(`${path}: Format date-time tidak valid`);
    }
    if (skema.format === "email" && !nilai.includes("@")) {
      errors.push(`${path}: Format email tidak valid`);
    }
  }

  if (typeof nilai === "number") {
    if (skema.minimum !== undefined && nilai < skema.minimum) {
      errors.push(`${path}: Nilai minimum ${skema.minimum}, aktual ${nilai}`);
    }
    if (skema.maximum !== undefined && nilai > skema.maximum) {
      errors.push(`${path}: Nilai maksimum ${skema.maximum}, aktual ${nilai}`);
    }
  }

  if (Array.isArray(nilai)) {
    if (skema.minItems !== undefined && nilai.length < skema.minItems) {
      errors.push(`${path}: Minimal ${skema.minItems} item`);
    }
    if (skema.items) {
      nilai.forEach((item, idx) => {
        errors.push(...cocokSkema(item, skema.items!, dokumen, `${path}[${idx}]`));
      });
    }
  }

  if (typeof nilai === "object" && !Array.isArray(nilai)) {
    const record = nilai as Record<string, unknown>;
    if (skema.required) {
      for (const kunciWajib of skema.required) {
        if (!(kunciWajib in record) || record[kunciWajib] === undefined) {
          errors.push(`${path}.${kunciWajib}: Field wajib tidak ditemukan`);
        }
      }
    }

    if (skema.properties) {
      for (const [kunci, isi] of Object.entries(record)) {
        const subSkema = skema.properties[kunci];
        if (!subSkema) {
          if (skema.additionalProperties === false) {
            errors.push(`${path}.${kunci}: Properti tambahan tidak diizinkan`);
          }
          continue;
        }
        errors.push(...cocokSkema(isi, subSkema, dokumen, `${path}.${kunci}`));
      }
    }
  }

  return errors;
};
