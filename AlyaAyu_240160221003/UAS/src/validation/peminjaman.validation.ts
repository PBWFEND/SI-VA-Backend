import { validationError } from "../errors/app-error.ts";

export type DetailPeminjamanInput = {
  bukuId: number;
  jumlah: number;
};

export type CreatePeminjamanInput = {
  anggotaId: number;
  tanggalPinjam: Date;
  tanggalJatuhTempo: Date;
  catatan?: string;
  detail: DetailPeminjamanInput[];
};

export type PengembalianInput = {
  tanggalKembali: Date;
  catatan?: string;
  detail?: DetailPeminjamanInput[];
};

export type StatusPeminjamanNilai = "DIPINJAM" | "SEBAGIAN_DIKEMBALIKAN" | "SELESAI";

export type FilterPeminjaman = {
  status?: StatusPeminjamanNilai;
  anggotaId?: number;
};

const STATUS_SAH = new Set<StatusPeminjamanNilai>(["DIPINJAM", "SEBAGIAN_DIKEMBALIKAN", "SELESAI"]);

const bacaIdPositif = (nilai: unknown, label: string): number => {
  if (typeof nilai === "string" && /^\d+$/.test(nilai)) {
    const angka = Number(nilai);
    if (Number.isSafeInteger(angka) && angka > 0) return angka;
  }
  throw validationError([`${label} harus berupa bilangan bulat positif`]);
};

export const bacaIdPeminjaman = (idMentah: unknown): number =>
  bacaIdPositif(idMentah, "Parameter ID peminjaman");

const parseTanggal = (nilai: unknown, namaField: string, errors: string[]): Date | undefined => {
  if (typeof nilai !== "string" || nilai.trim() === "") {
    errors.push(`Field '${namaField}' harus berupa string tanggal ISO yang valid`);
    return undefined;
  }
  const waktu = Date.parse(nilai.trim());
  if (Number.isNaN(waktu)) {
    errors.push(`Field '${namaField}' harus berupa string tanggal yang valid`);
    return undefined;
  }
  return new Date(waktu);
};

const validasiDaftarDetail = (
  mentah: unknown,
  namaField: string,
  errors: string[],
): DetailPeminjamanInput[] => {
  if (!Array.isArray(mentah) || mentah.length === 0) {
    errors.push(`Field '${namaField}' wajib berupa array minimal berisi 1 buku`);
    return [];
  }

  const hasil: DetailPeminjamanInput[] = [];
  const bukuSudahAda = new Set<number>();

  for (let idx = 0; idx < mentah.length; idx += 1) {
    const item = mentah[idx];
    if (typeof item !== "object" || item === null || Array.isArray(item)) {
      errors.push(`${namaField}[${idx}] harus berupa objek JSON`);
      continue;
    }

    const rec = item as Record<string, unknown>;
    const kunci = Object.keys(rec);
    const asing = kunci.find((k) => k !== "bukuId" && k !== "jumlah");
    if (asing) {
      errors.push(`Field '${asing}' pada ${namaField}[${idx}] tidak diizinkan`);
      continue;
    }

    const bukuId = rec.bukuId;
    const jumlah = rec.jumlah;
    let itemValid = true;

    if (typeof bukuId !== "number" || !Number.isSafeInteger(bukuId) || bukuId <= 0) {
      errors.push(`${namaField}[${idx}].bukuId harus berupa bilangan bulat positif`);
      itemValid = false;
    } else if (bukuSudahAda.has(bukuId)) {
      errors.push(`Daftar ${namaField} tidak boleh memuat bukuId ${bukuId} secara ganda`);
      itemValid = false;
    }

    if (typeof jumlah !== "number" || !Number.isSafeInteger(jumlah) || jumlah <= 0 || jumlah > 2_147_483_647) {
      errors.push(`${namaField}[${idx}].jumlah harus berupa bilangan bulat lebih dari 0`);
      itemValid = false;
    }

    if (itemValid && typeof bukuId === "number" && typeof jumlah === "number") {
      bukuSudahAda.add(bukuId);
      hasil.push({ bukuId, jumlah });
    }
  }

  return hasil;
};

export const validasiQueryPeminjaman = (query: Record<string, unknown>): FilterPeminjaman => {
  const errors: string[] = [];
  const hasil: FilterPeminjaman = {};

  if (query.status !== undefined) {
    if (typeof query.status !== "string" || !STATUS_SAH.has(query.status as StatusPeminjamanNilai)) {
      errors.push("Query 'status' harus salah satu dari DIPINJAM, SEBAGIAN_DIKEMBALIKAN, atau SELESAI");
    } else {
      hasil.status = query.status as StatusPeminjamanNilai;
    }
  }

  if (query.anggotaId !== undefined) {
    if (typeof query.anggotaId !== "string" || !/^\d+$/.test(query.anggotaId) || Number(query.anggotaId) <= 0) {
      errors.push("Query 'anggotaId' harus berupa bilangan bulat positif");
    } else {
      hasil.anggotaId = Number(query.anggotaId);
    }
  }

  if (errors.length > 0) {
    throw validationError(errors, "Validasi query peminjaman gagal");
  }
  return hasil;
};

