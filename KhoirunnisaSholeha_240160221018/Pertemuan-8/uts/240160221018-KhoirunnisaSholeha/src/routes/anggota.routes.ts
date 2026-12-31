
import { Router } from "express";
import * as anggotaController from "../controller/anggota.controller.ts";

const anggotaRouter = Router();

// Menampilkan daftar seluruh anggota
anggotaRouter.get("/", anggotaController.getAllAnggota);

// Menampilkan detail anggota berdasarkan ID
anggotaRouter.get("/:id", anggotaController.getAnggotaById);

// Mendaftarkan anggota baru
anggotaRouter.post("/", anggotaController.createAnggota);

// Memperbarui informasi anggota
anggotaRouter.patch("/:id", anggotaController.updateAnggota);

// Menghapus data anggota dari sistem
anggotaRouter.delete("/:id", anggotaController.deleteAnggota);

// Export route anggota
export { anggotaRouter as anggotaRoutes };
