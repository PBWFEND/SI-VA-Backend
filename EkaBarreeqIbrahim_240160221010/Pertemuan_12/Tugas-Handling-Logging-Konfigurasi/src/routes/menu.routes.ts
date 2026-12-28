import { Router } from "express";
import { handlerDaftarMenu, handlerDetailMenu, handlerHapusMenu, handlerTambahMenu, handlerUbahMenu } from "../controller/menu.controller.ts";

const menuRoutes = Router();
menuRoutes.get("/", handlerDaftarMenu);
menuRoutes.get("/:id", handlerDetailMenu);
menuRoutes.post("/", handlerTambahMenu);
menuRoutes.patch("/:id", handlerUbahMenu);
menuRoutes.delete("/:id", handlerHapusMenu);

export { menuRoutes };
