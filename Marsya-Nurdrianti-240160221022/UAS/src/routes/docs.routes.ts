import { Router, type Request, type Response } from "express";
import { openApiDocument } from "../docs/openapi.ts";

export function createDocsRouter(): Router {
  const router = Router();

  router.get("/openapi.json", (_req: Request, res: Response) => {
    res.setHeader("Cache-Control", "no-cache");
    res.status(200).json(openApiDocument);
  });

  router.get("/docs", (_req: Request, res: Response) => {
    res.status(200).type("html").send(`<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>UAS SI-VA — Dokumentasi API Absensi Mahasiswa</title>
  <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css" />
  <style>body{margin:0;background:#fafafa}.topbar{display:none}</style>
</head>
<body>
  <div id="swagger-ui"></div>
  <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
  <script>
    window.onload = () => SwaggerUIBundle({ url: "/openapi.json", dom_id: "#swagger-ui", deepLinking: true });
  </script>
</body>
</html>`);
  });

  return router;
}
