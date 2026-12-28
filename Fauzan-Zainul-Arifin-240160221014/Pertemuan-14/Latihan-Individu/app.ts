import express, { type Request, type Response } from "express";
import { beriRequestId, type RequestBerId } from "./src/middleware/request-context.middleware.ts";
import { notFoundMiddleware } from "./src/middleware/not-found.middleware.ts";
import { errorHandler } from "./src/errors/error-handler.ts";
import { docsRoutes } from "./src/routes/docs.routes.ts";
import bukuRouter from "./src/routes/buku.routes.ts";

const app = express();
app.use(beriRequestId);
app.use(express.json());

app.get("/health", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "Server latihan P14 (API Buku) aktif",
    requestId: (req as RequestBerId).requestId ?? "-",
  });
});

app.use(docsRoutes);
app.use("/api/buku", bukuRouter);
app.use(notFoundMiddleware);
app.use(errorHandler);

export { app };
export default app;
