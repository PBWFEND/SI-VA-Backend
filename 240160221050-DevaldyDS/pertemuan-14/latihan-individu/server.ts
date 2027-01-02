import app from "./app.js";

const port = Number(process.env.PORT ?? 3009);
app.listen(port, () => {
  console.log(`Server Latihan Individu berjalan di http://localhost:${port}`);
});
