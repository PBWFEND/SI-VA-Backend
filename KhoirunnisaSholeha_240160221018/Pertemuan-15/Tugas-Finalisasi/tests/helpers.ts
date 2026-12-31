import { once } from "node:events";
import { randomBytes } from "node:crypto";
import { rmSync } from "node:fs";
import type { Server } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import Database from "better-sqlite3";
import { readFileSync } from "node:fs";
import { buatApp } from "../app.ts";
import { resetCacheKonfigurasi } from "../src/config/env.ts";
import { buatPrismaClient, disconnectPrisma, setPrisma } from "../src/db.ts";

export interface KonteksTest {
  server: Server;
  baseUrl: string;
  dbPath: string;
  dbUrl: string;
}

const MIGRATION_SQL = readFileSync(
  new URL("../prisma/migrations/20261220000000_init/migration.sql", import.meta.url),
  "utf8",
);

export const siapkanTestEnv = (overrides: Record<string, string> = {}): KonteksTest => {
  const dbPath = join(tmpdir(), `si-absensi-test-${randomBytes(8).toString("hex")}.db`);
  const dbUrl = `file:${dbPath}`;

  process.env.NODE_ENV = "test";
  process.env.LOG_LEVEL = "error";
  process.env.DATABASE_URL = dbUrl;
  process.env.JWT_SECRET = randomBytes(32).toString("hex");
  process.env.JWT_EXPIRES_IN = "15m";
  process.env.CORS_ORIGIN = "http://localhost:5173";
  process.env.RATE_LIMIT_WINDOW_MS = "60000";
  process.env.RATE_LIMIT_MAX = "500";
  process.env.AUTH_RATE_LIMIT_WINDOW_MS = "60000";
  process.env.AUTH_RATE_LIMIT_MAX = "100";

  for (const [k, v] of Object.entries(overrides)) {
    process.env[k] = v;
  }

  resetCacheKonfigurasi();

  // Inisialisasi schema SQLite sementara secara deterministik dari migration.sql.
  const sqlite = new Database(dbPath);
  sqlite.pragma("foreign_keys = ON");
  sqlite.exec(MIGRATION_SQL);
  sqlite.close();

  const prisma = buatPrismaClient(dbUrl);
  setPrisma(prisma);

  return {
    server: undefined as unknown as Server,
    baseUrl: "",
    dbPath,
    dbUrl,
  };
};

export const mulaiServerTest = async (ctx: KonteksTest): Promise<void> => {
  const app = buatApp(Date.now());
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  const addr = server.address();
  if (addr === null || typeof addr === "string") {
    throw new Error("Alamat server test tidak tersedia");
  }
  ctx.server = server;
  ctx.baseUrl = `http://127.0.0.1:${addr.port}`;
};

export const resetDatabaseTest = (dbPath: string): void => {
  const sqlite = new Database(dbPath);
  sqlite.pragma("foreign_keys = OFF");
  sqlite.exec('DELETE FROM "absensi"; DELETE FROM "anggota"; DELETE FROM "pengguna";');
  sqlite.exec("DELETE FROM sqlite_sequence WHERE name='pengguna';");
  sqlite.pragma("foreign_keys = ON");
  sqlite.close();
};

export const tutupTestEnv = async (ctx: KonteksTest): Promise<void> => {
  if (ctx.server !== undefined) {
    await new Promise<void>((resolve, reject) => {
      ctx.server.close((err) => (err ? reject(err) : resolve()));
    });
  }
  await disconnectPrisma();
  rmSync(ctx.dbPath, { force: true });
  rmSync(`${ctx.dbPath}-wal`, { force: true });
  rmSync(`${ctx.dbPath}-shm`, { force: true });
};

export const kirimJson = async (
  baseUrl: string,
  path: string,
  options: {
    method?: string;
    body?: unknown;
    rawBody?: string;
    token?: string;
    headers?: Record<string, string>;
  } = {},
): Promise<{ status: number; headers: Headers; body: Record<string, unknown> | null }> => {
  const headers: Record<string, string> = {
    ...(options.headers ?? {}),
  };
  if (options.token !== undefined) {
    headers.Authorization = `Bearer ${options.token}`;
  }

  let bodyStr: string | undefined;
  if (options.rawBody !== undefined) {
    headers["Content-Type"] = headers["Content-Type"] ?? "application/json";
    bodyStr = options.rawBody;
  } else if (options.body !== undefined) {
    headers["Content-Type"] = headers["Content-Type"] ?? "application/json";
    bodyStr = JSON.stringify(options.body);
  }

  const res = await fetch(`${baseUrl}${path}`, {
    method: options.method ?? "GET",
    headers,
    body: bodyStr,
  });

  if (res.status === 204) {
    return { status: 204, headers: res.headers, body: null };
  }

  const text = await res.text();
  let parsed: Record<string, unknown> | null = null;
  try {
    parsed = JSON.parse(text) as Record<string, unknown>;
  } catch {
    parsed = { raw: text };
  }
  return { status: res.status, headers: res.headers, body: parsed };
};
