/**
 * RuangLab Kampus — Pemrograman Web Backend (USA-WP2360225)
 * Nama  : Muhamad Khotim Mubarok
 * NIM   : 240160221024
 * Kelas : SI-VA
 */

export const bacaPort = (env: NodeJS.ProcessEnv = process.env): number => {
  const port = Number(env.PORT ?? 3015);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT tidak valid (harus 1-65535)");
  }
  return port;
};
