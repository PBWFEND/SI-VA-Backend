import { bacaKonfigurasi, KonfigurasiError } from "../config/env.js";

export interface HasilKesiapan {
  status: "siap" | "belum_siap";
  lingkungan: string;
  uptimeDetik: number;
  masalah: string[];
}

export const susunKesiapan = (
  env: NodeJS.ProcessEnv = process.env,
  mulaiPadaMs: number = Date.now() - Math.floor(process.uptime() * 1000),
  sekarangMs: number = Date.now(),
): HasilKesiapan => {
  const uptimeDetik = Math.max(0, Math.floor((sekarangMs - mulaiPadaMs) / 1000));
  try {
    const cfg = bacaKonfigurasi(env);
    return {
      status: "siap",
      lingkungan: cfg.lingkungan,
      uptimeDetik,
      masalah: [],
    };
  } catch (err) {
    const masalah =
      err instanceof KonfigurasiError
        ? [...err.masalah]
        : ["Konfigurasi tidak dapat diverifikasi"];
    return {
      status: "belum_siap",
      lingkungan: (env.NODE_ENV ?? "tidak_diketahui").trim() || "tidak_diketahui",
      uptimeDetik,
      masalah,
    };
  }
};
