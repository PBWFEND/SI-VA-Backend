/**
 * Pemeriksa skema OpenAPI 3.1 untuk validasi contoh dokumen, response server,
 * dan integrasi client berbasis kontrak.
 *
 * Cakupan kata kunci: `$ref`, `type`, `required`, `properties`, `items`, `enum`,
 * `minimum`, `maximum`, `minLength`, `maxLength`.
 * Batasan: kata kunci seperti `format` dan `pattern` dicantumkan di kontrak
 * namun tidak divalidasi penuh oleh pemeriksa ringan ini.
 */

export type TipePrimitifSkema = "object" | "array" | "string" | "number" | "integer" | "boolean" | "null";

export type Skema = {
  $ref?: string;
  type?: TipePrimitifSkema | TipePrimitifSkema[];
  description?: string;
  format?: string;
  required?: string[];
  properties?: Record<string, Skema>;
  items?: Skema;
  enum?: unknown[];
  pattern?: string;
  minimum?: number;
  maximum?: number;
  minLength?: number;
  maxLength?: number;
  example?: unknown;
};

export type DaftarSkema = Record<string, Skema>;

const selesaikanRef = (skema: Skema, daftar: DaftarSkema): Skema => {
  if (skema.$ref === undefined) return skema;
  const bagian = skema.$ref.split("/");
  const nama = bagian.at(-1);
  if (nama === undefined || nama === "") {
    throw new Error("Rujukan skema tidak memiliki nama");
  }
  const hasil = daftar[nama];
  if (hasil === undefined) {
    throw new Error(`Skema ${nama} tidak ditemukan pada components.schemas`);
  }
  return hasil;
};

const cocokObjek = (skema: Skema, nilai: unknown, daftar: DaftarSkema): boolean => {
  if (nilai === null || typeof nilai !== "object" || Array.isArray(nilai)) return false;
  const record = nilai as Record<string, unknown>;
  const wajib = skema.required ?? [];
  if (!wajib.every((kunci) => Object.hasOwn(record, kunci))) return false;

  const properti = skema.properties ?? {};
  return Object.entries(properti).every(
    ([kunci, subSkema]) => !Object.hasOwn(record, kunci) || cocokSkema(subSkema, record[kunci], daftar),
  );
};

const cocokLarik = (skema: Skema, nilai: unknown, daftar: DaftarSkema): boolean => {
  if (!Array.isArray(nilai)) return false;
  if (skema.items === undefined) return true;
  return nilai.every((unsur: unknown) => cocokSkema(skema.items as Skema, unsur, daftar));
};

const cocokJenis = (skema: Skema, nilai: unknown, daftar: DaftarSkema): boolean => {
  if (Array.isArray(skema.type)) {
    return skema.type.some((tipe) => cocokJenis({ ...skema, type: tipe }, nilai, daftar));
  }
  switch (skema.type) {
    case "object":
      return cocokObjek(skema, nilai, daftar);
    case "array":
      return cocokLarik(skema, nilai, daftar);
    case "string":
      return typeof nilai === "string";
    case "number":
      return typeof nilai === "number" && Number.isFinite(nilai);
    case "integer":
      return typeof nilai === "number" && Number.isSafeInteger(nilai);
    case "boolean":
      return typeof nilai === "boolean";
    case "null":
      return nilai === null;
    default:
      return true;
  }
};

const cocokBatasAngka = (skema: Skema, nilai: number): boolean => {
  if (skema.minimum !== undefined && nilai < skema.minimum) return false;
  if (skema.maximum !== undefined && nilai > skema.maximum) return false;
  return true;
};

const cocokBatasTeks = (skema: Skema, nilai: string): boolean => {
  if (skema.minLength !== undefined && nilai.length < skema.minLength) return false;
  if (skema.maxLength !== undefined && nilai.length > skema.maxLength) return false;
  return true;
};

const cocokBatas = (skema: Skema, nilai: unknown): boolean => {
  if (skema.enum !== undefined && !skema.enum.includes(nilai)) return false;
  if (typeof nilai === "number" && !cocokBatasAngka(skema, nilai)) return false;
  if (typeof nilai === "string" && !cocokBatasTeks(skema, nilai)) return false;
  return true;
};

export const cocokSkema = (skema: Skema, nilai: unknown, daftar: DaftarSkema = {}): boolean => {
  const aktif = selesaikanRef(skema, daftar);
  if (!cocokJenis(aktif, nilai, daftar)) return false;
  return cocokBatas(aktif, nilai);
};
