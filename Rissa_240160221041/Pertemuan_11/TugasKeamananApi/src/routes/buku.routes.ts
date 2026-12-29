import { Router } from "express";
import { wajibLogin, periksaRole } from "../middleware/auth.middleware.ts";
import { pembatasiMutasiBuku } from "../middleware/security.middleware.ts";
import {
  validasiBodyBuku,
  validasiParamId,
  validasiQueryBuku,
} from "../middleware/validation.middleware.ts";
import {
  handleGetAll,
  handleGetById,
  handleCreate,
  handleUpdate,
  handleDelete,
} from "../controller/buku.controller.ts";

export const bukuRoutes = Router();

// Publik: semua pengunjung bisa melihat katalog buku (dengan validasi query & param ID)
bukuRoutes.get("/", validasiQueryBuku, handleGetAll);
bukuRoutes.get("/:id", validasiParamId, handleGetById);

// Khusus role "pustakawan": tambah, ubah, dan hapus data buku (dengan rate limit & validasi)
bukuRoutes.post("/", pembatasiMutasiBuku, wajibLogin, periksaRole("pustakawan"), validasiBodyBuku, handleCreate);
bukuRoutes.put("/:id", pembatasiMutasiBuku, wajibLogin, periksaRole("pustakawan"), validasiParamId, validasiBodyBuku, handleUpdate);
bukuRoutes.delete("/:id", pembatasiMutasiBuku, wajibLogin, periksaRole("pustakawan"), validasiParamId, handleDelete);