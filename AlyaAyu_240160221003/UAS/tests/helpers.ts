import { once } from "node:events";
import type { Server } from "node:http";
import { inisialisasiDatabase } from "../scripts/init-db.ts";

process.env.NODE_ENV = "test";
process.env.PORT = "3015";
process.env.APP_NAME = "Sistem Informasi Perpustakaan";
process.env.APP_VERSION = "1.0.0";
process.env.LOG_LEVEL = "error";
process.env.DATABASE_URL = process.env.DATABASE_URL ?? "file:./prisma/uas-test.db";
process.env.JWT_SECRET = process.env.JWT_SECRET ?? "rahasia-uji-perpustakaan-alya-240160221003-panjang";
process.env.JWT_EXPIRES_IN = "15m";
process.env.CORS_ORIGIN = "http://localhost:5173";
process.env.RATE_LIMIT_WINDOW_MS = "15000";
process.env.RATE_LIMIT_MAX = "1000";
process.env.AUTH_RATE_LIMIT_MAX = "1000";

await inisialisasiDatabase();

const { app } = await import("../app.ts");
const { prisma } = await import("../client.ts");
const { jalankanSeed, PASSWORD_DEMO } = await import("../prisma/seed.ts");
const { buatToken } = await import("../src/service/token.service.ts");

export { prisma, jalankanSeed, PASSWORD_DEMO };

export type HasilRequest = {
  status: number;
  headers: Headers;
  body: unknown;
};

export const mulaiApp = async (): Promise<{ server: Server; baseUrl: string }> => {
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");

  const alamat = server.address();
  if (alamat === null || typeof alamat === "string") {
    throw new Error("Alamat server tidak tersedia");
  }
  return { server, baseUrl: `http://127.0.0.1:${alamat.port}` };
};

export const hentikanApp = async (server: Server): Promise<void> => {
  await new Promise<void>((resolve, reject) => {
    server.close((galat) => {
      if (galat === undefined || galat === null) resolve();
      else reject(galat);
    });
  });
};

export const kirim = async (
  baseUrl: string,
  path: string,
  init: RequestInit = {},
): Promise<HasilRequest> => {
  const response = await fetch(`${baseUrl}${path}`, init);
  const teks = await response.text();
  const body: unknown = teks === "" ? undefined : (JSON.parse(teks) as unknown);
  return { status: response.status, headers: response.headers, body };
};

export const jsonRequest = (method: string, data?: unknown, token?: string): RequestInit => ({
  method,
  headers: {
    ...(data !== undefined ? { "Content-Type": "application/json" } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  },
  ...(data !== undefined ? { body: JSON.stringify(data) } : {}),
});

export const sebagaiObjek = (body: unknown): Record<string, unknown> => {
  if (body === null || typeof body !== "object" || Array.isArray(body)) {
    throw new Error("Body bukan objek JSON");
  }
  return body as Record<string, unknown>;
};

export const buatTokenUji = (sub: number, role: string): string => buatToken({ sub, role });
