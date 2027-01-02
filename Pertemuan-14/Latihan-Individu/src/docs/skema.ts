
import type { DokumenOpenAPI } from "./openapi.ts";

type HasilValidasi = {
  valid: boolean;
  pesan: string;
};

export function validasiSkema(
  dokumen: DokumenOpenAPI,
  namaSkema: string,
  data: unknown
): HasilValidasi {
  const skema = dokumen.components.schemas[namaSkema] as
    | Record<string, unknown>
    | undefined;

  if (!skema) {
    return {
      valid: false,
      pesan: `Skema ${namaSkema} tidak ditemukan`,
    };
  }

  if (typeof data !== "object" || data === null || Array.isArray(data)) {
    return {
      valid: false,
      pesan: "Response harus berupa object",
    };
  }

  const objek = data as Record<string, unknown>;

  const properti = skema.properties as
    | Record<string, Record<string, unknown>>
    | undefined;

  const wajib = Array.isArray(skema.required)
    ? skema.required as string[]
    : [];

  for (const nama of wajib) {
    if (!(nama in objek)) {
      return {
        valid: false,
        pesan: `Properti wajib ${nama} tidak ditemukan`,
      };
    }
  }

  if (properti) {
    for (const [nama, aturan] of Object.entries(properti)) {
      if (!(nama in objek)) continue;

      const nilai = objek[nama];

      if (
        aturan.type === "string" &&
        typeof nilai !== "string"
      ) {
        return {
          valid: false,
          pesan: `Properti ${nama} harus berupa string`,
        };
      }

      if (
        aturan.type === "integer" &&
        (!Number.isInteger(nilai))
      ) {
        return {
          valid: false,
          pesan: `Properti ${nama} harus berupa integer`,
        };
      }

      if (
        aturan.type === "boolean" &&
        typeof nilai !== "boolean"
      ) {
        return {
          valid: false,
          pesan: `Properti ${nama} harus berupa boolean`,
        };
      }

      if (
        aturan.type === "array" &&
        !Array.isArray(nilai)
      ) {
        return {
          valid: false,
          pesan: `Properti ${nama} harus berupa array`,
        };
      }

      if (
        aturan.type === "object" &&
        (typeof nilai !== "object" ||
          nilai === null ||
          Array.isArray(nilai))
      ) {
        return {
          valid: false,
          pesan: `Properti ${nama} harus berupa object`,
        };
      }
    }
  }

  return {
    valid: true,
    pesan: "Response sesuai dengan skema",
  };
}
