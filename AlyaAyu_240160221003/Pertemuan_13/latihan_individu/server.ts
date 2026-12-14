import { app } from "./app.ts";

const port = 3013;

app.listen(port, () => {
  process.stdout.write(`server berjalan pada http://localhost:${port}\n`);
});
