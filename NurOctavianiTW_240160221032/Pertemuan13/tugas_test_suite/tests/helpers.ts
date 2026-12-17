import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { once } from "node:events";
import fs from "node:fs";
import path from "node:path";
import type { Server } from "node:http";
import Database from "better-sqlite3";

const projectRoot = process.cwd();
const testDbPath = path.join(projectRoot, "prisma", "test.db");

// Siapkan database terisolasi untuk pengujian sebelum env & Prisma dimuat.
if (fs.existsSync(testDbPath)) {
  fs.rmSync(testDbPath, { force: true });
}
const migrationsDir = path.join(projectRoot, "prisma", "migrations");
if (fs.existsSync(migrationsDir)) {
  const migrationFolders = fs
    .readdirSync(migrationsDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();

  const db = new Database(testDbPath);
  try {
    for (const folder of migrationFolders) {
      const sqlPath = path.join(migrationsDir, folder, "migration.sql");
      if (fs.existsSync(sqlPath)) {
        db.exec(fs.readFileSync(sqlPath, "utf8"));
      }
    }
  } finally {
    db.close();
  }
}

process.env.NODE_ENV = "test";
process.env.LOG_LEVEL = "error";
process.env.DATABASE_URL = "file:./prisma/test.db";
process.env.CORS_ORIGIN = "http://localhost:5173";
process.env.RATE_LIMIT_WINDOW_MS = "15000";
process.env.RATE_LIMIT_MAX = "1000";
process.env.RATE_LIMIT_WRITE_MAX = "1000";
if (!process.env.JWT_SECRET || Buffer.byteLength(process.env.JWT_SECRET, "utf8") < 32) {
  process.env.JWT_SECRET = randomBytes(32).toString("hex");
}

const { resetCacheKonfigurasi } = await import("../src/config/env.ts");
resetCacheKonfigurasi();

const { app } = await import("../app.ts");
const { prisma } = await import("../client.ts");

export { prisma };

export interface ServerUji {
  server: Server;
  baseUrl: string;
}

export const mulaiApp = async (): Promise<ServerUji> => {
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  const alamat = server.address();
  if (alamat === null || typeof alamat === "string") {
    throw new Error("Alamat server pengujian tidak tersedia");
  }
  return {
    server,
    baseUrl: `http://127.0.0.1:${alamat.port}`,
  };
};

export const hentikanApp = async (server: Server): Promise<void> => {
  await new Promise<void>((resolve, reject) => {
    server.close((err) => (err ? reject(err) : resolve()));
  });
};

export const bersihkanDatabaseUji = async (): Promise<void> => {
  await prisma.pengguna.deleteMany();
  await prisma.buku.deleteMany();
  await prisma.anggota.deleteMany();
};

export const tutupDatabaseUji = async (): Promise<void> => {
  await prisma.$disconnect();
};

export const kirim = async (
  baseUrl: string,
  endpoint: string,
  opts: RequestInit = {}
): Promise<{ status: number; headers: Headers; body: unknown }> => {
  const res = await fetch(`${baseUrl}${endpoint}`, opts);
  const text = await res.text();
  let body: unknown = null;
  if (text.length > 0) {
    body = JSON.parse(text);
  }
  return { status: res.status, headers: res.headers, body };
};

export const sebagaiObjek = (nilai: unknown): Record<string, unknown> => {
  assert.ok(typeof nilai === "object" && nilai !== null && !Array.isArray(nilai));
  return nilai as Record<string, unknown>;
};

export const jsonPost = (payload: unknown, token?: string): RequestInit => ({
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  },
  body: JSON.stringify(payload),
});
