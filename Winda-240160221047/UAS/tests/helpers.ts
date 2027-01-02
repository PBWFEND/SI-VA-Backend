
import { app } from "../app.ts";
import { prisma } from "../client.ts";
import type { Server } from "node:http";

export async function buatServerTes(
  bersihkanDatabase = true,
): Promise<{
  baseUrl: string;
  tutup: () => Promise<void>;
}> {
  if (bersihkanDatabase) {
    await prisma.buku.deleteMany();
  }

  const server: Server = app.listen(0);

  await new Promise<void>((resolve, reject) => {
    server.once("listening", resolve);
    server.once("error", reject);
  });

  const alamat = server.address();

  if (!alamat || typeof alamat === "string") {
    throw new Error("Alamat server pengujian tidak ditemukan");
  }

  return {
    baseUrl: `http://127.0.0.1:${alamat.port}`,
    tutup: () =>
      new Promise<void>((resolve, reject) => {
        server.close((error) => {
          if (error) reject(error);
          else resolve();
        });
      }),
  };
}

export async function postJson(
  url: string,
  body: unknown,
): Promise<Response> {
  return fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

export function pastikanObject(
  value: unknown,
): Record<string, unknown> {
  if (typeof value !== "object" || value === null) {
    throw new Error("Response bukan object");
  }

  return value as Record<string, unknown>;
}
