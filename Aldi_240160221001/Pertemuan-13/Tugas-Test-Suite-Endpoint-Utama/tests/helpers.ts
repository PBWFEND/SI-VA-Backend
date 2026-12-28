/**
 * Helper test integrasi P13 untuk mini project Manajemen Data Mahasiswa (P12).
 * Mengisolasi SQLite test database sementara dan mengatur environment SEBELUM
 * melakukan dynamic import ke app.ts dan client.ts P12.
 */

import { execSync } from "node:child_process";
import { once } from "node:events";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { Server } from "node:http";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const p12Root = path.resolve(__dirname, "../../../Pertemuan-12/Tugas-Ketahanan-Operasional");

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "siva-p13-test-"));
const tempDbPath = path.join(tempDir, "test-mahasiswa.db").replace(/\\/g, "/");
export const testDbUrl = `file:${tempDbPath}`;

// Wajib diset sebelum dynamic import modul P12
process.env.NODE_ENV = "test";
process.env.LOG_LEVEL = "error";
process.env.DATABASE_URL = testDbUrl;
process.env.JWT_SECRET = "p13_test_only_secret_bukan_credential_produksi_2026";
process.env.JWT_EXPIRES_IN = "15m";

// Terapkan migration Prisma P12 ke database test sementara (bukan dev.db)
execSync("npx prisma migrate deploy", {
  cwd: p12Root,
  env: { ...process.env, DATABASE_URL: testDbUrl },
  stdio: "pipe",
});

// Dynamic import setelah env siap
const { app } = await import("../../../Pertemuan-12/Tugas-Ketahanan-Operasional/app.ts");
const { prisma } = await import("../../../Pertemuan-12/Tugas-Ketahanan-Operasional/client.ts");

export { prisma };

export interface HasilRequest {
  status: number;
  headers: Headers;
  text: string;
  body: Record<string, unknown>;
}

export const mulaiApp = async (): Promise<{ server: Server; baseUrl: string }> => {
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  const addr = server.address();
  if (addr === null || typeof addr === "string") {
    throw new Error("Alamat server test tidak tersedia");
  }
  return { server, baseUrl: `http://127.0.0.1:${addr.port}` };
};

export const hentikanApp = async (server: Server): Promise<void> => {
  await new Promise<void>((resolve, reject) => {
    server.close((err) => (err ? reject(err) : resolve()));
  });
};

export const bersihkanDatabaseTest = async (): Promise<void> => {
  await prisma.mahasiswa.deleteMany({});
  await prisma.pengguna.deleteMany({});
};

export const hapusDatabaseSementara = async (): Promise<void> => {
  await prisma.$disconnect();
  fs.rmSync(tempDir, { recursive: true, force: true });
};

export const kirim = async (
  baseUrl: string,
  urlPath: string,
  init: RequestInit = {},
): Promise<HasilRequest> => {
  const res = await fetch(`${baseUrl}${urlPath}`, init);
  const text = await res.text();
  const body = (text === "" ? {} : JSON.parse(text)) as Record<string, unknown>;
  return { status: res.status, headers: res.headers, text, body };
};

export const jsonReq = (
  method: "POST" | "PUT" | "DELETE",
  data?: unknown,
  token?: string,
): RequestInit => {
  const headers: Record<string, string> = {};
  if (data !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;
  return {
    method,
    headers,
    ...(data !== undefined ? { body: JSON.stringify(data) } : {}),
  };
};

export const daftarDanLogin = async (
  baseUrl: string,
  opts: { nim: string; nama: string; email: string; role: "ADMIN" | "MAHASISWA" },
): Promise<string> => {
  const reg = await kirim(
    baseUrl,
    "/auth/register",
    jsonReq("POST", {
      nim: opts.nim,
      nama: opts.nama,
      email: opts.email,
      password: "PasswordTest123!",
      role: opts.role,
    }),
  );
  if (reg.status !== 201) {
    throw new Error(`Setup register gagal: ${reg.status} ${JSON.stringify(reg.body)}`);
  }
  const login = await kirim(
    baseUrl,
    "/auth/login",
    jsonReq("POST", {
      email: opts.email,
      password: "PasswordTest123!",
    }),
  );
  if (login.status !== 200 || typeof login.body.token !== "string") {
    throw new Error(`Setup login gagal: ${login.status} ${JSON.stringify(login.body)}`);
  }
  return login.body.token;
};
