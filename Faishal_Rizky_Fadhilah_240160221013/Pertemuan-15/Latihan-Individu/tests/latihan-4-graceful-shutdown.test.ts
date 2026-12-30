/**
 * Latihan 4 P15 (§19.4):
 * Demonstrasi graceful shutdown saat sinyal penutupan diterima ketika request sedang berjalan.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../../Tugas-Finalisasi-dan-Deployment/app.ts";

describe("P15 Latihan 4 — Graceful Shutdown saat Request Aktif", () => {
  it("menunggu request selesai sebelum server.close() memanggil callback", async () => {
    const app = createApp(async () => true);
    let requestArrived!: () => void;
    const arrived = new Promise<void>((resolve) => {
      requestArrived = resolve;
    });

    app.get("/slow", (_req, res) => {
      requestArrived();
      setTimeout(() => res.status(200).json({ ok: true }), 80);
    });

    const server = app.listen(0);
    const addr = server.address();
    const base = `http://127.0.0.1:${typeof addr === "object" && addr ? addr.port : 0}`;

    const reqPromise = fetch(`${base}/slow`);
    await arrived; // pastikan request sudah aktif diterima server sebelum shutdown dimulai

    let closedAfterResponse = false;
    const closePromise = new Promise<void>((resolve) => {
      server.close(() => {
        closedAfterResponse = true;
        resolve();
      });
    });

    const res = await reqPromise;
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { ok: true });
    await closePromise;
    assert.equal(closedAfterResponse, true);
  });
});
