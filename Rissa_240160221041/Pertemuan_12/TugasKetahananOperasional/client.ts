import { PrismaClient } from "@prisma/client";
import "./src/config/env.ts";

export const prisma = new PrismaClient(); 