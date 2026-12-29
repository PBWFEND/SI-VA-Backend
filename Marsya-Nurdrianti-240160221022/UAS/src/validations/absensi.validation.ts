import { validationError } from "../errors/app-error.ts";

export type StatusSesi = "DRAFT" | "OPEN" | "CLOSED";
export type StatusAbsensi = "HADIR" | "IZIN" | "SAKIT" | "ALPA";

export const VALID_STATUS_SESI: readonly StatusSesi[] = ["DRAFT", "OPEN", "CLOSED"];
export const VALID_STATUS_ABSENSI: readonly StatusAbsensi[] = ["HADIR", "IZIN", "SAKIT", "ALPA"];

export interface CreateSesiDTO {
  judul: string;
  deskripsi?: string | null;
  tanggal: Date;
  waktuMulai: Date;
  waktuSelesai: Date;
  status: StatusSesi;
}

export interface UpdateSesiDTO {
  judul?: string;
  deskripsi?: string | null;
  tanggal?: Date;
  waktuMulai?: Date;
  waktuSelesai?: Date;
  status?: StatusSesi;
}

export interface CreateAbsensiDTO {
  sesiAbsensiId: number;
  status: StatusAbsensi;
  keterangan?: string | null;
}

export interface UpdateAbsensiDTO {
  status?: StatusAbsensi;
  keterangan?: string | null;
}

function ensureObject(body: unknown): Record<string, unknown> {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw validationError("Request body harus berupa objek JSON yang valid");
  }
  return body as Record<string, unknown>;
}

function parseDateField(value: unknown, fieldName: string): Date {
  if (typeof value !== "string" || value.trim() === "") {
    throw validationError(`Field '${fieldName}' wajib berupa string tanggal/waktu ISO yang valid`, {
      field: fieldName,
    });
  }
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    throw validationError(`Field '${fieldName}' bukan tanggal/waktu yang valid`, {
      field: fieldName,
    });
  }
  return parsed;
}

export function parsePositiveId(raw: unknown, label = "ID"): number {
  if (typeof raw !== "string" || raw.trim() === "" || !/^\d+$/.test(raw.trim())) {
    throw validationError(`${label} harus berupa bilangan bulat positif`, { field: "id" });
  }
  const value = Number(raw.trim());
  if (!Number.isSafeInteger(value) || value <= 0) {
    throw validationError(`${label} harus berupa bilangan bulat positif`, { field: "id" });
  }
  return value;
}

export function validateCreateSesi(body: unknown): CreateSesiDTO {
  const data = ensureObject(body);
  const allowedKeys = new Set(["judul", "deskripsi", "tanggal", "waktuMulai", "waktuSelesai", "status"]);
  const unknownKeys = Object.keys(data).filter((key) => !allowedKeys.has(key));
  if (unknownKeys.length > 0) {
    throw validationError(`Field tidak dikenal: ${unknownKeys.join(", ")}`, {
      unknownFields: unknownKeys,
    });
  }

  const { judul, deskripsi, tanggal, waktuMulai, waktuSelesai, status } = data;
  if (typeof judul !== "string" || judul.trim().length < 3 || judul.trim().length > 150) {
    throw validationError("Field 'judul' wajib berupa string 3-150 karakter", { field: "judul" });
  }
  if (deskripsi !== undefined && deskripsi !== null && typeof deskripsi !== "string") {
    throw validationError("Field 'deskripsi' harus berupa string atau null", { field: "deskripsi" });
  }

  const tanggalDate = parseDateField(tanggal, "tanggal");
  const mulaiDate = parseDateField(waktuMulai, "waktuMulai");
  const selesaiDate = parseDateField(waktuSelesai, "waktuSelesai");

  if (selesaiDate.getTime() <= mulaiDate.getTime()) {
    throw validationError("waktuSelesai harus lebih besar dari waktuMulai", {
      field: "waktuSelesai",
    });
  }

  const statusVal = status === undefined ? "DRAFT" : status;
  if (typeof statusVal !== "string" || !(VALID_STATUS_SESI as readonly string[]).includes(statusVal)) {
    throw validationError(`Field 'status' wajib salah satu dari: ${VALID_STATUS_SESI.join(", ")}`, {
      field: "status",
    });
  }

  return {
    judul: judul.trim(),
    deskripsi: typeof deskripsi === "string" ? deskripsi.trim() || null : null,
    tanggal: tanggalDate,
    waktuMulai: mulaiDate,
    waktuSelesai: selesaiDate,
    status: statusVal as StatusSesi,
  };
}

