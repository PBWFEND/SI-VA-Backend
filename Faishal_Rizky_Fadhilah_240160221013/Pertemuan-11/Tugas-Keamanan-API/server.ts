import { app } from "./app.ts";

const port = Number(process.env.PORT ?? 3011);
app.listen(port, () => {
  console.log(`Server P11 Keamanan API berjalan di http://localhost:${port}`);
});
