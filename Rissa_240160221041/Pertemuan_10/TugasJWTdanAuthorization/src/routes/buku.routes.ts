import { Router } from "express";
import { wajibLogin, periksaRole } from "../middleware/auth.middleware.ts";
import {
  handleGetAll,
  handleGetById,
  handleCreate,
  handleUpdate,
  handleDelete,
} from "../controller/buku.controller.ts";

export const bukuRoutes = Router();

// Publik: semua pengunjung bisa melihat katalog buku
bukuRoutes.get("/", handleGetAll);
bukuRoutes.get("/:id", handleGetById);

// Khusus role "pustakawan": tambah, ubah, dan hapus data buku
bukuRoutes.post("/", wajibLogin, periksaRole("pustakawan"), handleCreate);
bukuRoutes.put("/:id", wajibLogin, periksaRole("pustakawan"), handleUpdate);
bukuRoutes.delete("/:id", wajibLogin, periksaRole("pustakawan"), handleDelete);