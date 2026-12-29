import { AppError } from "../errors/AppError.ts";

export const STATUS_ABSENSI_VALID = ["Hadir", "Izin", "Sakit", "Alpa"] as const;
export type StatusAbsensi = (typeof STATUS_ABSENSI_VALID)[number];

export const MAX_KETERANGAN_LENGTH = 100;
export const MAX_SEARCH_LENGTH = 100;

export interface ParsedPostAbsensiInput {
  anggotaId: number;
  tanggal: Date;
  waktuMasuk?: string | null;
  status: StatusAbsensi;
  keterangan?: string | null;
}

export interface ParsedPatchAbsensiInput {
  anggotaId?: number;
  tanggal?: Date;
  waktuMasuk?: string | null;
  status?: StatusAbsensi;
  keterangan?: string | null;
}

export interface ParsedQueryAbsensi {
  status?: StatusAbsensi;
  search?: string;
}

/**
 * Memvalidasi parameter ID absensi agar berupa bilangan bulat positif.
 */
export function validasiIdAbsensi(id: string | string[] | undefined): number {
  if (typeof id !== "string" || id.trim() === "") {
    throw AppError.validationError(
      "ID absensi harus berupa bilangan bulat positif",
      { field: "id" }
    );
  }

  const nilai = Number(id);
  if (!Number.isInteger(nilai) || nilai <= 0) {
    throw AppError.validationError(
      "ID absensi harus berupa bilangan bulat positif",
      { field: "id" }
    );
  }

  return nilai;
}

/**
 * Menormalkan dan memvalidasi status absensi (tidak sensitif huruf besar/kecil).
 */
export function normalisasiStatusAbsensi(status: unknown): StatusAbsensi | null {
  if (typeof status !== "string") {
    return null;
  }

  const trimmed = status.trim().toLowerCase();
  const matched = STATUS_ABSENSI_VALID.find(
    (item) => item.toLowerCase() === trimmed
  );

  return matched ?? null;
}

/**
 * Memvalidasi parameter query opsional pada GET /absensi dan GET /api/absensi.
 */
export function validasiQueryAbsensi(
  query: Record<string, unknown>
): ParsedQueryAbsensi {
  const result: ParsedQueryAbsensi = {};

  if (query.status !== undefined && query.status !== "") {
    if (typeof query.status !== "string") {
      throw AppError.validationError("Parameter status harus berupa teks", {
        field: "status",
      });
    }

    const normalized = normalisasiStatusAbsensi(query.status);
    if (!normalized) {
      throw AppError.validationError(
        `Filter status tidak valid. Pilihan: ${STATUS_ABSENSI_VALID.join(", ")}`,
        { field: "status", allowedValues: STATUS_ABSENSI_VALID }
      );
    }

    result.status = normalized;
  }

  if (query.search !== undefined && query.search !== "") {
    if (typeof query.search !== "string") {
      throw AppError.validationError("Parameter search harus berupa teks", {
        field: "search",
      });
    }

    const trimmedSearch = query.search.trim();
    if (trimmedSearch.length > MAX_SEARCH_LENGTH) {
      throw AppError.validationError(
        `Parameter pencarian maksimal ${MAX_SEARCH_LENGTH} karakter`,
        {
          field: "search",
          maxLength: MAX_SEARCH_LENGTH,
          actualLength: trimmedSearch.length,
        }
      );
    }

    if (trimmedSearch.length > 0) {
      result.search = trimmedSearch;
    }
  }

  return result;
}

/**
 * Memvalidasi body request untuk pembuatan data absensi baru (POST).
 */
