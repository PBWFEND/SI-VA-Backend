export interface Skema {
  $ref?: string;
  type?: string | string[];
  description?: string;
  format?: string;
  pattern?: string;
  minLength?: number;
  maxLength?: number;
  minimum?: number;
  maximum?: number;
  enum?: readonly unknown[];
  nullable?: boolean;
  required?: readonly string[];
  properties?: Record<string, Skema>;
  items?: Skema;
  example?: unknown;
  additionalProperties?: boolean | Skema;
}

const selesaikanRef = (ref: string, semuaSkema: Record<string, Skema>): Skema | undefined => {
  const prefix = "#/components/schemas/";
  if (!ref.startsWith(prefix)) return undefined;
  return semuaSkema[ref.slice(prefix.length)];
};

const cekTipe = (tipe: string, nilai: unknown): boolean => {
  switch (tipe) {
    case "string":
      return typeof nilai === "string";
    case "number":
      return typeof nilai === "number" && Number.isFinite(nilai);
    case "integer":
      return typeof nilai === "number" && Number.isSafeInteger(nilai);
    case "boolean":
      return typeof nilai === "boolean";
    case "array":
      return Array.isArray(nilai);
    case "object":
      return typeof nilai === "object" && nilai !== null && !Array.isArray(nilai);
    case "null":
      return nilai === null;
    default:
      return false;
  }
};

export const cocokSkema = (
  skema: Skema,
  nilai: unknown,
  semuaSkema: Record<string, Skema>,
): boolean => {
  if (skema.$ref !== undefined) {
    const target = selesaikanRef(skema.$ref, semuaSkema);
    if (target === undefined) return false;
    return cocokSkema(target, nilai, semuaSkema);
  }

  if (skema.type !== undefined) {
    const daftarTipe = Array.isArray(skema.type) ? skema.type : [skema.type];
    if (!daftarTipe.some((t) => cekTipe(t, nilai))) {
      return false;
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

  if (Array.isArray(nilai) && skema.items !== undefined) {
    return nilai.every((item) => cocokSkema(skema.items!, item, semuaSkema));
  }

  if (typeof nilai === "object" && nilai !== null && !Array.isArray(nilai)) {
    const record = nilai as Record<string, unknown>;
    if (skema.required !== undefined) {
      for (const field of skema.required) {
        if (!Object.prototype.hasOwnProperty.call(record, field)) {
          return false;
        }
      }
    }

    if (skema.properties !== undefined) {
      for (const [kunci, subSkema] of Object.entries(skema.properties)) {
        if (Object.prototype.hasOwnProperty.call(record, kunci)) {
          if (!cocokSkema(subSkema, record[kunci], semuaSkema)) {
            return false;
          }
        }
      }
    }
  }

  return true;
};

export const semuaRefValid = (
  objek: unknown,
  semuaSkema: Record<string, Skema>,
): string[] => {
  const hilang: string[] = [];
  const telusuri = (node: unknown): void => {
    if (node === null || typeof node !== "object") return;
    if (Array.isArray(node)) {
      node.forEach(telusuri);
      return;
    }
    const record = node as Record<string, unknown>;
    if (typeof record.$ref === "string") {
      if (selesaikanRef(record.$ref, semuaSkema) === undefined) {
        hilang.push(record.$ref);
      }
    }
    for (const value of Object.values(record)) {
      telusuri(value);
    }
  };
  telusuri(objek);
  return hilang;
};
