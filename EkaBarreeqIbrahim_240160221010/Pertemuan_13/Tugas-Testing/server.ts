import { app } from "./app.ts";

const port = Number(process.env.PORT ?? 3013);
app.listen(port, () => {
  console.log(`Server E-Warung Kampus (Pertemuan 13) berjalan di http://localhost:${port}`);
});
