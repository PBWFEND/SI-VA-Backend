
import express from "express";
import { randomUUID } from "node:crypto";
import bukuRoutes from "./routes/buku.routes.ts";

const app = express();

app.use(express.json());

// Middleware Request ID
app.use((_req, res, next) => {
  const requestId = randomUUID();

  res.setHeader("X-Request-Id", requestId);
  res.locals.requestId = requestId;

  next();
});

app.use("/api/buku", bukuRoutes);

export default app;
