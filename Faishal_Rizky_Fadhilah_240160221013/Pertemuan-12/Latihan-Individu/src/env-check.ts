/**
 * Modul implementasi Latihan 6 P12 (§17.6):
 * Helper validasi nilai environment salah saat startup aplikasi.
 */
import { bacaKonfigurasi } from "../../Tugas-Ketahanan-Operasional/src/config/env.ts";

export const ujiEnvSalah = (env: NodeJS.ProcessEnv = { PORT: "99999", LOG_LEVEL: "trace", SHUTDOWN_TIMEOUT_MS: "5" }) => {
  return bacaKonfigurasi(env);
};
