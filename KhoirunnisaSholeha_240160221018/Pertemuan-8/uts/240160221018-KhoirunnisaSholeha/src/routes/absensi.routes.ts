
import { Router } from "express";
import { absensiController } from "../controller/absensi.controller.ts";

const absensiRouter = Router();

// Menampilkan seluruh catatan absensi
absensiRouter.get("/", absensiController.getAll);

// Menampilkan detail absensi menggunakan ID
absensiRouter.get("/:id", absensiController.getById);

// Menyimpan catatan absensi baru
absensiRouter.post("/", absensiController.create);

// Mengubah sebagian informasi absensi
absensiRouter.patch("/:id", absensiController.update);

// Menghapus catatan absensi berdasarkan ID
absensiRouter.delete("/:id", absensiController.delete);

// Export router agar dapat digunakan pada aplikasi utama
export default absensiRouter;
export { absensiRouter as router };
