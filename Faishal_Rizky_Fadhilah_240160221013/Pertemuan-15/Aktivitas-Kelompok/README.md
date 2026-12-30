# Aktivitas Kelompok — Pertemuan 15: Kesiapan Production

**Kelompok:** 3  
**Anggota Kelompok:**
1. Devaldy Zikri S
2. Eka Bareeq Ibrahim
3. Faishal Rizky Fadhilah
4. Fauzan Zainul Arifin

Artefak finalisasi production kelompok tersedia di [`../Tugas-Finalisasi-dan-Deployment/`](../Tugas-Finalisasi-dan-Deployment/README.md):
- `tsconfig.build.json` (`dist/server.js`)
- `src/config/env.ts` (validasi environment lengkap + masking `DATABASE_URL`)
- `/health` (liveness) & `/ready` (readiness `200`/`503`)
- `scripts/preflight.ts` (exit code `0`/`1`)
- `Dockerfile` multi-stage, `compose.yaml`, `.dockerignore`, `.env.example`, `.gitignore`

## Review Antarkelompok
> **Status: Belum Dilaksanakan / Belum Tersedia Bukti.**
