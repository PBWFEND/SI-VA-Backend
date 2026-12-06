import "dotenv/config";
import app from "./app";

const PORT = Number(process.env.PORT) || 3010;

if (!process.env.JWT_SECRET || Buffer.byteLength(process.env.JWT_SECRET) < 32) {
  throw new Error("JWT_SECRET wajib tersedia dan minimal 32 byte");
}

app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});