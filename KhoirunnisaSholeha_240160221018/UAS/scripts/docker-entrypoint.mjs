import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import Database from "better-sqlite3";

const dbUrl = (process.env.DATABASE_URL ?? "").trim();

if (dbUrl.startsWith("file:")) {
  const filePath = resolve(dbUrl.slice("file:".length));
  mkdirSync(dirname(filePath), { recursive: true });

  const sqlite = new Database(filePath);
  try {
    const existing = sqlite
      .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'pengguna'")
      .get();

    if (!existing) {
      const migrationPath = resolve(
        process.cwd(),
        "prisma/migrations/20261220000000_init/migration.sql",
      );
      if (existsSync(migrationPath)) {
        const sql = readFileSync(migrationPath, "utf8");
        sqlite.exec(`BEGIN;\n${sql}\nCOMMIT;`);
        process.stdout.write(
          `${JSON.stringify({
            waktu: new Date().toISOString(),
            tingkat: "info",
            pesan: "skema awal SQLite container berhasil diterapkan",
            databasePath: filePath,
          })}\n`,
        );
      }
    }
  } finally {
    sqlite.close();
  }
}

await import("../dist/server.js");
