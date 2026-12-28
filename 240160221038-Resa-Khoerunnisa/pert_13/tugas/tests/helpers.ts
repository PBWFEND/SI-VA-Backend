
/**
 * Pertemuan 13 — Perlengkapan bersama test integrasi.
 * Tujuan: menyalakan app pada port sementara dan mengirim request HTTP.
 * Proyek: Sistem Informasi Manajemen Baloh Kopi Adhikari.
 */

import { once } from "node:events";
import type { Server } from "node:http";
import { app, prisma } from "../app.ts";

export type HasilRequest = {
  status: number;
  headers: Headers;
  body: unknown;
};

// Menyalakan server menggunakan port otomatis
export const mulaiApp = async (): Promise<{
  server: Server;
  baseUrl: string;
}> => {
  const server = app.listen(0, "127.0.0.1");

  await once(server, "listening");

  const alamat = server.address();

  if (alamat === null || typeof alamat === "string") {
    throw new Error("Alamat server tidak tersedia");
  }

  return {
    server,
    baseUrl: `http://127.0.0.1:${alamat.port}`,
  };
};

// Menghentikan server
export const hentikanApp = async (server: Server): Promise<void> => {
  await new Promise<void>((resolve, reject) => {
    server.close((error) => {
      if (error) reject(error);
      else resolve();
    });
  });
};

// Mengirim request HTTP
export const kirim = async (
  baseUrl: string,
  path: string,
  init: RequestInit = {},
): Promise<HasilRequest> => {
const response = await fetch(`${baseUrl}${path}`, init);
  const teks = await response.text();

  const body: unknown =
    teks === "" ? undefined : JSON.parse(teks) as unknown;

  return {
    status: response.status,
    headers: response.headers,
    body,
  };
};

// Membentuk request POST JSON
export const jsonPost = (data: unknown): RequestInit => ({
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify(data),
});

// Memastikan body berupa objek
export const sebagaiObjek = (body: unknown): Record<string, unknown> => {
  if (
    body === null ||
    typeof body !== "object" ||
    Array.isArray(body)
  ) {
    throw new Error("Body bukan objek JSON");
  }

  return body as Record<string, unknown>;
};

// Membersihkan database sebelum pengujian
export const bersihkanToko = async (): Promise<void> => {
  await prisma.menu.deleteMany();
};
