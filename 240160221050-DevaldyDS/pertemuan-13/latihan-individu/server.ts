import app from "./app.js";

const port = Number(process.env.PORT) || 3013;

app.listen(port, () => {
  console.log(`Server latihan individu berjalan di http://localhost:${port}`);
});
