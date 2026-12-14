import app from "./app.js";

const PORT = Number(process.env.PORT ?? 3006);

app.listen(PORT, () => {
  console.log(`Server Perpustakaan berjalan di http://localhost:${PORT}`);
});
