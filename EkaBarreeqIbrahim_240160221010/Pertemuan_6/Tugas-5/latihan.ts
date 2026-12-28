/**
 * Pertemuan 6 — Latihan Individu: Resource Pengguna dengan Prisma (TODO 1–4 Selesai)
 * Nama  : Eka Barreeq Ibrahim
 * NIM   : 240160221010
 * Kelas : SI-VA
 *
 * Jalankan:
 *   npx prisma@7 migrate dev --name init
 *   npx prisma@7 generate
 *   node --experimental-strip-types latihan.ts
 */

import express, { type Request, type Response } from "express";
import { prisma } from "./client.ts";

const app = express();
app.disable("x-powered-by");
app.use(express.json());

const ALLOWED_ROLES = ["mahasiswa", "dosen", "admin"];

const sendSuccess = (response: Response, statusCode: number, message: string, data: unknown) => {
  return response.status(statusCode).json({ success: true, message, data });
};

const sendError = (response: Response, statusCode: number, message: string, details?: unknown) => {
  return response.status(statusCode).json({ success: false, message, ...(details ? { details } : {}) });
};

const getPrismaErrorCode = (error: unknown): string | undefined => {
  if (typeof error === "object" && error !== null && "code" in error) {
    const code = (error as { code?: unknown }).code;
    return typeof code === "string" ? code : undefined;
  }
  return undefined;
};

app.get("/pengguna", async (_request: Request, response: Response) => {
  const data = await prisma.pengguna.findMany({ orderBy: { nim: "asc" } });
  return sendSuccess(response, 200, "Data pengguna berhasil diambil", { total: data.length, data });
});

// TODO 1: GET /pengguna/:nim dengan status 404 jika tidak ditemukan.
app.get("/pengguna/:nim", async (request: Request, response: Response) => {
  const nim = typeof request.params.nim === "string" ? request.params.nim.trim() : "";
  if (nim === "") {
    return sendError(response, 400, "Parameter nim wajib diisi");
  }

  const pengguna = await prisma.pengguna.findUnique({ where: { nim } });
  if (!pengguna) {
    return sendError(response, 404, `Pengguna dengan NIM ${nim} tidak ditemukan`);
  }

  return sendSuccess(response, 200, "Detail pengguna berhasil diambil", pengguna);
});

// TODO 2: POST /pengguna dengan validasi nim, nama, email, dan role.
app.post("/pengguna", async (request: Request, response: Response) => {
  const { nim, nama, email, role } = (request.body ?? {}) as {
    nim?: unknown;
    nama?: unknown;
    email?: unknown;
    role?: unknown;
  };

  const errors: string[] = [];
  if (typeof nim !== "string" || nim.trim().length < 5) {
    errors.push("Field nim wajib diisi (minimal 5 karakter)");
  }
  if (typeof nama !== "string" || nama.trim().length < 2) {
    errors.push("Field nama wajib diisi (minimal 2 karakter)");
  }
  if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    errors.push("Field email wajib diisi dengan format email yang valid");
  }
  if (role !== undefined && (typeof role !== "string" || !ALLOWED_ROLES.includes(role.trim().toLowerCase()))) {
    errors.push(`Field role harus salah satu dari: ${ALLOWED_ROLES.join(", ")}`);
  }

  if (errors.length > 0) {
    return sendError(response, 400, "Data pengguna tidak valid", errors);
  }

  try {
    const baru = await prisma.pengguna.create({
      data: {
        nim: (nim as string).trim(),
        nama: (nama as string).trim(),
        email: (email as string).trim().toLowerCase(),
        role: role !== undefined ? (role as string).trim().toLowerCase() : "mahasiswa",
      },
    });
    return sendSuccess(response, 201, "Pengguna berhasil ditambahkan", baru);
  } catch (error) {
    if (getPrismaErrorCode(error) === "P2002") {
      return sendError(response, 409, "NIM atau email sudah terdaftar");
    }
    throw error;
  }
});

// TODO 3: PATCH /pengguna/:nim untuk mengubah nama, email, atau role.
app.patch("/pengguna/:nim", async (request: Request, response: Response) => {
  const nim = typeof request.params.nim === "string" ? request.params.nim.trim() : "";
  if (nim === "") {
    return sendError(response, 400, "Parameter nim wajib diisi");
  }

  const existing = await prisma.pengguna.findUnique({ where: { nim } });
  if (!existing) {
    return sendError(response, 404, `Pengguna dengan NIM ${nim} tidak ditemukan`);
  }

  const { nama, email, role } = (request.body ?? {}) as {
    nama?: unknown;
    email?: unknown;
    role?: unknown;
  };

  if (nama === undefined && email === undefined && role === undefined) {
    return sendError(response, 400, "Minimal satu field (nama, email, atau role) harus dikirim");
  }

  const errors: string[] = [];
  if (nama !== undefined && (typeof nama !== "string" || nama.trim().length < 2)) {
    errors.push("Field nama minimal 2 karakter");
  }
  if (email !== undefined && (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))) {
    errors.push("Field email harus berformat valid");
  }
  if (role !== undefined && (typeof role !== "string" || !ALLOWED_ROLES.includes(role.trim().toLowerCase()))) {
    errors.push(`Field role harus salah satu dari: ${ALLOWED_ROLES.join(", ")}`);
  }

  if (errors.length > 0) {
    return sendError(response, 400, "Data perubahan pengguna tidak valid", errors);
  }

  try {
    const diperbarui = await prisma.pengguna.update({
      where: { nim },
      data: {
        ...(nama !== undefined && { nama: (nama as string).trim() }),
        ...(email !== undefined && { email: (email as string).trim().toLowerCase() }),
        ...(role !== undefined && { role: (role as string).trim().toLowerCase() }),
      },
    });
    return sendSuccess(response, 200, "Data pengguna berhasil diperbarui", diperbarui);
  } catch (error) {
    if (getPrismaErrorCode(error) === "P2002") {
      return sendError(response, 409, "Email sudah digunakan oleh pengguna lain");
    }
    throw error;
  }
});

// TODO 4: DELETE /pengguna/:nim dengan response 204.
app.delete("/pengguna/:nim", async (request: Request, response: Response) => {
  const nim = typeof request.params.nim === "string" ? request.params.nim.trim() : "";
  if (nim === "") {
    return sendError(response, 400, "Parameter nim wajib diisi");
  }

  const existing = await prisma.pengguna.findUnique({ where: { nim } });
  if (!existing) {
    return sendError(response, 404, `Pengguna dengan NIM ${nim} tidak ditemukan`);
  }

  await prisma.pengguna.delete({ where: { nim } });
  return response.status(204).send();
});

app.use((_request: Request, response: Response) => {
  return sendError(response, 404, "Endpoint tidak ditemukan");
});

app.use((error: Error, _request: Request, response: Response, _next: () => void) => {
  console.error("Kesalahan aplikasi latihan:", error.message);
  return sendError(response, 500, "Terjadi kesalahan pada server");
});

const port = Number(process.env.PORT_LATIHAN ?? 3009);

const shutdown = async () => {
  await prisma.$disconnect();
  process.exit(0);
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

app.listen(port, () => {
  console.log(`Latihan Database API berjalan di http://localhost:${port}`);
});