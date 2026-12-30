# Tugas Ketahanan Operasional — Pertemuan 12

**Mahasiswa:** Faishal Rizky Fadhilah (`240160221013`) — Kelas SI-VA

Menerapkan `AppError` (`VALIDATION_ERROR`, `NOT_FOUND`, `CONFLICT`, `FORBIDDEN`, `INTERNAL`), error handler terpusat, logger JSON terstruktur dengan redaksi `[REDACTED]`, `X-Request-Id`, validasi environment terpusat (`env.ts`), dan graceful shutdown `SIGINT`/`SIGTERM`.

## Menjalankan Test
```bash
node --test --experimental-strip-types tests/resilience.test.ts
```
