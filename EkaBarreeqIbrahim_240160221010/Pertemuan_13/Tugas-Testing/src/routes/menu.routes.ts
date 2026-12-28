import { Router } from "express";
import { handlerDaftarMenu, handlerDetailMenu, handlerHapusMenu, handlerTambahMenu } from "../controller/menu.controller.ts";

const menuRoutes = Router();
menuRoutes.get("/", handlerDaftarMenu);
menuRoutes.get("/:id", handlerDetailMenu);
menuRoutes.post("/", handlerTambahMenu);
menuRoutes.delete("/:id", handlerHapusMenu);

export { menuRoutes };
