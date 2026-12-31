/**
 * Wrapper Express yang memasang /openapi.json dan /docs di atas aplikasi P12
 * tanpa mengubah atau menduplikasi source code P12.
 */

import { createRequire } from "node:module";
import type { Express, Request, Response } from "express";
import { halamanDokumentasi } from "./src/docs/halaman.ts";
import { dokumenOpenAPI } from "./src/docs/openapi.ts";

const require = createRequire(import.meta.url);
const express = require("../../Pertemuan-12/Tugas-Ketahanan-Operasional/node_modules/express") as typeof import("express");

export const buatWrapperApp = (p12App: Express): Express => {
  const wrapper = express();
  wrapper.disable("x-powered-by");

  wrapper.get("/openapi.json", (_req: Request, res: Response) => {
    res.setHeader("Cache-Control", "no-store");
    res.status(200).json(dokumenOpenAPI);
  });

  wrapper.get("/docs", (_req: Request, res: Response) => {
    res.setHeader("Cache-Control", "no-store");
    res.status(200).type("html").send(halamanDokumentasi(dokumenOpenAPI));
  });

  wrapper.use(p12App);
  return wrapper;
};
