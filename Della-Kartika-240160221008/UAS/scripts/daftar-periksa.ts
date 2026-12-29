/**
 * Final Project UAS — Daftar periksa verifikasi final project.
 * Menguji kontrak wajib: liveness (/health), readiness (/ready),
 * proteksi JWT (401 tanpa token), daftar resource terautentikasi (/api/absensi),
 * bentuk error 404 (/api/absensi/999999), dan korelasi request (X-Request-Id).
 *
 * Cara menjalankan:
 *   node scripts/daftar-periksa.ts http://localhost:3015
 */

import process from "node:process";

const alamatDasar = process.argv[2] ?? "http://localhost:3015";
const emailUji = process.env.CHECK_EMAIL ?? "admin@si-va.local";
const passwordUji = process.env.CHECK_PASSWORD ?? "AdminAbsensi123!";

type Butir = {
  nama: string;
  lulus: boolean;
  keterangan: string;
};

const ambil = async (path: string, init: RequestInit = {}): Promise<Response> =>
  fetch(`${alamatDasar}${path}`, { ...init, signal: AbortSignal.timeout(5_000) });

const bacaObjek = async (response: Response): Promise<Record<string, unknown>> => {
  const data: unknown = await response.json();
  if (data === null || typeof data !== "object" || Array.isArray(data)) {
    throw new Error("Body bukan objek JSON");
  }
  return data as Record<string, unknown>;
};

const periksa = async (nama: string, langkah: () => Promise<string>): Promise<Butir> => {
  try {
    const keterangan = await langkah();
    return { nama, lulus: true, keterangan };
  } catch (galat) {
    const pesan = galat instanceof Error ? galat.message : "kegagalan tidak dikenal";
    return { nama, lulus: false, keterangan: pesan };
  }
};

const butir: Butir[] = [];
let token = "";

butir.push(
  await periksa("GET /health", async () => {
    const response = await ambil("/health");
    const body = await bacaObjek(response);
    if (response.status !== 200) throw new Error(`status ${response.status}, seharusnya 200`);
    if (body.success !== true) throw new Error("properti success bukan true");
    return "status 200 dan success true";
  })
);

butir.push(
  await periksa("GET /ready", async () => {
    const response = await ambil("/ready");
    const body = await bacaObjek(response);
    const data = body.data;
    if (response.status !== 200) throw new Error(`status ${response.status}, seharusnya 200`);
    if (typeof data !== "object" || data === null) throw new Error("data kesiapan tidak ada");
    return "instance menyatakan siap menerima trafik";
  })
);

butir.push(
  await periksa("GET /api/absensi (no token)", async () => {
    const response = await ambil("/api/absensi");
    const body = await bacaObjek(response);
    if (response.status !== 401) throw new Error(`status ${response.status}, seharusnya 401`);
    if (body.code !== "UNAUTHORIZED") throw new Error(`code ${String(body.code)}, seharusnya UNAUTHORIZED`);
    return "endpoint terproteksi menolak akses tanpa token (401 UNAUTHORIZED)";
  })
);

butir.push(
  await periksa("POST /api/auth/login", async () => {
    const response = await ambil("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: emailUji, password: passwordUji }),
    });
    const body = await bacaObjek(response);
    if (response.status !== 200) throw new Error(`status ${response.status}, seharusnya 200`);
    const data = body.data as Record<string, unknown> | undefined;
    if (!data || typeof data.token !== "string" || data.token.length === 0) {
      throw new Error("token JWT tidak ditemukan pada response login");
    }
    token = data.token;
    return "login berhasil dan JWT Bearer token diterbitkan";
  })
);

butir.push(
  await periksa("GET /api/absensi", async () => {
    const response = await ambil("/api/absensi", {
      headers: { Authorization: `Bearer ${token}` },
    });
    const body = await bacaObjek(response);
    if (response.status !== 200) throw new Error(`status ${response.status}, seharusnya 200`);
    if (!Array.isArray(body.data) && (typeof body.data !== "object" || body.data === null)) {
      throw new Error("data bukan larik atau objek");
    }
    return "daftar resource absensi dapat dibaca dengan JWT valid";
  })
);

butir.push(
  await periksa("GET /api/absensi/999999", async () => {
    const response = await ambil("/api/absensi/999999", {
      headers: { Authorization: `Bearer ${token}` },
    });
    const body = await bacaObjek(response);
    if (response.status !== 404) throw new Error(`status ${response.status}, seharusnya 404`);
    const kode = typeof body.code === "string" ? body.code : "(tidak ada)";
    if (kode !== "NOT_FOUND") throw new Error(`code ${kode}, seharusnya NOT_FOUND`);
    return "resource yang tidak ada memakai 404 dan kode NOT_FOUND";
  })
);

butir.push(
  await periksa("GET /tidak-ada", async () => {
    const response = await ambil("/tidak-ada");
    const body = await bacaObjek(response);
    const header = response.headers.get("x-request-id");
    if (response.status !== 404) throw new Error(`status ${response.status}, seharusnya 404`);
    if (typeof header !== "string" || header.length === 0) {
      throw new Error("header X-Request-Id tidak tersedia");
    }
    if (typeof body.requestId !== "string" || body.requestId !== header) {
      throw new Error("requestId pada body tidak sama dengan header X-Request-Id");
    }
    return "endpoint asing ditangani dan requestId dapat dilacak";
  })
);

for (const item of butir) {
  const tanda = item.lulus ? "LULUS" : "GAGAL";
  process.stdout.write(`${tanda.padEnd(5)} ${item.nama.padEnd(28)} ${item.keterangan}\n`);
}

const gagal = butir.filter((item) => !item.lulus).length;
process.stdout.write(`\n${butir.length - gagal} lulus, ${gagal} gagal dari ${butir.length} pemeriksaan\n`);
process.exitCode = gagal === 0 ? 0 : 1;
