import { app } from "./app.ts";

const port = Number(process.env.PORT ?? 3010);
app.listen(port, () => {
  console.log(`Server P10 JWT & Authorization berjalan di http://localhost:${port}`);
});
