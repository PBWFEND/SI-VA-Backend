/**
 * Pertemuan 16 — Daftar periksa verifikasi final project.
 * Tujuan: memeriksa kesiapan backend sebelum push final dengan menguji kontrak
 *         dasar yang harus dimiliki setiap final project: liveness, readiness,
 *         daftar resource, bentuk error 404, dan korelasi request.
 * Cara menjalankan:
 *   node daftar-periksa.ts http://localhost:3015
 *   (Node.js 22.12-22.17: tambahkan --experimental-strip-types)
 * Contoh pengujian: server yang berjalan pada port 3015 menghasilkan seluruh
 *                   baris berstatus LULUS dan exit code 0; server yang tidak
 *                   berjalan menghasilkan GAGAL dan exit code 1.
 *
 * Catatan: butir pemeriksaan mengikuti kontrak contoh Pertemuan 15 (`/health`,
 * `/ready`, `/api/buku`, `code` pada body error, dan `X-Request-Id`). Sesuaikan
 * nama path dan field dengan kontrak final project Anda sebelum dipakai.
 */

// Impor eksplisit menandai berkas sebagai ESM sehingga top-level await pada
// pemeriksaan di bawah dapat dijalankan tanpa pembungkus fungsi async.
import process from "node:process";

/** Alamat dasar server; argumen pertama atau nilai bawaan port Pertemuan 15. */
const alamatDasar = process.argv[2] ?? "http://localhost:3015";

/** Satu butir pemeriksaan yang ditampilkan pada ringkasan akhir. */
type Butir = {
  nama: string;
  lulus: boolean;
  keterangan: string;
};

/**
 * Request dibungkus satu fungsi agar setiap pemeriksaan memakai batas waktu yang
 * sama. Tanpa batas waktu, server yang tidak merespons dapat membuat verifikasi
 * berhenti tanpa pesan yang dapat ditafsirkan.
 */
const ambil = async (path: string): Promise<Response> =>
  fetch(`${alamatDasar}${path}`, { signal: AbortSignal.timeout(5_000) });

/** Membaca JSON dan memastikan hasilnya objek, bukan larik atau null. */
const bacaObjek = async (response: Response): Promise<Record<string, unknown>> => {
  const data: unknown = await response.json();
  if (data === null || typeof data !== "object" || Array.isArray(data)) {
    throw new Error("Body bukan objek JSON");
  }
  return data as Record<string, unknown>;
};

/**
 * Setiap pemeriksaan mengembalikan butir, bukan melempar error. Dengan begitu,
 * satu endpoint yang gagal tidak menghentikan pemeriksaan berikutnya sehingga
 * mahasiswa melihat seluruh masalah sebelum memperbaiki project.
 */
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

butir.push(await periksa("GET /health", async () => {
  const response = await ambil("/health");
  const body = await bacaObjek(response);
  if (response.status !== 200) throw new Error(`status ${response.status}, seharusnya 200`);
  if (body.success !== true) throw new Error("properti success bukan true");
  return "status 200 dan success true";
}));

butir.push(await periksa("GET /ready", async () => {
  const response = await ambil("/ready");
  const body = await bacaObjek(response);
  const data = body.data;
  if (response.status !== 200) throw new Error(`status ${response.status}, seharusnya 200`);
  if (typeof data !== "object" || data === null) throw new Error("data kesiapan tidak ada");
  return "instance menyatakan siap menerima trafik";
}));

butir.push(await periksa("GET /api/buku", async () => {
  const response = await ambil("/api/buku");
  const body = await bacaObjek(response);
  if (response.status !== 200) throw new Error(`status ${response.status}, seharusnya 200`);
  if (!Array.isArray(body.data) && typeof body.data !== "object") {
    throw new Error("data bukan larik atau objek");
  }
  return "daftar resource dapat dibaca";
}));

butir.push(await periksa("GET /api/buku/999999", async () => {
  const response = await ambil("/api/buku/999999");
  const body = await bacaObjek(response);
  if (response.status !== 404) throw new Error(`status ${response.status}, seharusnya 404`);
  // Kode error dibaca setelah tipe dipastikan string; nilai unknown tidak
  // dikonversi paksa agar pesan kegagalan tetap dapat dibaca tanpa mengubah data.
  const kode = typeof body.code === "string" ? body.code : "(tidak ada)";
  if (kode !== "NOT_FOUND") throw new Error(`code ${kode}, seharusnya NOT_FOUND`);
  return "resource yang tidak ada memakai 404 dan kode NOT_FOUND";
}));

butir.push(await periksa("GET /tidak-ada", async () => {
  const response = await ambil("/tidak-ada");
  const body = await bacaObjek(response);
  const header = response.headers.get("x-request-id");
  if (response.status !== 404) throw new Error(`status ${response.status}, seharusnya 404`);
  if (typeof body.requestId !== "string" || body.requestId !== header) {
    throw new Error("requestId pada body tidak sama dengan header X-Request-Id");
  }
  return "endpoint asing ditangani dan requestId dapat dilacak";
}));

/** Ringkasan ditulis berurutan agar mudah diperiksa sebelum push final. */
for (const item of butir) {
  const tanda = item.lulus ? "LULUS" : "GAGAL";
  process.stdout.write(`${tanda.padEnd(5)} ${item.nama.padEnd(22)} ${item.keterangan}\n`);
}

const gagal = butir.filter((item) => !item.lulus).length;
process.stdout.write(`\n${butir.length - gagal} lulus, ${gagal} gagal dari ${butir.length} pemeriksaan\n`);
process.exitCode = gagal === 0 ? 0 : 1;