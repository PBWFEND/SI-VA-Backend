import "dotenv/config";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const pastikanDirektoriDatabase = (): void => {
  const url = process.env.DATABASE_URL?.trim() || "file:./prisma/uas.db";
  if (!url.startsWith("file:")) return;
  const jalurFile = url.slice("file:".length).split("?")[0];
  if (!jalurFile || jalurFile === ":memory:") return;
  mkdirSync(dirname(resolve(jalurFile)), { recursive: true });
};

const cariPrismaCli = (): string => {
  const direktoriSkrip = dirname(fileURLToPath(import.meta.url));
  const kandidat = [
    resolve(process.cwd(), "node_modules", "prisma", "build", "index.js"),
    resolve(direktoriSkrip, "..", "node_modules", "prisma", "build", "index.js"),
    resolve(direktoriSkrip, "..", "..", "node_modules", "prisma", "build", "index.js"),
  ];
  const ditemukan = kandidat.find((jalur) => existsSync(jalur));
  if (!ditemukan) {
    throw new Error("Prisma CLI tidak ditemukan di node_modules/prisma/build/index.js");
  }
  return ditemukan;
};

export const inisialisasiDatabase = async (): Promise<void> => {
  pastikanDirektoriDatabase();
  const prismaCli = cariPrismaCli();
  const hasil = spawnSync(process.execPath, [prismaCli, "migrate", "deploy"], {
    cwd: process.cwd(),
    env: process.env,
    encoding: "utf8",
  });
  if (hasil.error) {
    throw hasil.error;
  }
  if (hasil.status !== 0) {
    const detail = (hasil.stderr || hasil.stdout || "").trim();
    throw new Error(detail ? `prisma migrate deploy gagal: ${detail}` : "prisma migrate deploy gagal");
  }
};

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  try {
    await inisialisasiDatabase();
    process.stdout.write('{"status":"db_ready"}\n');
  } catch (error) {
    process.stderr.write(
      `${JSON.stringify({ status: "db_init_error", pesan: error instanceof Error ? error.message : String(error) })}\n`,
    );
    process.exitCode = 1;
  }
}
