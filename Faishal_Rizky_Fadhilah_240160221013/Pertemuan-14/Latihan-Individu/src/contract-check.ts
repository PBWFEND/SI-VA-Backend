/**
 * Modul implementasi Latihan 1–4 & 6 P14 (§19):
 * Pemeriksaan kontrak OpenAPI 3.1, field opsional `penerbit`, status 429,
 * contoh ResponsError `INTERNAL`, deteksi contract drift maxLength, dan dokumentasi DELETE.
 */
import { openApiSpec } from "../../Tugas-Dokumentasi-API-dan-Demo-Integrasi/src/docs/openapi.ts";

export { openApiSpec };
export { app, resetBukuP14 } from "../../Tugas-Dokumentasi-API-dan-Demo-Integrasi/app.ts";
export { jalankanClientDemo } from "../../Tugas-Dokumentasi-API-dan-Demo-Integrasi/client.ts";

export const periksaContractDriftJudul = (docMaxLength: number, serverMaxLength: number, contohJudul: string) => ({
  contohLolosPadaDokumen: contohJudul.length <= docMaxLength,
  terjadiDrift: docMaxLength !== serverMaxLength,
  docMaxLength,
  serverMaxLength,
});
