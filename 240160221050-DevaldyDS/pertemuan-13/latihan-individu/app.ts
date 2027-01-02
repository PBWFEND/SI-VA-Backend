import express from "express";
import { beriRequestId } from "./src/middleware/request-context.middleware.js";
import { notFoundHandler } from "./src/middleware/not-found.middleware.js";
import { errorHandler } from "./src/errors/error-handler.js";
import bukuRoutes from "./src/routes/buku.routes.js";

const app = express();

app.use(beriRequestId);
app.use(express.json());

app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "API latihan individu berjalan",
    requestId: req.requestId ?? "-",
  });
});

app.use("/api/buku", bukuRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