export function validasiInputPostAbsensi(body: unknown): ParsedPostAbsensiInput {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw AppError.validationError("Input absensi tidak valid", {
      reason: "Request body harus berupa objek JSON",
    });
  }

  const { anggotaId, tanggal, waktuMasuk, status, keterangan } = body as {
    anggotaId?: unknown;
    tanggal?: unknown;
    waktuMasuk?: unknown;
    status?: unknown;
    keterangan?: unknown;
  };

  if (
    typeof anggotaId !== "number" ||
    !Number.isInteger(anggotaId) ||
    anggotaId <= 0
  ) {
    throw AppError.validationError("Input absensi tidak valid", {
      field: "anggotaId",
      reason: "anggotaId harus berupa bilangan bulat positif",
    });
  }

  if (typeof tanggal !== "string" || isNaN(Date.parse(tanggal))) {
    throw AppError.validationError("Input absensi tidak valid", {
      field: "tanggal",
      reason: "tanggal harus berupa format tanggal yang valid",
    });
  }

  if (
    typeof status !== "string" ||
    !STATUS_ABSENSI_VALID.includes(status as StatusAbsensi)
  ) {
    throw AppError.validationError("Input absensi tidak valid", {
      field: "status",
      reason: `status harus salah satu dari: ${STATUS_ABSENSI_VALID.join(", ")}`,
    });
  }

  if (
    waktuMasuk !== undefined &&
    waktuMasuk !== null &&
    typeof waktuMasuk !== "string"
  ) {
    throw AppError.validationError("Input absensi tidak valid", {
      field: "waktuMasuk",
      reason: "waktuMasuk harus berupa teks atau null",
    });
  }

  if (keterangan !== undefined && keterangan !== null) {
    if (typeof keterangan !== "string") {
      throw AppError.validationError("Input absensi tidak valid", {
        field: "keterangan",
        reason: "keterangan harus berupa teks atau null",
      });
    }

    if (keterangan.trim().length > MAX_KETERANGAN_LENGTH) {
      throw AppError.validationError(
        `Keterangan absensi maksimal ${MAX_KETERANGAN_LENGTH} karakter`,
        {
          field: "keterangan",
          maxLength: MAX_KETERANGAN_LENGTH,
          actualLength: keterangan.trim().length,
        }
      );
    }
  }

  return {
    anggotaId,
    tanggal: new Date(tanggal),
    waktuMasuk,
    status: status as StatusAbsensi,
    keterangan:
      typeof keterangan === "string" ? keterangan.trim() : keterangan,
  };
}

/**
 * Memvalidasi body request untuk pembaruan parsial data absensi (PATCH).
 */
export function validasiInputPatchAbsensi(
  body: unknown
): ParsedPatchAbsensiInput {
  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body) ||
    Object.keys(body).length === 0
  ) {
    throw AppError.validationError("Data perubahan absensi tidak valid", {
      reason: "Minimal satu field perubahan harus dikirimkan",
    });
  }

  const { anggotaId, tanggal, waktuMasuk, status, keterangan } = body as {
    anggotaId?: unknown;
    tanggal?: unknown;
    waktuMasuk?: unknown;
    status?: unknown;
    keterangan?: unknown;
  };

  if (
    anggotaId !== undefined &&
    (typeof anggotaId !== "number" ||
      !Number.isInteger(anggotaId) ||
      anggotaId <= 0)
  ) {
    throw AppError.validationError("Data perubahan absensi tidak valid", {
      field: "anggotaId",
      reason: "anggotaId harus berupa bilangan bulat positif",
    });
  }

  if (
    tanggal !== undefined &&
    (typeof tanggal !== "string" || isNaN(Date.parse(tanggal)))
  ) {
    throw AppError.validationError("Data perubahan absensi tidak valid", {
      field: "tanggal",
      reason: "tanggal harus berupa format tanggal yang valid",
    });
  }

  if (
    status !== undefined &&
    (typeof status !== "string" ||
      !STATUS_ABSENSI_VALID.includes(status as StatusAbsensi))
  ) {
    throw AppError.validationError("Data perubahan absensi tidak valid", {
      field: "status",
      reason: `status harus salah satu dari: ${STATUS_ABSENSI_VALID.join(", ")}`,
    });
  }

  if (
    waktuMasuk !== undefined &&
    waktuMasuk !== null &&
    typeof waktuMasuk !== "string"
  ) {
    throw AppError.validationError("Data perubahan absensi tidak valid", {
      field: "waktuMasuk",
      reason: "waktuMasuk harus berupa teks atau null",
    });
  }

  if (keterangan !== undefined && keterangan !== null) {
    if (typeof keterangan !== "string") {
      throw AppError.validationError("Data perubahan absensi tidak valid", {
        field: "keterangan",
        reason: "keterangan harus berupa teks atau null",
      });
    }

    if (keterangan.trim().length > MAX_KETERANGAN_LENGTH) {
      throw AppError.validationError(
        `Keterangan absensi maksimal ${MAX_KETERANGAN_LENGTH} karakter`,
        {
          field: "keterangan",
          maxLength: MAX_KETERANGAN_LENGTH,
          actualLength: keterangan.trim().length,
        }
      );
    }
  }

  return {
    ...(anggotaId !== undefined && { anggotaId }),
    ...(tanggal !== undefined && { tanggal: new Date(tanggal) }),
    ...(waktuMasuk !== undefined && { waktuMasuk }),
    ...(status !== undefined && { status: status as StatusAbsensi }),
    ...(keterangan !== undefined && {
      keterangan: typeof keterangan === "string" ? keterangan.trim() : keterangan,
    }),
  };
}
