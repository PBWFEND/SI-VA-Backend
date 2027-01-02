export interface Skema {
  $ref?: string;
  type?: "object" | "array" | "string" | "integer" | "number" | "boolean";
  description?: string;
  required?: readonly string[];
  additionalProperties?: boolean;
  properties?: Record<string, Skema>;
  minProperties?: number;
  minLength?: number;
  maxLength?: number;
  minimum?: number;
  maximum?: number;
  pattern?: string;
  format?: string;
  enum?: readonly (string | number | boolean)[];
  default?: unknown;
  items?: Skema;
  example?: unknown;
}

export interface HeaderDokumen {
  description?: string;
  schema: Skema;
}

export interface MediaDokumen {
  schema: Skema;
  example?: unknown;
}

export interface ResponsDokumen {
  description: string;
  headers?: Record<string, HeaderDokumen>;
  content?: Record<string, MediaDokumen>;
}

export interface RefRespons {
  $ref: string;
}

export interface ParameterDokumen {
  name: string;
  in: "path" | "query" | "header";
  required: boolean;
  description?: string;
  schema: Skema;
  example?: unknown;
}

export interface RequestBodyDokumen {
  required: boolean;
  description?: string;
  content: Record<string, MediaDokumen>;
}

export interface OperasiOpenAPI {
  tags: string[];
  summary: string;
  description?: string;
  operationId: string;
  security?: Array<Record<string, string[]>>;
  parameters?: ParameterDokumen[];
  requestBody?: RequestBodyDokumen;
  responses: Record<string, ResponsDokumen | RefRespons>;
}

export interface DokumenOpenAPI {
  openapi: string;
  info: { title: string; version: string; description: string };
  servers: Array<{ url: string; description: string }>;
  tags: Array<{ name: string; description: string }>;
  paths: Record<string, Partial<Record<"get" | "post" | "put" | "patch" | "delete", OperasiOpenAPI>>>;
  components: {
    securitySchemes: Record<string, { type: string; scheme: string; bearerFormat?: string; description?: string }>;
    schemas: Record<string, Skema>;
    responses: Record<string, ResponsDokumen>;
  };
}

export const selesaikanRespons = (
  respons: ResponsDokumen | RefRespons,
  daftarRespons: Record<string, ResponsDokumen>,
): ResponsDokumen | undefined => {
  if ("$ref" in respons) {
    const nama = respons.$ref.replace("#/components/responses/", "");
    return daftarRespons[nama];
  }
  return respons;
};

const POLA_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const POLA_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const POLA_ISO_DT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/;

export const temukanErrorSkema = (
  skema: Skema,
  nilai: unknown,
  daftarSkema: Record<string, Skema>,
  jalur = "$",
): string[] => {
  if (skema.$ref) {
    const nama = skema.$ref.replace("#/components/schemas/", "");
    const target = daftarSkema[nama];
    if (!target) return [`${jalur}: $ref tidak ditemukan (${skema.$ref})`];
    return temukanErrorSkema(target, nilai, daftarSkema, jalur);
  }

  const errors: string[] = [];

  if (skema.enum && !skema.enum.includes(nilai as string | number | boolean)) {
    errors.push(`${jalur}: nilai harus salah satu dari [${skema.enum.join(", ")}]`);
  }

  if (skema.type === "string") {
    if (typeof nilai !== "string") return [`${jalur}: harus string`];
    if (skema.minLength !== undefined && nilai.length < skema.minLength) {
      errors.push(`${jalur}: panjang minimal ${skema.minLength}`);
    }
    if (skema.maxLength !== undefined && nilai.length > skema.maxLength) {
      errors.push(`${jalur}: panjang maksimal ${skema.maxLength}`);
    }
    if (skema.pattern && !new RegExp(skema.pattern).test(nilai)) {
      errors.push(`${jalur}: tidak cocok dengan pola ${skema.pattern}`);
    }
    if (skema.format === "uuid" && !POLA_UUID.test(nilai)) {
      errors.push(`${jalur}: format uuid tidak valid`);
    }
    if (skema.format === "email" && !POLA_EMAIL.test(nilai)) {
      errors.push(`${jalur}: format email tidak valid`);
    }
    if (skema.format === "date-time" && (!POLA_ISO_DT.test(nilai) || Number.isNaN(Date.parse(nilai)))) {
      errors.push(`${jalur}: format date-time tidak valid`);
    }
    return errors;
  }

  if (skema.type === "boolean") {
    if (typeof nilai !== "boolean") return [`${jalur}: harus boolean`];
    return errors;
  }

  if (skema.type === "integer" || skema.type === "number") {
    if (typeof nilai !== "number" || Number.isNaN(nilai)) return [`${jalur}: harus angka`];
    if (skema.type === "integer" && !Number.isInteger(nilai)) {
      errors.push(`${jalur}: harus bilangan bulat`);
    }
    if (skema.minimum !== undefined && nilai < skema.minimum) {
      errors.push(`${jalur}: minimal ${skema.minimum}`);
    }
    if (skema.maximum !== undefined && nilai > skema.maximum) {
      errors.push(`${jalur}: maksimal ${skema.maximum}`);
    }
    return errors;
  }

  if (skema.type === "array") {
    if (!Array.isArray(nilai)) return [`${jalur}: harus array`];
    if (skema.items) {
      nilai.forEach((item, idx) => {
        errors.push(...temukanErrorSkema(skema.items!, item, daftarSkema, `${jalur}[${idx}]`));
      });
    }
    return errors;
  }

  if (skema.type === "object") {
    if (typeof nilai !== "object" || nilai === null || Array.isArray(nilai)) {
      return [`${jalur}: harus object`];
    }
    const obj = nilai as Record<string, unknown>;
    const keys = Object.keys(obj);
    if (skema.minProperties !== undefined && keys.length < skema.minProperties) {
      errors.push(`${jalur}: minimal ${skema.minProperties} properti`);
    }
    for (const wajib of skema.required ?? []) {
      if (!(wajib in obj) || obj[wajib] === undefined) {
        errors.push(`${jalur}.${wajib}: wajib ada`);
      }
    }
    const props = skema.properties ?? {};
    for (const key of keys) {
      if (key in props) {
        errors.push(...temukanErrorSkema(props[key]!, obj[key], daftarSkema, `${jalur}.${key}`));
      } else if (skema.additionalProperties === false) {
        errors.push(`${jalur}.${key}: properti tambahan tidak diizinkan`);
      }
    }
    return errors;
  }

  return errors;
};