export function validateUpdateSesi(body: unknown): UpdateSesiDTO {
  const data = ensureObject(body);
  const keys = Object.keys(data);
  if (keys.length === 0) {
    throw validationError("Request body tidak boleh kosong");
  }

  const allowedKeys = new Set(["judul", "deskripsi", "tanggal", "waktuMulai", "waktuSelesai", "status"]);
  const unknownKeys = keys.filter((key) => !allowedKeys.has(key));
  if (unknownKeys.length > 0) {
    throw validationError(`Field tidak dikenal: ${unknownKeys.join(", ")}`, {
      unknownFields: unknownKeys,
    });
  }

  const payload: UpdateSesiDTO = {};
  if ("judul" in data) {
    if (typeof data["judul"] !== "string" || data["judul"].trim().length < 3 || data["judul"].trim().length > 150) {
      throw validationError("Field 'judul' wajib berupa string 3-150 karakter", { field: "judul" });
    }
    payload.judul = data["judul"].trim();
  }
  if ("deskripsi" in data) {
    if (data["deskripsi"] !== null && typeof data["deskripsi"] !== "string") {
      throw validationError("Field 'deskripsi' harus berupa string atau null", { field: "deskripsi" });
    }
    payload.deskripsi = typeof data["deskripsi"] === "string" ? data["deskripsi"].trim() || null : null;
  }
  if ("tanggal" in data) {
    payload.tanggal = parseDateField(data["tanggal"], "tanggal");
  }
  if ("waktuMulai" in data) {
    payload.waktuMulai = parseDateField(data["waktuMulai"], "waktuMulai");
  }
  if ("waktuSelesai" in data) {
    payload.waktuSelesai = parseDateField(data["waktuSelesai"], "waktuSelesai");
  }
  if ("status" in data) {
    if (typeof data["status"] !== "string" || !(VALID_STATUS_SESI as readonly string[]).includes(data["status"])) {
      throw validationError(`Field 'status' wajib salah satu dari: ${VALID_STATUS_SESI.join(", ")}`, {
        field: "status",
      });
    }
    payload.status = data["status"] as StatusSesi;
  }

  return payload;
}

export function validateCreateAbsensi(body: unknown): CreateAbsensiDTO {
  const data = ensureObject(body);

  // Mahasiswa tidak boleh menyamar dengan mengirim userId atau nim orang lain
  if ("userId" in data || "nim" in data) {
    throw validationError("Identitas pencatat diambil dari JWT; field userId/nim tidak diizinkan", {
      forbiddenFields: ["userId", "nim"].filter((f) => f in data),
    });
  }

  const allowedKeys = new Set(["sesiAbsensiId", "status", "keterangan"]);
  const unknownKeys = Object.keys(data).filter((key) => !allowedKeys.has(key));
  if (unknownKeys.length > 0) {
    throw validationError(`Field tidak dikenal: ${unknownKeys.join(", ")}`, {
      unknownFields: unknownKeys,
    });
  }

  const { sesiAbsensiId, status, keterangan } = data;
  if (typeof sesiAbsensiId !== "number" || !Number.isSafeInteger(sesiAbsensiId) || sesiAbsensiId <= 0) {
    throw validationError("Field 'sesiAbsensiId' wajib berupa bilangan bulat positif", {
      field: "sesiAbsensiId",
    });
  }

  const statusVal = status === undefined ? "HADIR" : status;
  if (typeof statusVal !== "string" || !(VALID_STATUS_ABSENSI as readonly string[]).includes(statusVal)) {
    throw validationError(`Field 'status' wajib salah satu dari: ${VALID_STATUS_ABSENSI.join(", ")}`, {
      field: "status",
    });
  }

  if (keterangan !== undefined && keterangan !== null && typeof keterangan !== "string") {
    throw validationError("Field 'keterangan' harus berupa string atau null", {
      field: "keterangan",
    });
  }

  return {
    sesiAbsensiId,
    status: statusVal as StatusAbsensi,
    keterangan: typeof keterangan === "string" ? keterangan.trim() || null : null,
  };
}

export function validateUpdateAbsensi(body: unknown): UpdateAbsensiDTO {
  const data = ensureObject(body);
  const keys = Object.keys(data);
  if (keys.length === 0) {
    throw validationError("Request body tidak boleh kosong");
  }

  const allowedKeys = new Set(["status", "keterangan"]);
  const unknownKeys = keys.filter((key) => !allowedKeys.has(key));
  if (unknownKeys.length > 0) {
    throw validationError(`Field tidak dikenal: ${unknownKeys.join(", ")}`, {
      unknownFields: unknownKeys,
    });
  }

  const payload: UpdateAbsensiDTO = {};
  if ("status" in data) {
    if (
      typeof data["status"] !== "string" ||
      !(VALID_STATUS_ABSENSI as readonly string[]).includes(data["status"])
    ) {
      throw validationError(`Field 'status' wajib salah satu dari: ${VALID_STATUS_ABSENSI.join(", ")}`, {
        field: "status",
      });
    }
    payload.status = data["status"] as StatusAbsensi;
  }
  if ("keterangan" in data) {
    if (data["keterangan"] !== null && typeof data["keterangan"] !== "string") {
      throw validationError("Field 'keterangan' harus berupa string atau null", {
        field: "keterangan",
      });
    }
    payload.keterangan = typeof data["keterangan"] === "string" ? data["keterangan"].trim() || null : null;
  }

  return payload;
}
