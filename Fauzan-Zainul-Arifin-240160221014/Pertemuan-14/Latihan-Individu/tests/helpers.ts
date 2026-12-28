import { once } from "node:events";
import type { Server } from "node:http";
import { app } from "../app.ts";
import { kosongkanToko } from "../src/service/buku.service.ts";

export const mulaiApp = async (): Promise<{ server: Server; baseUrl: string }> => {
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  const addr = server.address();
  if (addr === null || typeof addr === "string") throw new Error("Alamat server tidak tersedia");
  return { server, baseUrl: `http://127.0.0.1:${addr.port}` };
};

export const hentikanApp = async (server: Server): Promise<void> => {
  await new Promise<void>((resolve, reject) => {
    server.close((err) => (err ? reject(err) : resolve()));
  });
};

export const bersihkanToko = (): void => kosongkanToko();
