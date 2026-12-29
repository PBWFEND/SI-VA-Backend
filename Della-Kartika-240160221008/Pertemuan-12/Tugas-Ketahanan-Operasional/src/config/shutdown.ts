import type { Server } from "node:http";
import type { StructuredLogger } from "../logger/logger.ts";

export interface ShutdownDependencies {
  server: Pick<Server, "close">;
  disconnectDb: () => Promise<void>;
  logger: StructuredLogger;
  timeoutMs: number;
  exit?: (code: number) => void;
}

/**
 * Mengatur mekanisme graceful shutdown, unhandledRejection, dan uncaughtException.
 */
export function createProcessLifecycleHandlers(deps: ShutdownDependencies) {
  const exit = deps.exit ?? ((code: number) => process.exit(code));
  let isShuttingDown = false;

  async function shutdown(reason: string, exitCode = 0): Promise<void> {
    if (isShuttingDown) {
      deps.logger.warn("Shutdown sudah berjalan, mengabaikan sinyal tambahan", {
        context: { reason },
      });
      return;
    }

    isShuttingDown = true;
    deps.logger.warn("Memulai graceful shutdown server", {
      context: { reason, timeoutMs: deps.timeoutMs },
    });

    const forceTimer = setTimeout(() => {
      deps.logger.error(
        "Graceful shutdown melewati batas waktu, menghentikan proses secara paksa",
        { context: { reason, timeoutMs: deps.timeoutMs } }
      );
      exit(1);
    }, deps.timeoutMs);
    forceTimer.unref();

    await new Promise<void>((resolve) => {
      deps.server.close(async (serverErr) => {
        if (serverErr) {
          deps.logger.error("Terjadi kesalahan saat menutup HTTP server", {
            context: { error: serverErr },
          });
        } else {
          deps.logger.info(
            "HTTP server berhenti menerima request baru dan seluruh request aktif selesai"
          );
        }

        try {
          await deps.disconnectDb();
          deps.logger.info("Koneksi Prisma database berhasil diputuskan");
        } catch (dbErr) {
          deps.logger.error("Gagal memutuskan koneksi Prisma database", {
            context: { error: dbErr },
          });
          clearTimeout(forceTimer);
          resolve();
          exit(1);
          return;
        }

        clearTimeout(forceTimer);
        resolve();
        exit(serverErr ? 1 : exitCode);
      });
    });
  }

  function handleUnhandledRejection(reason: unknown): void {
    deps.logger.error("Unhandled promise rejection terdeteksi", {
      context: { reason },
    });
  }

  function handleUncaughtException(error: Error): void {
    deps.logger.error(
      "Uncaught exception fatal terdeteksi, menghentikan aplikasi secara terkendali",
      {
        context: { error },
      }
    );
    void shutdown("uncaughtException", 1);
  }

  return {
    shutdown,
    handleUnhandledRejection,
    handleUncaughtException,
    isShuttingDown: () => isShuttingDown,
  };
}
