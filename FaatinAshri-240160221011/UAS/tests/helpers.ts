/**
 * Helper test: menyalakan app di port acak dengan DB sementara.
 */

import { once } from "node:events";
import type { Server } from "node:http";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";

const dbPath = path.join(os.tmpdir(), `uas-perpustakaan-test-${process.pid}.db`);

process.env.NODE_ENV = "test";
process.env.PORT = "3016";
process.env.APP_NAME = "API Sistem Informasi Perpustakaan";
process.env.APP_VERSION = "1.0.0-test";
process.env.LOG_LEVEL = "error";
process.env.DATABASE_URL = dbPath;
process.env.JWT_SECRET = "secret-test-yang-cukup-panjang";
process.env.JWT_EXPIRES_IN = "1h";

import { app } from "../app.ts";
import { resetKonfigurasiUntukTest } from "../src/config/env.ts";
import { resetDbUntukTest, ambilDb, tutupDb } from "../src/service/db.ts";

export type HasilRequest = {
  status: number;
  headers: Headers;
  body: unknown;
};

export const mulaiApp = async (): Promise<{ server: Server; baseUrl: string }> => {
  resetKonfigurasiUntukTest();
  resetDbUntukTest();
  // pastikan DB fresh
  try { fs.unlinkSync(dbPath); } catch { /* ignore */ }
  try { fs.unlinkSync(dbPath + "-shm"); } catch { /* ignore */ }
  try { fs.unlinkSync(dbPath + "-wal"); } catch { /* ignore */ }
  ambilDb();

  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  const alamat = server.address();
  if (alamat === null || typeof alamat === "string") throw new Error("Alamat server tidak tersedia");
  return { server, baseUrl: `http://127.0.0.1:${alamat.port}` };
};

export const hentikanApp = async (server: Server): Promise<void> => {
  await new Promise<void>((resolve, reject) => {
    server.close((err) => (err ? reject(err) : resolve()));
  });
  tutupDb();
  try { fs.unlinkSync(dbPath); } catch { /* ignore */ }
  try { fs.unlinkSync(dbPath + "-shm"); } catch { /* ignore */ }
  try { fs.unlinkSync(dbPath + "-wal"); } catch { /* ignore */ }
};

export const resetDb = (): void => {
  const db = ambilDb();
  db.exec("DELETE FROM buku; DELETE FROM users;");
};

export const kirim = async (baseUrl: string, path: string, init: RequestInit = {}): Promise<HasilRequest> => {
  const response = await fetch(`${baseUrl}${path}`, init);
  const teks = await response.text();
  const body: unknown = teks === "" ? undefined : (JSON.parse(teks) as unknown);
  return { status: response.status, headers: response.headers, body };
};

export const jsonRequest = (method: string, data: unknown, token?: string): RequestInit => ({
  method,
  headers: {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  },
  body: JSON.stringify(data),
});

export const sebagaiObjek = (body: unknown): Record<string, unknown> => {
  if (body === null || typeof body !== "object" || Array.isArray(body)) {
    throw new Error("Body bukan objek JSON");
  }
  return body as Record<string, unknown>;
};

export const daftarDanLoginAdmin = async (baseUrl: string): Promise<string> => {
  const hasil = await kirim(
    baseUrl,
    "/api/auth/register",
    jsonRequest("POST", { nama: "Admin Test", email: "admin@test.local", password: "rahasia123" }),
  );
  const body = sebagaiObjek(hasil.body);
  const data = sebagaiObjek(body.data);
  return String(data.token);
};

export const daftarDanLoginAnggota = async (baseUrl: string): Promise<string> => {
  // pastikan admin sudah ada dulu agar user ini jadi anggota
  await kirim(
    baseUrl,
    "/api/auth/register",
    jsonRequest("POST", { nama: "Admin Seed", email: "seed-admin@test.local", password: "rahasia123" }),
  ).catch(() => undefined);
  const hasil = await kirim(
    baseUrl,
    "/api/auth/register",
    jsonRequest("POST", { nama: "Anggota Test", email: "anggota@test.local", password: "rahasia123" }),
  );
  const body = sebagaiObjek(hasil.body);
  const data = sebagaiObjek(body.data);
  return String(data.token);
};
