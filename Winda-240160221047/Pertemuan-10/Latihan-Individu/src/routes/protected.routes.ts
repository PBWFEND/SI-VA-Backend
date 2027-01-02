import { Router } from "express";
import { autentikasiWajib, periksaRole } from "../middleware/auth.middleware.ts";
import { handlerDaftarPengguna, handlerProfilSaya } from "../controller/protected.controller.ts";

const protectedRoutes = Router();

protectedRoutes.use(autentikasiWajib);

protectedRoutes.get("/me", handlerProfilSaya);

protectedRoutes.get("/pengguna", periksaRole("dosen"), handlerDaftarPengguna);

// Endpoint khusus staf
protectedRoutes.get("/staf", periksaRole("staf"), (request, response) => {
  response.json({
    success: true,
    message: "Selamat datang, staf!",
  });
});

export { protectedRoutes };