import { Router } from "express";
import { autentikasiWajib, periksaRole } from "../middleware/auth.middleware.ts";
import {
  handlerDaftarPengguna,
  handlerProfilSaya,
  handlerRingkasanStaf,
} from "../controller/protected.controller.ts";

const protectedRoutes = Router();

protectedRoutes.use(autentikasiWajib);

protectedRoutes.get("/me", handlerProfilSaya);
protectedRoutes.get("/staf", periksaRole("staf", "pengurus", "admin", "dosen"), handlerRingkasanStaf);
protectedRoutes.get("/pengguna", periksaRole("admin", "dosen"), handlerDaftarPengguna);

export default protectedRoutes;
export { protectedRoutes };
