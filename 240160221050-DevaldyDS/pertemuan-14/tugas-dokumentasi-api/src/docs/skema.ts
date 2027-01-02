export type TipeSkema =
  | "object"
  | "array"
  | "string"
  | "integer"
  | "number"
  | "boolean"
  | "null";

export interface Skema {
  $ref?: string;
  type?: TipeSkema;
  description?: string;
  required?: string[];
  properties?: Record<string, Skema>;
  additionalProperties?: boolean;
  items?: Skema;
  enum?: unknown[];
  minLength?: number;
  maxLength?: number;
  minimum?: number;
  maximum?: number;
  minProperties?: number;
  pattern?: string;
  format?: string;
  default?: unknown;
  example?: unknown;
}

export interface HeaderDokumen {
  description: string;
  schema: Skema;
}

export interface MediaJsonDokumen {
  schema: Skema;
  example?: unknown;
}

export interface ResponsDokumen {
  $ref?: string;
  description?: string;
  headers?: Record<string, HeaderDokumen>;
  content?: Record<string, MediaJsonDokumen>;
}

export interface ParameterDokumen {
  name: string;
  in: "path" | "query" | "header";
  required: boolean;
  description: string;
  schema: Skema;
  example?: unknown;
}

export interface RequestBodyDokumen {
  required: boolean;
  description?: string;
  content: Record<string, MediaJsonDokumen>;
}

export interface OperasiDokumen {
  tags: string[];
  summary: string;
  description?: string;
  operationId: string;
  security?: Array<Record<string, string[]>>;
  parameters?: ParameterDokumen[];
  requestBody?: RequestBodyDokumen;
  responses: Record<string, ResponsDokumen>;
}

export interface DokumenOpenAPI {
  openapi: string;
  info: {
    title: string;
    version: string;
    description: string;
  };
  servers: Array<{ url: string; description: string }>;
  tags: Array<{ name: string; description: string }>;
  paths: Record<string, Record<string, OperasiDokumen>>;
  components: {
    securitySchemes: Record<string, Record<string, string>>;
    schemas: Record<string, Skema>;
    responses: Record<string, ResponsDokumen>;
  };
}

const PREFIX_SCHEMA = "#/components/schemas/";
const PREFIX_RESPONSE = "#/components/responses/";

export const selesaikanRespons = (
  respons: ResponsDokumen,
  componentsResponses: Record<string, ResponsDokumen>,
): ResponsDokumen | undefined => {
  if (!respons.$ref) return respons;
  if (!respons.$ref.startsWith(PREFIX_RESPONSE)) return undefined;
  const nama = respons.$ref.slice(PREFIX_RESPONSE.length);
  return componentsResponses[nama];
};

export const temukanErrorSkema = (
  skema: Skema,
  nilai: unknown,
  schemas: Record<string, Skema>,
  lokasi = "$",
  visited: Set<string> = new Set(),
): string[] => {
  if (skema.$ref) {
    if (!skema.$ref.startsWith(PREFIX_SCHEMA)) {
      return [`${lokasi}: $ref tidak valid (${skema.$ref})`];
    }
    const nama = skema.$ref.slice(PREFIX_SCHEMA.length);
    const target = schemas[nama];
    if (!target) {
      return [`${lokasi}: skema tujuan $ref tidak ditemukan (${nama})`];
    }
    if (visited.has(nama)) {
      return [`${lokasi}: terdeteksi $ref melingkar (${nama})`];
    }
    const nextVisited = new Set(visited);
    nextVisited.add(nama);
    return temukanErrorSkema(target, nilai, schemas, lokasi, nextVisited);
  }

  const errors: string[] = [];

  if (skema.enum !== undefined && !skema.enum.includes(nilai)) {
    errors.push(
      `${lokasi}: nilai ${JSON.stringify(nilai)} tidak termasuk enum ${JSON.stringify(skema.enum)}`,
    );
  }

  switch (skema.type) {
    case "null":
      if (nilai !== null) errors.push(`${lokasi}: harus null`);
      break;
    case "boolean":
      if (typeof nilai !== "boolean") errors.push(`${lokasi}: harus boolean`);
      break;
    case "string":
      if (typeof nilai !== "string") {
        errors.push(`${lokasi}: harus string`);
      } else {
        if (skema.minLength !== undefined && nilai.length < skema.minLength) {
          errors.push(`${lokasi}: panjang string kurang dari ${skema.minLength}`);
        }
        if (skema.maxLength !== undefined && nilai.length > skema.maxLength) {
          errors.push(`${lokasi}: panjang string melebihi ${skema.maxLength}`);
        }
      }
      break;
    case "integer":
      if (typeof nilai !== "number" || !Number.isInteger(nilai)) {
        errors.push(`${lokasi}: harus integer`);
      } else {
        if (skema.minimum !== undefined && nilai < skema.minimum) {
          errors.push(`${lokasi}: nilai kurang dari ${skema.minimum}`);
        }
        if (skema.maximum !== undefined && nilai > skema.maximum) {
          errors.push(`${lokasi}: nilai melebihi ${skema.maximum}`);
        }
      }
      break;
    case "number":
      if (typeof nilai !== "number" || !Number.isFinite(nilai)) {
        errors.push(`${lokasi}: harus number`);
      } else {
        if (skema.minimum !== undefined && nilai < skema.minimum) {
          errors.push(`${lokasi}: nilai kurang dari ${skema.minimum}`);
        }
        if (skema.maximum !== undefined && nilai > skema.maximum) {
          errors.push(`${lokasi}: nilai melebihi ${skema.maximum}`);
        }
      }
      break;
    case "array":
      if (!Array.isArray(nilai)) {
        errors.push(`${lokasi}: harus array`);
      } else if (skema.items) {
        nilai.forEach((item, indeks) => {
          errors.push(
            ...temukanErrorSkema(
              skema.items!,
              item,
              schemas,
              `${lokasi}[${indeks}]`,
              visited,
            ),
          );
        });
      }
      break;
    case "object":
      if (nilai === null || typeof nilai !== "object" || Array.isArray(nilai)) {
        errors.push(`${lokasi}: harus object`);
      } else {
        const obj = nilai as Record<string, unknown>;
        const keys = Object.keys(obj);

        if (skema.minProperties !== undefined && keys.length < skema.minProperties) {
          errors.push(
            `${lokasi}: minimal ${skema.minProperties} properti harus dikirim`,
          );
        }

        if (skema.required) {
          for (const key of skema.required) {
            if (
              !Object.prototype.hasOwnProperty.call(obj, key) ||
              obj[key] === undefined
            ) {
              errors.push(`${lokasi}.${key}: properti wajib tidak ada`);
            }
          }
        }

        if (skema.properties) {
          for (const [key, propSkema] of Object.entries(skema.properties)) {
            if (
              Object.prototype.hasOwnProperty.call(obj, key) &&
              obj[key] !== undefined
            ) {
              errors.push(
                ...temukanErrorSkema(
                  propSkema,
                  obj[key],
                  schemas,
                  `${lokasi}.${key}`,
                  visited,
                ),
              );
            }
          }

          if (skema.additionalProperties === false) {
            for (const key of keys) {
              if (!Object.prototype.hasOwnProperty.call(skema.properties, key)) {
                errors.push(`${lokasi}.${key}: properti tidak diizinkan`);
              }
            }
          }
        }
      }
      break;
    default:
      break;
  }

  return errors;
};

export const cocokSkema = (
  skema: Skema,
  nilai: unknown,
  schemas: Record<string, Skema>,
): boolean => temukanErrorSkema(skema, nilai, schemas).length === 0;
