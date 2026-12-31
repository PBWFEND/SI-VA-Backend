import "dotenv/config";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "./generated/prisma/client.ts";

export const createPrismaClient = (url: string): PrismaClient => {
  const adapter = new PrismaBetterSqlite3({ url });
  return new PrismaClient({ adapter });
};

let prismaInstance: PrismaClient | undefined;

export const getPrisma = (): PrismaClient => {
  if (prismaInstance === undefined) {
    prismaInstance = createPrismaClient(process.env.DATABASE_URL ?? "file:./prisma/dev.db");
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
