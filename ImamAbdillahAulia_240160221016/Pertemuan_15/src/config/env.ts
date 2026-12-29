/**
 * SaranaKampus — Sistem Inventaris & Peminjaman Alat Kampus (USA-WP2360225)
 * Nama  : Imam Abdillah Aulia
 * NIM   : 240160221016
 * Kelas : SI-VA
 */

export const bacaPort = (env: NodeJS.ProcessEnv = process.env): number => {
  const port = Number(env.PORT ?? 3015);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT tidak valid (harus 1-65535)");
  }
  return port;
};
