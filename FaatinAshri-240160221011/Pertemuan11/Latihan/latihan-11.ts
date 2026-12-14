/**
 * Latihan Individu Pertemuan 11 — Keamanan Backend dan API
 * Studi kasus: Sistem Informasi Perpustakaan
 *
 * Modul latihan mandiri untuk menguji aturan keamanan endpoint POST /api/buku.
 * Logika middleware ini disimulasikan agar dapat diuji tanpa menjalankan server.
 * Integrasi Express sesungguhnya dijelaskan pada README.
 */

export interface BukuInput {
  judul: string;
  penulis: string;
  stok: number;
}

export interface HasilValidasi {
  valid: boolean;
  errors: string[];
  data?: BukuInput;
}

export interface KonteksRequest {
  ip: string;
  headers: Record<string, string | undefined>;
  body?: unknown;
}

export interface KonteksResponse {
  status: number;
  headers: Record<string, string>;
  body: Record<string, unknown>;
}

/** Header representatif yang digunakan untuk memeriksa konfigurasi Helmet. */
export const SECURITY_HEADERS: Record<string, string> = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "SAMEORIGIN",
  "Content-Security-Policy": "default-src 'self'",
};

/** Origin yang diizinkan, disesuaikan dengan contoh konfigurasi project dosen. */
export const ALLOWED_ORIGINS = [
  "http://localhost:5173",
  "http://localhost:3000",
];

export function periksaOrigin(origin?: string): { allowed: boolean; header?: string } {
  if (!origin) return { allowed: true };
  const normalized = origin.trim();
  return ALLOWED_ORIGINS.includes(normalized)
    ? { allowed: true, header: normalized }
    : { allowed: false };
}

/** Fixed-window limiter per IP; dipasang khusus untuk POST /api/buku. */
export class RateLimiter {
  private requests = new Map<string, { count: number; resetAt: number }>();
  private readonly windowMs: number;
  private readonly maxRequests: number;

  constructor(windowMs: number, maxRequests: number) {
    this.windowMs = windowMs;
    this.maxRequests = maxRequests;
  }

  check(ip: string, now = Date.now()): {
    allowed: boolean;
    remaining: number;
    retryAfterSeconds?: number;
  } {
    let entry = this.requests.get(ip);

    if (!entry || now >= entry.resetAt) {
      entry = { count: 0, resetAt: now + this.windowMs };
      this.requests.set(ip, entry);
    }

    if (entry.count >= this.maxRequests) {
      return {
        allowed: false,
        remaining: 0,
        retryAfterSeconds: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
      };
    }

    entry.count += 1;
    return { allowed: true, remaining: this.maxRequests - entry.count };
  }

  reset(): void {
    this.requests.clear();
  }
}

/** Maksimal 3 request dalam 10 detik untuk satu IP pada POST /api/buku. */
export const strictPostBukuLimiter = new RateLimiter(10_000, 3);

export function validasiBuku(body: unknown): HasilValidasi {
  const errors: string[] = [];
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return { valid: false, errors: ["Body harus berupa object JSON"] };
  }

  const record = body as Record<string, unknown>;
  const judul = typeof record.judul === "string" ? record.judul.trim() : undefined;
  const penulis = typeof record.penulis === "string" ? record.penulis.trim() : undefined;
  const stok = record.stok;

  if (!judul) {
    errors.push("judul wajib diisi");
  } else if (judul.length < 3) {
    errors.push("Panjang 'judul' terlalu pendek, minimal 3 karakter");
  } else if (judul.length > 100) {
    errors.push("judul maksimal 100 karakter");
  }

  if (!penulis) {
    errors.push("penulis wajib diisi");
  } else if (penulis.length > 80) {
    errors.push("penulis maksimal 80 karakter");
  }

  if (typeof stok !== "number" || !Number.isSafeInteger(stok) || stok < 0 || stok > 2_147_483_647) {
    errors.push("stok harus berupa bilangan bulat non-negatif");
  }

  if (errors.length > 0 || judul === undefined || penulis === undefined || typeof stok !== "number") {
    return { valid: false, errors };
  }

  return { valid: true, errors: [], data: { judul, penulis, stok } };
}

/**
 * Data contoh untuk demonstrasi pencarian literal. Pada aplikasi nyata,
 * gunakan Prisma Client seperti prisma.buku.findMany({ where: { judul: { contains: q } } }).
 */
const DATA_BUKU = [
  { id: 1, judul: "Bumi Manusia", penulis: "Pramoedya Ananta Toer", stok: 10 },
  { id: 2, judul: "Laskar Pelangi", penulis: "Andrea Hirata", stok: 8 },
];

export function cariBukuTerparameterisasi(query: string) {
  return DATA_BUKU.filter((buku) => buku.judul.toLowerCase().includes(query.toLowerCase()));
}

/** Handler simulasi POST /api/buku untuk pengujian otomatis. */
export function postBukuAman(req: KonteksRequest): KonteksResponse {
  const headers: Record<string, string> = { ...SECURITY_HEADERS };
  const origin = req.headers.origin ?? req.headers.Origin;
  const cors = periksaOrigin(origin);
  if (cors.header) headers["Access-Control-Allow-Origin"] = cors.header;

  const rate = strictPostBukuLimiter.check(req.ip);
  if (!rate.allowed) {
    const retry = rate.retryAfterSeconds ?? 10;
    headers["Retry-After"] = String(retry);
    return {
      status: 429,
      headers,
      body: {
        success: false,
        message: "Terlalu banyak permintaan pembuatan buku. Silakan coba lagi nanti.",
        retryAfterSeconds: retry,
      },
    };
  }

  const validation = validasiBuku(req.body);
  if (!validation.valid || !validation.data) {
    return {
      status: 400,
      headers,
      body: { success: false, message: "Validasi data buku gagal", errors: validation.errors },
    };
  }

  return {
    status: 201,
    headers,
    body: { success: true, message: "Data buku berhasil divalidasi", data: validation.data },
  };
}
