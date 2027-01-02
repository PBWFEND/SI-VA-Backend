import "dotenv/config";
import {
  ambilKonfigurasi,
  bacaKonfigurasi,
  KonfigurasiError,
  samarkanDatabaseUrl,
  type Konfigurasi,
  type LogLevel,
  type NodeEnv,
} from "./validasi.js";

export {
  ambilKonfigurasi,
  bacaKonfigurasi,
  KonfigurasiError,
  samarkanDatabaseUrl,
  type Konfigurasi,
  type LogLevel,
  type NodeEnv,
};

export const konfigurasi = Object.freeze(ambilKonfigurasi());
