import { app } from "../app.ts";
import type { Server } from "node:http";

export async function buatServerTes(): Promise<{
  baseUrl: string;
  tutup: () => Promise<void>;
}> {
  const server: Server = app.listen(0);

  await new Promise<void>((resolve) => {
    server.once("listening", resolve);
  });

  const alamat = server.address();

  if (!alamat || typeof alamat === "string") {
    throw new Error("Alamat server pengujian tidak ditemukan");
  }

  const baseUrl = `http://127.0.0.1:${alamat.port}`;

  return {
    baseUrl,
    tutup: () =>
      new Promise<void>((resolve, reject) => {
        server.close((error) => {
          if (error) {
            reject(error);
          } else {
            resolve();
          }
        });
      }),
  };
}
