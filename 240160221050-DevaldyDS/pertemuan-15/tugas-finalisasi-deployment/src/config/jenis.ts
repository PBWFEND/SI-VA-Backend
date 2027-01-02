export type Lingkungan = "development" | "production" | "test";
export type TingkatLog = "debug" | "info" | "warn" | "error";

export interface Konfigurasi {
  readonly lingkungan: Lingkungan;
  readonly port: number;
  readonly versi: string;
  readonly namaAplikasi: string;
  readonly logLevel: TingkatLog;
  readonly databaseUrl: string;
  readonly corsOrigin: string;
}