export const validasiCreatePeminjaman = (body: unknown): CreatePeminjamanInput => {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw validationError(["Request body harus berupa objek JSON yang valid"]);
  }

  const record = body as Record<string, unknown>;
  if (Object.hasOwn(record, "penggunaId")) {
    throw validationError(["Field 'penggunaId' tidak diizinkan; identitas pencatat diambil dari token JWT"]);
  }

  const diizinkan = ["anggotaId", "tanggalPinjam", "tanggalJatuhTempo", "catatan", "detail"];
  const asing = Object.keys(record).find((k) => !diizinkan.includes(k));
  if (asing) {
    throw validationError([`Field '${asing}' tidak diizinkan`]);
  }

  const errors: string[] = [];
  const anggotaId = record.anggotaId;
  if (typeof anggotaId !== "number" || !Number.isSafeInteger(anggotaId) || anggotaId <= 0) {
    errors.push("Field 'anggotaId' wajib berupa bilangan bulat positif");
  }

  let tanggalPinjam = new Date();
  if (Object.hasOwn(record, "tanggalPinjam") && record.tanggalPinjam !== undefined) {
    const parsed = parseTanggal(record.tanggalPinjam, "tanggalPinjam", errors);
    if (parsed) tanggalPinjam = parsed;
  }

  let tanggalJatuhTempo: Date | undefined;
  if (!Object.hasOwn(record, "tanggalJatuhTempo")) {
    errors.push("Field 'tanggalJatuhTempo' wajib diisi");
  } else {
    tanggalJatuhTempo = parseTanggal(record.tanggalJatuhTempo, "tanggalJatuhTempo", errors);
  }

  if (tanggalJatuhTempo && tanggalJatuhTempo.getTime() < tanggalPinjam.getTime()) {
    errors.push("Field 'tanggalJatuhTempo' tidak boleh lebih awal dari 'tanggalPinjam'");
  }

  let catatan: string | undefined;
  if (Object.hasOwn(record, "catatan") && record.catatan !== undefined) {
    if (typeof record.catatan !== "string") {
      errors.push("Field 'catatan' harus berupa teks");
    } else if (record.catatan.trim().length > 255) {
      errors.push("Field 'catatan' maksimal 255 karakter");
    } else if (record.catatan.trim() !== "") {
      catatan = record.catatan.trim();
    }
  }

  const detail = validasiDaftarDetail(record.detail, "detail", errors);

  if (errors.length > 0 || typeof anggotaId !== "number" || !tanggalJatuhTempo) {
    throw validationError(errors);
  }

  return {
    anggotaId,
    tanggalPinjam,
    tanggalJatuhTempo,
    ...(catatan !== undefined ? { catatan } : {}),
    detail,
  };
};

export const validasiPengembalian = (body: unknown): PengembalianInput => {
  if (body === undefined) {
    return { tanggalKembali: new Date() };
  }
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw validationError(["Request body harus berupa objek JSON yang valid"]);
  }

  const record = body as Record<string, unknown>;
  if (Object.hasOwn(record, "penggunaId")) {
    throw validationError(["Field 'penggunaId' tidak diizinkan; identitas petugas diambil dari token JWT"]);
  }

  const diizinkan = ["tanggalKembali", "catatan", "detail"];
  const asing = Object.keys(record).find((k) => !diizinkan.includes(k));
  if (asing) {
    throw validationError([`Field '${asing}' tidak diizinkan`]);
  }

  const errors: string[] = [];
  let tanggalKembali = new Date();
  if (Object.hasOwn(record, "tanggalKembali") && record.tanggalKembali !== undefined) {
    const parsed = parseTanggal(record.tanggalKembali, "tanggalKembali", errors);
    if (parsed) tanggalKembali = parsed;
  }

  let catatan: string | undefined;
  if (Object.hasOwn(record, "catatan") && record.catatan !== undefined) {
    if (typeof record.catatan !== "string") {
      errors.push("Field 'catatan' harus berupa teks");
    } else if (record.catatan.trim().length > 255) {
      errors.push("Field 'catatan' maksimal 255 karakter");
    } else if (record.catatan.trim() !== "") {
      catatan = record.catatan.trim();
    }
  }

  let detail: DetailPeminjamanInput[] | undefined;
  if (Object.hasOwn(record, "detail") && record.detail !== undefined) {
    detail = validasiDaftarDetail(record.detail, "detail", errors);
  }

  if (errors.length > 0) {
    throw validationError(errors);
  }

  return {
    tanggalKembali,
    ...(catatan !== undefined ? { catatan } : {}),
    ...(detail !== undefined ? { detail } : {}),
  };
};
