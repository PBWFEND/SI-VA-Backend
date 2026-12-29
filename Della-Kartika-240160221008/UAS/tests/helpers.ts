import assert from "node:assert/strict";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import app from "../src/app.ts";
import { prisma } from "../src/config/client.ts";
import { env } from "../src/config/env.ts";
import { tokenService } from "../src/service/token.service.ts";
import { hashPassword } from "../src/utils/password.ts";

export interface TestServerHandle {
  server: Server;
  baseUrl: string;
}

export const UUID_V4_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function ensureIsolatedTestDatabase(): void {
  if (!env.DATABASE_URL.includes("test.db")) {
    throw new Error(
      `Pengujian dihentikan: DATABASE_URL harus mengarah ke test.db (saat ini: ${env.DATABASE_URL})`
    );
  }
}

export async function startTestServer(): Promise<TestServerHandle> {
  ensureIsolatedTestDatabase();

  const server = await new Promise<Server>((resolve) => {
    const srv = app.listen(0, "127.0.0.1", () => resolve(srv));
  });

  const address = server.address() as AddressInfo;
  return {
    server,
    baseUrl: `http://127.0.0.1:${address.port}`,
  };
}

export async function stopTestServer(server: Server): Promise<void> {
  await new Promise<void>((resolve, reject) => {
    server.close((err) => (err ? reject(err) : resolve()));
  });
}

let cachedAdminHash: string | undefined;
let cachedMhsHash: string | undefined;

export async function resetTestDatabase(): Promise<void> {
  ensureIsolatedTestDatabase();

  if (!cachedAdminHash) {
    cachedAdminHash = await hashPassword("AdminAbsensi123!");
  }
  if (!cachedMhsHash) {
    cachedMhsHash = await hashPassword("Mahasiswa123!");
  }

  await prisma.$transaction([
    prisma.absensi.deleteMany(),
    prisma.anggota.deleteMany(),
    prisma.pengguna.deleteMany(),
    prisma.anggota.create({
      data: {
        id: 1,
        nim: "240160221008",
        nama: "Della Kartika",
        prodi: "Sistem Informasi",
      },
    }),
    prisma.anggota.create({
      data: {
        id: 2,
        nim: "240160221022",
        nama: "Marsya Nurdrianti",
        prodi: "Sistem Informasi",
      },
    }),
    prisma.pengguna.create({
      data: {
        id: 1,
        nim: "0000000001",
        nama: "Administrator SI-VA",
        email: "admin@si-va.local",
        passwordHash: cachedAdminHash,
        role: "ADMIN",
      },
    }),
    prisma.pengguna.create({
      data: {
        id: 2,
        nim: "240160221008",
        nama: "Della Kartika",
        email: "della@si-va.local",
        passwordHash: cachedMhsHash,
        role: "MAHASISWA",
      },
    }),
    prisma.absensi.create({
      data: {
        id: 1,
        anggotaId: 1,
        tanggal: new Date("2026-12-14T00:00:00.000Z"),
        waktuMasuk: "08:00",
        status: "Hadir",
        keterangan: "Hadir tepat waktu pada praktikum pagi",
      },
    }),
    prisma.absensi.create({
      data: {
        id: 2,
        anggotaId: 2,
        tanggal: new Date("2026-12-15T00:00:00.000Z"),
        waktuMasuk: "08:15",
        status: "Izin",
        keterangan: "Izin kegiatan organisasi kampus",
      },
    }),
  ]);
}

export function getTestAuthHeaders(
  role: "ADMIN" | "DOSEN" | "STAF" | "MAHASISWA" = "ADMIN",
  overrides?: Partial<{ sub: number; nim: string; nama: string; email: string }>
): Record<string, string> {
  const isMhs = role === "MAHASISWA";
  const { token } = tokenService.generateAccessToken({
    sub: overrides?.sub ?? (isMhs ? 2 : 1),
    nim: overrides?.nim ?? (isMhs ? "240160221008" : "0000000001"),
    nama: overrides?.nama ?? (isMhs ? "Della Kartika" : "Administrator SI-VA"),
    email: overrides?.email ?? (isMhs ? "della@si-va.local" : "admin@si-va.local"),
    role,
  });
  return { Authorization: `Bearer ${token}` };
}

export async function disconnectTestDatabase(): Promise<void> {
  await prisma.$disconnect();
}

export function assertRequestIdContract(
  res: Response,
  body?: { requestId?: string }
): string {
  const headerRequestId = res.headers.get("x-request-id");
  assert.ok(headerRequestId, "Header X-Request-Id harus tersedia");
  assert.match(headerRequestId, UUID_V4_REGEX);

  if (body !== undefined && body.requestId !== undefined) {
    assert.equal(body.requestId, headerRequestId);
  }

  return headerRequestId;
}
