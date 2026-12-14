import express, { type Request, type Response } from "express";
import { authRoutes } from "./src/routes/auth.routes.ts";

const app = express();
app.disable("x-powered-by");
app.use(express.json());

app.get("/health", (_request: Request, response: Response) => {
  response.status(200).json({ success: true, data: { status: "up" } });
});

app.use("/auth", authRoutes);

app.use((_request: Request, response: Response) => {
  response.status(404).json({ success: false, message: "Endpoint tidak ditemukan" });
});

app.use((error: Error, _request: Request, response: Response, _next: (error?: unknown) => void) => {
  if (error instanceof SyntaxError && "body" in error) {
    response.status(400).json({ success: false, message: "Format JSON tidak valid" });
    return;
  }
  console.error("Kesalahan aplikasi:", error.message);
  response.status(500).json({ success: false, message: "Terjadi kesalahan pada server" });
});

export { app };
