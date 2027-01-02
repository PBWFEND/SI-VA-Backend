/**
 * Demonstrasi level log dan redaksi password untuk Latihan Individu Pertemuan 12.
 * Jalankan:
 *   LOG_LEVEL=debug node --experimental-strip-types scripts/uji-logger.ts
 *   LOG_LEVEL=warn node --experimental-strip-types scripts/uji-logger.ts
 */
import { logger } from "../src/logger/logger.ts";

logger.debug("baris debug untuk pengujian", { modul: "uji-logger" });
logger.info("baris info untuk pengujian", { modul: "uji-logger" });
logger.warn("baris warn untuk pengujian", { modul: "uji-logger" });
logger.error("baris error untuk pengujian", { modul: "uji-logger" });

// Nilai ini hanya data dummy, bukan password sungguhan.
logger.info("uji redaksi field sensitif", {
  username: "contoh-user",
  password: "password-dummy-123",
});
