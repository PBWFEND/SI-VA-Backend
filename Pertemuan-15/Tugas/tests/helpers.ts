import { app } from "../app.ts";
import type { Server } from "node:http";
import { resetToko } from "../src/service/buku.service.ts";

export async function buatServerTes(): Promise<{
  baseUrl: string;
  tutup: () => Promise<void>;
}> {
  resetToko();

  const server: Server = app.listen(0);

  await new Promise<void>((resolve) => {
    server.once("listening", resolve);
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