import { Router } from "express";
import { autentikasiWajib, periksaRole } from "../middleware/auth.middleware.ts";
import {
  handlerDaftarPengguna,
  handlerProfilSaya,
  handlerRingkasanStaf,
} from "../controller/protected.controller.ts";

const protectedRoutes = Router();

// Semua endpoint pada router ini wajib membawa JWT Bearer valid
protectedRoutes.use(autentikasiWajib);

// Dapat diakses seluruh pengguna terautentikasi
protectedRoutes.get("/me", handlerProfilSaya);

// Khusus role staf / pengurus / admin / dosen (mendukung latihan role ketiga staf)
protectedRoutes.get("/staf", periksaRole("staf", "pengurus", "admin", "dosen"), handlerRingkasanStaf);

// Khusus role admin / dosen
protectedRoutes.get("/pengguna", periksaRole("admin", "dosen"), handlerDaftarPengguna);

export default protectedRoutes;
export { protectedRoutes };

