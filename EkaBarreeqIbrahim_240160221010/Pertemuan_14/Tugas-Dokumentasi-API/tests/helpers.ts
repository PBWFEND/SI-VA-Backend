import { once } from "node:events";
import type { Server } from "node:http";
import { app } from "../app.ts";
import { kosongkanToko } from "../src/service/menu.service.ts";
export type HasilRequest = { status: number; headers: Headers; body: unknown };
export const mulaiApp = async (): Promise<{ server: Server; baseUrl: string }> => {
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  const alamat = server.address();
  if (alamat === null || typeof alamat === "string") throw new Error("Alamat server tidak tersedia");
  return { server, baseUrl: `http://127.0.0.1:${alamat.port}` };
};
export const hentikanApp = async (server: Server): Promise<void> => {
  await new Promise<void>((resolve, reject) => {
    server.close((galat) => { if (galat === undefined || galat === null) resolve(); else reject(galat); });
  });
};
export const kirim = async (baseUrl: string, path: string, init: RequestInit = {}): Promise<HasilRequest> => {
  const response = await fetch(`${baseUrl}${path}`, init);
  const teks = await response.text();
  const body: unknown = teks === "" ? undefined : (JSON.parse(teks) as unknown);
  return { status: response.status, headers: response.headers, body };
};
export const bersihkanToko = (): void => kosongkanToko();
