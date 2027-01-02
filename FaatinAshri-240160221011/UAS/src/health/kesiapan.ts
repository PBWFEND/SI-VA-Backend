/**
 * Pemeriksaan kesiapan aplikasi (readiness).
 */

import { ambilDb } from "../service/db.ts";

export type StatusKesiapan = {
  status: "siap" | "tidak_siap";
  database: "ok" | "error";
};

export const periksaKesiapan = (): StatusKesiapan => {
  try {
    const db = ambilDb();
    db.prepare("SELECT 1 as ok").get();
    return { status: "siap", database: "ok" };
  } catch {
    return { status: "tidak_siap", database: "error" };
  }
};
