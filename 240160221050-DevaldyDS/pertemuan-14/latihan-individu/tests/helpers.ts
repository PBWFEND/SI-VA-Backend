import { once } from "node:events";
import type { Server } from "node:http";
import app from "../app.js";

export const mulaiServerUji = async (): Promise<{
  server: Server;
  baseUrl: string;
}> => {
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  const addr = server.address();
  if (addr === null || typeof addr === "string") {
    throw new Error("Alamat server uji tidak tersedia");
  }
  return { server, baseUrl: `http://127.0.0.1:${addr.port}` };
};
