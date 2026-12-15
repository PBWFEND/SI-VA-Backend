import { once } from "node:events";
import type { Server } from "node:http";
import { app } from "../app.ts";
import { prisma } from "../client.ts";
import { hashPassword } from "../src/service/auth.service.ts";

export async function mulaiApp(): Promise<{ server: Server; baseUrl: string }> {
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  const addr = server.address();
  if (!addr || typeof addr === "string") {
    throw new Error("Alamat server sementara tidak tersedia");
  }
  return { server, baseUrl: `http://127.0.0.1:${addr.port}` };
}

export async function hentikanApp(server: Server): Promise<void> {
  await new Promise<void>((resolve) => server.close(() => resolve()));
}

export async function resetDatabase(): Promise<void> {
  await prisma.buku.deleteMany();
  await prisma.anggota.deleteMany();
  await prisma.pengguna.deleteMany();
}

export async function seedUsersDanAmbilToken(baseUrl: string): Promise<{
  stafToken: string;
  mahasiswaToken: string;
}> {
  const passwordHash = await hashPassword("rahasia12345");
  await prisma.pengguna.createMany({
    data: [
      {
        nim: "240160220001",
        nama: "Staf Perpus",
        email: "staf@perpus.test",
        passwordHash,
        role: "staf",
      },
      {
        nim: "240160221057",
        nama: "Sarah Azkiya",
        email: "sarah@perpus.test",
        passwordHash,
        role: "mahasiswa",
      },
    ],
  });

  const resStaf = await kirim(baseUrl, "/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "staf@perpus.test", password: "rahasia12345" }),
  });
  const resMhs = await kirim(baseUrl, "/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "sarah@perpus.test", password: "rahasia12345" }),
  });

  return {
    stafToken: (resStaf.body.data as { token: string }).token,
    mahasiswaToken: (resMhs.body.data as { token: string }).token,
  };
}

export async function kirim(
  baseUrl: string,
  path: string,
  options: RequestInit = {}
): Promise<{
  status: number;
  headers: Headers;
  body: Record<string, unknown>;
}> {
  const res = await fetch(`${baseUrl}${path}`, options);
  const text = await res.text();
  const body = text ? (JSON.parse(text) as Record<string, unknown>) : {};
  return { status: res.status, headers: res.headers, body };
}
