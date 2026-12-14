import { Router } from "express";
import { autentikasiWajib, periksaRole } from "../middleware/auth.middleware.ts";
import {
  handlerDaftarPengguna,
  handlerDashboardStaf,
  handlerProfilSaya,
} from "../controller/protected.controller.ts";

const protectedRoutes = Router();

protectedRoutes.use(autentikasiWajib);

protectedRoutes.get("/me", handlerProfilSaya);
protectedRoutes.get("/pengguna", periksaRole("dosen"), handlerDaftarPengguna);
protectedRoutes.get("/staf", periksaRole("staf"), handlerDashboardStaf);

export { protectedRoutes };
