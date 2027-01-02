import { Router } from "express";
import { prisma } from "../../client.js";
import { authenticate, authorize } from "../auth/auth.middleware.js";
import { notFoundError, validationError } from "../errors/app-error.js";
import { postBukuLimiter } from "../middleware/security.middleware.js";
import {
  middlewareValidasiBukuBaru,
  middlewareValidasiBukuUpdate,
  validasiParamId,
  validasiQueryMinStok,
  type DataBukuBaru,
  type DataBukuUpdate,
} from "../validation/buku.validation.js";

const bukuRoutes = Router();
const selectBuku = { id: true, judul: true, penulis: true, tahun: true, stok: true };

const ambilId = (rawParam: string | string[] | undefined): number => {
  const nilai = Array.isArray(rawParam) ? rawParam[0] : rawParam;
  const hasil = validasiParamId(nilai);
  if (!hasil.ok) throw validationError(hasil.details, "Validasi input gagal");
  return hasil.data;
};

bukuRoutes.use(authenticate);

bukuRoutes.get("/", async (req, res) => {
  const hasilQuery = validasiQueryMinStok(req.query.minStok);
  if (!hasilQuery.ok) {
    throw validationError(hasilQuery.details, "Validasi input gagal");
  }

  const data = await prisma.buku.findMany({
    where: hasilQuery.data !== undefined ? { stok: { gte: hasilQuery.data } } : undefined,
    orderBy: { id: "asc" },
    select: selectBuku,
  });

  res.status(200).json({
    success: true,
    message: "Berhasil mengambil daftar buku",
    data,
    requestId: req.requestId ?? "-",
  });
});

bukuRoutes.get("/:id", async (req, res) => {
  const id = ambilId(req.params.id);
  const buku = await prisma.buku.findUnique({ where: { id }, select: selectBuku });
  if (!buku) throw notFoundError(`Buku dengan id ${id} tidak ditemukan`);

  res.status(200).json({
    success: true,
    message: "Berhasil mengambil detail buku",
    data: buku,
    requestId: req.requestId ?? "-",
  });
});

bukuRoutes.post(
  "/",
  authorize("admin"),
  postBukuLimiter,
  middlewareValidasiBukuBaru,
  async (req, res) => {
    const payload = req.body as DataBukuBaru;
    const buku = await prisma.buku.create({ data: payload, select: selectBuku });

    res.status(201).json({
      success: true,
      message: "Buku berhasil ditambahkan",
      data: buku,
      requestId: req.requestId ?? "-",
    });
  },
);

bukuRoutes.patch(
  "/:id",
  authorize("admin"),
  middlewareValidasiBukuUpdate,
  async (req, res) => {
    const id = ambilId(req.params.id);
    const payload = req.body as DataBukuUpdate;
    const buku = await prisma.buku.update({
      where: { id },
      data: payload,
      select: selectBuku,
    });

    res.status(200).json({
      success: true,
      message: "Buku berhasil diperbarui",
      data: buku,
      requestId: req.requestId ?? "-",
    });
  },
);

bukuRoutes.delete("/:id", authorize("admin"), async (req, res) => {
  const id = ambilId(req.params.id);
  await prisma.buku.delete({ where: { id } });
  res.status(204).end();
});

export default bukuRoutes;
