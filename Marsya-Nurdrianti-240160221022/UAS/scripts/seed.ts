import "dotenv/config";
import { prisma } from "../src/config/prisma.ts";
import { hashPassword } from "../src/services/auth.service.ts";
import { logger } from "../src/logger/logger.ts";

interface SeedAccountSpec {
  role: "ADMIN" | "DOSEN";
  nama: string;
  emailEnv: string;
  passwordEnv: string;
}

const ACCOUNTS: SeedAccountSpec[] = [
  {
    role: "ADMIN",
    nama: "Administrator Sistem",
    emailEnv: "ADMIN_EMAIL",
    passwordEnv: "ADMIN_PASSWORD",
  },
  {
    role: "DOSEN",
    nama: "Dosen Pengampu",
    emailEnv: "DOSEN_EMAIL",
    passwordEnv: "DOSEN_PASSWORD",
  },
];

async function runSeed() {
  for (const account of ACCOUNTS) {
    const emailRaw = process.env[account.emailEnv]?.trim().toLowerCase();
    const password = process.env[account.passwordEnv];

    if (!emailRaw || !password) {
      logger.warn("seed.skipped", {
        role: account.role,
        reason: `Environment ${account.emailEnv} atau ${account.passwordEnv} belum diisi`,
      });
      continue;
    }

    if (password.length < 8) {
      logger.warn("seed.skipped", {
        role: account.role,
        reason: `${account.passwordEnv} minimal 8 karakter`,
      });
      continue;
    }

    const existing = await prisma.user.findUnique({
      where: { email: emailRaw },
      select: { id: true, role: true },
    });

    if (existing) {
      logger.info("seed.exists", {
        role: existing.role,
        email: emailRaw,
        userId: existing.id,
      });
      continue;
    }

    const passwordHash = await hashPassword(password);
    const created = await prisma.user.create({
      data: {
        nama: account.nama,
        email: emailRaw,
        nim: null,
        passwordHash,
        role: account.role,
      },
      select: { id: true, email: true, role: true },
    });

    logger.info("seed.created", {
      role: created.role,
      email: created.email,
      userId: created.id,
    });
  }
}

runSeed()
  .catch((err) => {
    logger.error("seed.failed", {
      message: err instanceof Error ? err.message : "Unknown seed error",
    });
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
