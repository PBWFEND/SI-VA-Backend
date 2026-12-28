/**
 * Server demo P14: menjalankan /openapi.json, /docs, dan seluruh endpoint
 * Manajemen Data Mahasiswa P12 dari konfigurasi environment aktif.
 */

import { buatWrapperApp } from "./docs-app.ts";

const { app: p12App } = await import("../../Pertemuan-12/Tugas-Ketahanan-Operasional/app.ts");
const { prisma } = await import("../../Pertemuan-12/Tugas-Ketahanan-Operasional/client.ts");
const { konfigurasi } = await import("../../Pertemuan-12/Tugas-Ketahanan-Operasional/src/config/env.ts");

const wrapperApp = buatWrapperApp(p12App);
const port = konfigurasi.port;

const server = wrapperApp.listen(port, () => {
  console.log(`Server Dokumentasi P14 berjalan di http://localhost:${port}`);
  console.log(`- OpenAPI JSON : http://localhost:${port}/openapi.json`);
  console.log(`- Docs HTML    : http://localhost:${port}/docs`);
});

const shutdown = (signal: string) => {
  server.close(() => {
    void prisma.$disconnect().finally(() => {
      console.log(`Server P14 berhenti dengan bersih (${signal}).`);
      process.exit(0);
    });
  });
};

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
