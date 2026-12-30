# Tugas Finalisasi dan Deployment — Pertemuan 15

**Mahasiswa:** Faishal Rizky Fadhilah (`240160221013`) — Kelas SI-VA

Mencakup: `tsconfig.build.json`, validasi environment terpusat (`src/config/env.ts`), endpoint `/health` & `/ready` (`src/health/kesiapan.ts`), graceful shutdown `SIGINT`/`SIGTERM` (`server.ts`), skrip `scripts/preflight.ts`, `Dockerfile` multi-stage, `compose.yaml`, `.dockerignore`, `.env.example`, `.gitignore`, dan test suite.

## Variabel Environment
| Variabel | Default (dev) | Wajib di Production |
| :--- | :--- | :---: |
| `NODE_ENV` | `development` | Ya |
| `PORT` | `3015` | Ya |
| `DATABASE_URL` | `file:./prisma/dev.db` | Ya |
| `CORS_ORIGIN` | `http://localhost:5173` | Ya |
| `BATAS_TUTUP_MS` | `5000` | Ya |

## Menjalankan Pengujian & Preflight
```bash
node --test --experimental-strip-types tests/unit/konfigurasi.test.ts tests/unit/kesiapan.test.ts tests/integration/deploy.test.ts
node --experimental-strip-types scripts/preflight.ts
```
