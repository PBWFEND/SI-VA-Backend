import { app } from "./app.ts";

const port = Number(process.env.PORT ?? 3014);
app.listen(port, () => console.log(`Server P14 Docs berjalan di http://localhost:${port}/docs`));
