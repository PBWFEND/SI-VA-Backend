# Latihan Individu 5 & 6 — Pertemuan 12

## Latihan 5 — `uncaughtException` vs `unhandledRejection`
- **`uncaughtException`:** Menandakan kondisi sinkron proses sudah tidak terduga/korup (state memori atau resource bisa rusak). Praktik aman adalah mencatat log error, melakukan cleanup singkat, lalu **menghentikan proses** agar orchestrator menyalakan instance bersih.
- **`unhandledRejection`:** Berasal dari Promise asynchronous yang gagal tanpa `.catch()`. Tidak selalu merusak state global proses sehingga kebijakan penanganannya bergantung pada konteks (log lengkap terlebih dahulu; hanya exit pada error fatal).

## Latihan 6 — Contoh Environment Salah Saat Startup
Saat menjalankan `bacaKonfigurasi({ PORT: "70000", LOG_LEVEL: "verbose", SHUTDOWN_TIMEOUT_MS: "10" })`, proses langsung berhenti dengan pesan gabungan:
```text
Konfigurasi environment tidak valid:
- PORT tidak valid: "70000" (harus bilangan bulat 1..65535)
- LOG_LEVEL tidak valid: "verbose" (pilihan: debug, info, warn, error)
- SHUTDOWN_TIMEOUT_MS tidak valid: "10" (minimal 100)
```
