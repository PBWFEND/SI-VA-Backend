import "dotenv/config";
import fs from "node:fs";
import path from "node:path";

const lingkungan = process.env.NODE_ENV ?? "development";
const production = lingkungan === "production";

const pemeriksaan = [
  {
    nama: "NODE_ENV",
    valid: ["development", "test", "production"].includes(lingkungan),
    pesan: `Lingkungan: ${lingkungan}`
  },
  {
    nama: "PORT",
    valid:
      Number.isInteger(Number(process.env.PORT ?? "3008")) &&
      Number(process.env.PORT ?? "3008") > 0 &&
      Number(process.env.PORT ?? "3008") <= 65535,
    pesan: `PORT: ${process.env.PORT ?? "3008"}`
  },
  {
    nama: "DATABASE_URL",
    valid: Boolean(process.env.DATABASE_URL?.trim()),
    pesan: "DATABASE_URL harus diisi"
  },
  {
    nama: "CORS_ORIGIN",
    valid: Boolean(process.env.CORS_ORIGIN?.trim()),
    pesan: "CORS_ORIGIN harus diisi"
  },
  {
    nama: "dist/server.js",
    valid: fs.existsSync(path.resolve("dist/server.js")),
    pesan: "Build aplikasi belum tersedia. Jalankan npm run build."
  }
];

console.log("=== PREFLIGHT CHECK ===");

let gagal = false;

for (const item of pemeriksaan) {
  console.log(`[${item.valid ? "OK" : "GAGAL"}] ${item.nama}`);

  if (!item.valid) {
    console.log(`  ${item.pesan}`);
    gagal = true;
  }
}

if (production && !process.env.DATABASE_URL) {
  console.error("[GAGAL] DATABASE_URL wajib tersedia di production.");
  gagal = true;
}

if (gagal) {
  console.error("\nPreflight gagal. Periksa konfigurasi aplikasi.");
  process.exit(1);
}

console.log("\nPreflight berhasil. Aplikasi siap dijalankan.");
process.exit(0);
