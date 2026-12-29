import { PrismaLibSql } from "@prisma/adapter-libsql";
import { PrismaClient } from "../../generated/client.ts";
import { ambilKonfigurasi } from "./env.ts";

let prismaInstance: PrismaClient | undefined;

export function getPrismaClient(): PrismaClient {
  if (prismaInstance === undefined) {
    const adapter = new PrismaLibSql({
      url: ambilKonfigurasi().DATABASE_URL,
    });
    prismaInstance = new PrismaClient({ adapter });
  }
  return prismaInstance;
}

export const prisma: PrismaClient = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    const client = getPrismaClient();
    const value = Reflect.get(client, prop, client);
    return typeof value === "function" ? value.bind(client) : value;
  },
});
