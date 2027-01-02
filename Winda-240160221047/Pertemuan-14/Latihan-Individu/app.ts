import express from "express";
import { bukuRoutes } from "./src/routes/buku.routes.ts";
import docsRoutes from "./src/routes/docs.routes.ts";
import { beriRequestId } from "./src/middleware/request-context.middleware.ts";
import { tanganiTidakDitemukan } from "./src/middleware/not-found.middleware.ts";
import { errorHandler } from "./src/errors/error-handler.ts";

const app = express();

// Middleware untuk membuat ID setiap request.
app.use(beriRequestId);

// Middleware untuk membaca JSON.
app.use(express.json({ limit: "100kb" }));

// Endpoint pemeriksaan server.
app.get("/health", (_request, response) => {
  response.status(200).json({
    success: true,
    message: "Server berjalan",
    requestId: response.getHeader("X-Request-Id"),
  });
});

// Dokumentasi API.
app.use("/", docsRoutes);

// Endpoint buku.
app.use("/api/buku", bukuRoutes);

// Menangani endpoint yang tidak ditemukan.
app.use(tanganiTidakDitemukan);

// Menangani seluruh error.
app.use(errorHandler);

export { app };
