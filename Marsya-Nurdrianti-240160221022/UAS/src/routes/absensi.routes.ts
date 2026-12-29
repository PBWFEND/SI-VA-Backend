import { Router } from "express";
import {
  getAbsensiDetail,
  getAbsensiList,
  getMyAbsensi,
  getSesiDetail,
  getSesiList,
  patchAbsensi,
  patchSesi,
  postAbsensi,
  postSesi,
  removeAbsensi,
  removeSesi,
} from "../controllers/absensi.controller.ts";
import { autentikasiWajib, periksaRole } from "../middlewares/auth.ts";

export function createSesiRouter(): Router {
  const router = Router();
  router.use(autentikasiWajib);

  router.get("/", getSesiList);
  router.get("/:id", getSesiDetail);
  router.post("/", periksaRole("ADMIN", "DOSEN"), postSesi);
  router.patch("/:id", periksaRole("ADMIN", "DOSEN"), patchSesi);
  router.delete("/:id", periksaRole("ADMIN"), removeSesi);

  return router;
}

export function createAbsensiRouter(): Router {
  const router = Router();
  router.use(autentikasiWajib);

  router.get("/me", getMyAbsensi);
  router.get("/", periksaRole("ADMIN", "DOSEN"), getAbsensiList);
  router.post("/", periksaRole("MAHASISWA"), postAbsensi);
  router.get("/:id", getAbsensiDetail);
  router.patch("/:id", periksaRole("ADMIN", "DOSEN"), patchAbsensi);
  router.delete("/:id", periksaRole("ADMIN"), removeAbsensi);

  return router;
}
