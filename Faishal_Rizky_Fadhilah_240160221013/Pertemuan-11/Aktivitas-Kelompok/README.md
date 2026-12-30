# Aktivitas Kelompok — Pertemuan 11: Security Checklist

**Kelompok:** 3  
**Anggota Kelompok:**
1. Devaldy Zikri S
2. Eka Bareeq Ibrahim
3. Faishal Rizky Fadhilah
4. Fauzan Zainul Arifin

## Security Checklist (§18)

| Item | Risiko yang Dicegah | Konfigurasi | Perintah `curl` Bukti |
| :--- | :--- | :--- | :--- |
| Security Headers | MIME sniffing, clickjacking, kebocoran referrer | `securityHeaders` (`nosniff`, `DENY`, `no-referrer`, CSP) | `curl -i http://localhost:3011/health` |
| CORS Selektif | Akses lintas origin tak diinginkan di browser | Allowlist `CORS_ORIGIN` | `curl -i -H "Origin: https://evil.example.com" http://localhost:3011/health` |
| Rate Limiting | Brute-force & penyalahgunaan POST | `postBukuLimiter` (max 3/menit → `429`) | Kirim 4x `curl -i -X POST http://localhost:3011/api/buku ...` |
| Input Validation | Data rusak & payload ekstrem | `validasiBuku` (`judul` ≥ 3, ≤ 100) | `curl -i -X POST http://localhost:3011/api/buku -H "Content-Type: application/json" -d '{"judul":"AI","penulis":"F","stok":1}'` |
| Batas Body | DoS memori payload besar | `express.json({ limit: "10kb" })` → `413` | Kirim JSON > 10kb |
| Secret Management | Kebocoran kredensial | `.env` di `.gitignore`, `.env.example` placeholder | `git status` |

## Review Antarkelompok
> **Status: Belum Dilaksanakan / Belum Tersedia Bukti.**
