import { app } from "./app.ts";

const PORT = Number(process.env.PORT) || 3014;
app.listen(PORT, () => {
  console.log(`Server Latihan P14 (API Buku) berjalan di http://localhost:${PORT}`);
});
