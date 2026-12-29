import assert from "node:assert/strict";
import type { Server } from "node:http";
import { describe, it } from "node:test";
import { createProcessLifecycleHandlers } from "../../src/config/shutdown.ts";
import { createLogger } from "../../src/logger/logger.ts";

describe("Unit Test — Graceful Shutdown & Process Lifecycle Handlers", () => {
  it("menutup server HTTP dan memutus koneksi database sebelum exit(0)", async () => {
    const events: string[] = [];
    let exitCode: number | undefined;

    const fakeServer = {
      close(cb?: (err?: Error) => void) {
        events.push("server.close");
        cb?.();
        return this;
      },
    } as Pick<Server, "close">;

    const logger = createLogger({
      level: "error",
      writeOut: () => undefined,
      writeErr: () => undefined,
    });

    const lifecycle = createProcessLifecycleHandlers({
      server: fakeServer,
      disconnectDb: async () => {
        events.push("prisma.disconnect");
      },
      logger,
      timeoutMs: 1000,
      exit: (code) => {
        exitCode = code;
        events.push(`exit(${code})`);
      },
    });

    await lifecycle.shutdown("SIGTERM", 0);

    assert.equal(lifecycle.isShuttingDown(), true);
    assert.equal(exitCode, 0);
    assert.deepEqual(events, ["server.close", "prisma.disconnect", "exit(0)"]);
  });

  it("mengabaikan sinyal shutdown kedua ketika proses penutupan sudah berjalan", async () => {
    let closeCalls = 0;
    let releaseClose: (() => void) | undefined;

    const fakeServer = {
      close(cb?: (err?: Error) => void) {
        closeCalls += 1;
        releaseClose = () => cb?.();
        return this;
      },
    } as Pick<Server, "close">;

    const logger = createLogger({
      level: "error",
      writeOut: () => undefined,
      writeErr: () => undefined,
    });

    const lifecycle = createProcessLifecycleHandlers({
      server: fakeServer,
      disconnectDb: async () => undefined,
      logger,
      timeoutMs: 1000,
      exit: () => undefined,
    });

    const first = lifecycle.shutdown("SIGTERM", 0);
    await lifecycle.shutdown("SIGINT", 0);
    assert.equal(closeCalls, 1);

    releaseClose?.();
    await first;
  });

  it("menghentikan proses dengan exit(1) ketika uncaughtException terjadi", async () => {
    const errors: string[] = [];
    let exitCode: number | undefined;

    const fakeServer = {
      close(cb?: (err?: Error) => void) {
        cb?.();
        return this;
      },
    } as Pick<Server, "close">;

    const logger = createLogger({
      level: "error",
      writeOut: () => undefined,
      writeErr: (line) => errors.push(line),
    });

    const lifecycle = createProcessLifecycleHandlers({
      server: fakeServer,
      disconnectDb: async () => undefined,
      logger,
      timeoutMs: 1000,
      exit: (code) => {
        exitCode = code;
      },
    });

    lifecycle.handleUncaughtException(new Error("Kesalahan fatal simulasi"));
    await new Promise((resolve) => setTimeout(resolve, 20));

    assert.equal(exitCode, 1);
    assert.ok(errors.some((line) => line.includes("Uncaught exception fatal terdeteksi")));
  });

  it("memaksa exit(1) ketika graceful shutdown melewati batas timeoutMs", async () => {
    let exitCode: number | undefined;

    const hangingServer = {
      close() {
        return this;
      },
    } as Pick<Server, "close">;

    const logger = createLogger({
      level: "error",
      writeOut: () => undefined,
      writeErr: () => undefined,
    });

    const lifecycle = createProcessLifecycleHandlers({
      server: hangingServer,
      disconnectDb: async () => undefined,
      logger,
      timeoutMs: 40,
      exit: (code) => {
        exitCode = code;
      },
    });

    void lifecycle.shutdown("SIGTERM", 0);
    await new Promise((resolve) => setTimeout(resolve, 90));

    assert.equal(exitCode, 1);
  });
});
