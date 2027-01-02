export interface Skema {
  $ref?: string;
  type?: "object" | "array" | "string" | "integer" | "boolean";
  required?: string[];
  properties?: Record<string, Skema>;
  additionalProperties?: boolean;
  items?: Skema;
  enum?: unknown[];
  minimum?: number;
  minLength?: number;
  example?: unknown;
}

export interface ResponsDokumen {
  $ref?: string;
  description?: string;
  content?: Record<string, { schema: Skema; example?: unknown }>;
}

export interface DokumenOpenAPI {
  openapi: string;
  info: { title: string; version: string; description: string };
  servers: Array<{ url: string; description: string }>;
  paths: Record<
    string,
    Record<
      string,
      {
        tags: string[];
        summary: string;
        operationId: string;
        responses: Record<string, ResponsDokumen>;
      }
    >
  >;
  components: {
    schemas: Record<string, Skema>;
    responses: Record<string, ResponsDokumen>;
  };
}

export const selesaikanRespons = (
  respons: ResponsDokumen,
  responses: Record<string, ResponsDokumen>,
): ResponsDokumen | undefined => {
  if (!respons.$ref) return respons;
  const prefix = "#/components/responses/";
  if (!respons.$ref.startsWith(prefix)) return undefined;
  return responses[respons.$ref.slice(prefix.length)];
};

export const temukanErrorSkema = (
  skema: Skema,
  nilai: unknown,
  schemas: Record<string, Skema>,
  lokasi = "$",
): string[] => {
  if (skema.$ref) {
    const prefix = "#/components/schemas/";
    if (!skema.$ref.startsWith(prefix)) return [`${lokasi}: $ref tidak valid`];
    const target = schemas[skema.$ref.slice(prefix.length)];
    if (!target) return [`${lokasi}: skema $ref tidak ditemukan`];
    return temukanErrorSkema(target, nilai, schemas, lokasi);
  }

  const errors: string[] = [];
  if (skema.enum && !skema.enum.includes(nilai)) {
    errors.push(`${lokasi}: nilai tidak sesuai enum`);
  }

  if (skema.type === "integer") {
    if (typeof nilai !== "number" || !Number.isInteger(nilai)) {
      errors.push(`${lokasi}: harus integer`);
    } else if (skema.minimum !== undefined && nilai < skema.minimum) {
      errors.push(`${lokasi}: minimal ${skema.minimum}`);
    }
  } else if (skema.type === "string") {
    if (typeof nilai !== "string") {
      errors.push(`${lokasi}: harus string`);
    } else if (skema.minLength !== undefined && nilai.length < skema.minLength) {
      errors.push(`${lokasi}: minimal ${skema.minLength} karakter`);
    }
  } else if (skema.type === "boolean" && typeof nilai !== "boolean") {
    errors.push(`${lokasi}: harus boolean`);
  } else if (skema.type === "array") {
    if (!Array.isArray(nilai)) {
      errors.push(`${lokasi}: harus array`);
    } else if (skema.items) {
      nilai.forEach((item, i) => {
        errors.push(...temukanErrorSkema(skema.items!, item, schemas, `${lokasi}[${i}]`));
      });
    }
  } else if (skema.type === "object") {
    if (typeof nilai !== "object" || nilai === null || Array.isArray(nilai)) {
      errors.push(`${lokasi}: harus object`);
    } else {
      const obj = nilai as Record<string, unknown>;
      for (const reqKey of skema.required ?? []) {
        if (!(reqKey in obj)) errors.push(`${lokasi}.${reqKey}: wajib ada`);
      }
      if (skema.properties) {
        for (const [k, prop] of Object.entries(skema.properties)) {
          if (k in obj) {
            errors.push(...temukanErrorSkema(prop, obj[k], schemas, `${lokasi}.${k}`));
          }
        }
        if (skema.additionalProperties === false) {
          for (const k of Object.keys(obj)) {
            if (!(k in skema.properties)) errors.push(`${lokasi}.${k}: tidak diizinkan`);
          }
        }
      }
    }
  }

  return errors;
};
