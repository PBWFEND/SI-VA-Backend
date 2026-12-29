import type { Request, Response } from "express";
import { prisma } from "../config/prisma.ts";

export function getHealth(_req: Request, res: Response): void {
  res.status(200).json({
    status: "ok",
  });
}

export async function getReady(_req: Request, res: Response): Promise<void> {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.status(200).json({
      status: "ready",
      database: "connected",
    });
  } catch {
    res.status(503).json({
      status: "not_ready",
      database: "unavailable",
    });
  }
}
