import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../generated/prisma/client.ts";
import { ambilKonfigurasi } from "./config/env.ts";

let prismaInstance: PrismaClient | undefined;

export const buatPrismaClient = (url: string): PrismaClient => {
  const adapter = new PrismaBetterSqlite3({ url });
  return new PrismaClient({ adapter });
};

export const getPrisma = (): PrismaClient => {
  if (prismaInstance === undefined) {
    prismaInstance = buatPrismaClient(ambilKonfigurasi().databaseUrl);
  }
  return prismaInstance;
};

export const setPrisma = (client: PrismaClient): void => {
  prismaInstance = client;
};

export const disconnectPrisma = async (): Promise<void> => {
  if (prismaInstance !== undefined) {
    await prismaInstance.$disconnect();
    prismaInstance = undefined;
  }
};
