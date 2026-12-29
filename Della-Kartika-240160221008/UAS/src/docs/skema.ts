/**
 * Pertemuan 14 (Tugas Individu) — Pemeriksa skema OpenAPI sederhana.
 * Mendukung kata kunci: type (termasuk array tipe OpenAPI 3.1 seperti ["string", "null"]),
 * required, properties, items, enum, minimum, maximum, minLength, maxLength, dan $ref.
 *
 * Keterbatasan:
 * Ini BUKAN validator JSON Schema/OpenAPI penuh. Kata kunci seperti `pattern`, `format`,
 * `oneOf`, `anyOf`, atau `additionalProperties` dicantumkan pada dokumen tetapi belum
 * divalidasi oleh fungsi ini.
 */

export type TipePrimitif =
  | "object"
  | "array"
  | "string"
  | "number"
  | "integer"
  | "boolean"
  | "null";

export type Skema = {
  $ref?: string;
  type?: TipePrimitif | TipePrimitif[];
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
    throw new Error(`Skema ${nama} tidak ditemukan`);
  }
  return selesaikanRef(hasil, daftar);
};

const cocokObjek = (skema: Skema, nilai: unknown, daftar: DaftarSkema): boolean => {
  if (nilai === null || typeof nilai !== "object" || Array.isArray(nilai)) {
    return false;
  }
  const record = nilai as Record<string, unknown>;
  const wajib = skema.required ?? [];
  if (!wajib.every((kunci) => Object.hasOwn(record, kunci))) {
    return false;
  }
  const properti = skema.properties ?? {};
  return Object.entries(properti).every(
    ([kunci, subSkema]) =>
      !Object.hasOwn(record, kunci) || cocokSkema(subSkema, record[kunci], daftar)
  );
};

const cocokLarik = (skema: Skema, nilai: unknown, daftar: DaftarSkema): boolean => {
  if (!Array.isArray(nilai)) return false;
  const item = skema.items;
  return item === undefined || nilai.every((unsur) => cocokSkema(item, unsur, daftar));
};

const cocokSatuTipe = (
  tipe: TipePrimitif,
  skema: Skema,
  nilai: unknown,
  daftar: DaftarSkema
): boolean => {
  switch (tipe) {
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
  }
};

const cocokJenis = (skema: Skema, nilai: unknown, daftar: DaftarSkema): boolean => {
  if (skema.type === undefined) return true;
  const daftarTipe = Array.isArray(skema.type) ? skema.type : [skema.type];
  return daftarTipe.some((tipe) => cocokSatuTipe(tipe, skema, nilai, daftar));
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

export const cocokSkema = (
  skema: Skema,
  nilai: unknown,
  daftar: DaftarSkema = {}
): boolean => {
  const aktif = selesaikanRef(skema, daftar);
  if (!cocokJenis(aktif, nilai, daftar)) return false;
  return cocokBatas(aktif, nilai);
};
