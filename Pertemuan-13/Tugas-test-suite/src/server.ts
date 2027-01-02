import app from "./app.ts";

const PORT = 3013;

app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});
