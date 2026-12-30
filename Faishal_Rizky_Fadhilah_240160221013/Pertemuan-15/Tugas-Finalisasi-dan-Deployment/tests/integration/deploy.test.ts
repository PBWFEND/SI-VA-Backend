import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../../app.ts";

describe("Integration Test — /health dan /ready P15", () => {
  it("/health selalu 200 dan /ready mengembalikan 503 ketika DB tidak siap", async () => {
    const app = createApp(async () => false);
    const server = app.listen(0);
    try {
      const addr = server.address();
      const base = `http://127.0.0.1:${typeof addr === "object" && addr ? addr.port : 0}`;
      assert.equal((await fetch(`${base}/health`)).status, 200);
      assert.equal((await fetch(`${base}/ready`)).status, 503);
    } finally {
      await new Promise<void>((resolve, reject) => server.close((e) => (e ? reject(e) : resolve())));
    }
  });
});
