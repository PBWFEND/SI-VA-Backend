import { app } from "./app.ts";

const PORT = Number(process.env.PORT) || 3013;
app.listen(PORT, () => {
  console.log(`Server Latihan P13 (API Buku) berjalan di http://localhost:${PORT}`);
});
