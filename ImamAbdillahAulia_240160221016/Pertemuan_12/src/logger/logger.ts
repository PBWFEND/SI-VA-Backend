/**
 * SaranaKampus — Sistem Inventaris & Peminjaman Alat Kampus (USA-WP2360225)
 * Nama  : Imam Abdillah Aulia
 * NIM   : 240160221016
 * Kelas : SI-VA
 */

const KUNCI_SENSITIF = new Set(["password", "katasandi", "passwordhash", "token", "authorization", "secret", "cookie"]);

export const redaksi = (nilai: unknown): unknown => {
  if (Array.isArray(nilai)) return nilai.map(redaksi);
  if (nilai && typeof nilai === "object") {
    const hasil: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(nilai)) {
      hasil[k] = KUNCI_SENSITIF.has(k.toLowerCase()) ? "[REDACTED]" : redaksi(v);
    }
    return hasil;
  }
  return nilai;
};

export const catatLog = (level: "info" | "warn" | "error", pesan: string, meta?: Record<string, unknown>) => {
  const baris = { waktu: new Date().toISOString(), level, pesan, ...(meta ? { meta: redaksi(meta) } : {}) };
  process.stdout.write(`${JSON.stringify(baris)}\n`);
};
