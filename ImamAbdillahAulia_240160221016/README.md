# Praktikum Pemrograman Web Backend — SaranaKampus

- **Nama:** Imam Abdillah Aulia
- **NIM:** `240160221016`
- **Kelas:** `SI-VA`
- **Repository Kelas:** `PBWFEND/SI-VA-Backend`
- **Branch:** `240160221016`
- **Studi Kasus Individu:** **SaranaKampus** (Sistem Inventaris & Peminjaman Alat Kampus — entitas `Alat`, `Peminjaman`, `Pengguna`)
- **Studi Kasus Kelompok:** **LaundryKampus** (entitas `Pelanggan`, `Layanan`, `Transaksi`)

## Peta Folder & Port (Pertemuan 1–16)

| Pertemuan | Folder | Topik | Port |
| --- | --- | --- | --- |
| 1 | `Pertemuan_1/` | HTTP, REST, JSON, & Diagram Arsitektur | `3001` |
| 2 | `Pertemuan_2/` | JavaScript Modern & Async/Await | — |
| 3 | `Pertemuan_3/` | Node.js Fundamentals (`http` & `fs`) | `3003` |
| 4 | `Pertemuan_4/` | Express Dasar | `3004` |
| 5 | `Pertemuan_5/` | RESTful API Express | `3005` |
| 6 | `Pertemuan_6/` | Prisma 7 + SQLite CRUD (`Alat`) | `3006` |
| 7 | `Pertemuan_7/` | Arsitektur Service / Controller / Routes | `3007` |
| 8 | `Pertemuan_8/` | UTS Mini Project (`Alat` 1:N `Peminjaman`, `$transaction`) | `3008` |
| 9 | `Pertemuan_9/` | Autentikasi & Hashing Password (`scrypt`) | `3009` |
| 10 | `Pertemuan_10/` | JWT HS256 & Otorisasi RBAC | `3010` |
| 11 | `Pertemuan_11/` | Keamanan API (`helmet`, `cors`, rate limit) | `3011` |
| 12 | `Pertemuan_12/` | Error Handling, JSON Logging & Konfigurasi | `3012` |
| 13 | `Pertemuan_13/` | Unit & Integration Testing (`node:test`) | `3013` |
| 14 | `Pertemuan_14/` | Dokumentasi API OpenAPI 3.1.0 & `/docs` | `3014` |
| 15 | `Pertemuan_15/` | Deployment, Docker, Preflight & Readiness | `3015` |
| 16 | `Pertemuan_16/UAS/` | Final Project UAS SaranaKampus API | `3016` |

## Cara Menjalankan di Windows PowerShell

Untuk proyek TypeScript + Prisma (Pertemuan 6–8 & 16):
```powershell
npm install
Copy-Item .env.example .env
npx prisma@7 migrate dev --name init
npx prisma@7 generate
npm start
```

Untuk proyek tanpa database (Pertemuan 13–15):
```powershell
npm install
npm test
npm run typecheck
```

## Panduan Push ke Repository Kelas (Hanya Folder Sendiri)

```powershell
git checkout -b 240160221016
git add "ImamAbdillahAulia_240160221016"
git status
git commit -m "submit tugas ImamAbdillahAulia_240160221016"
git push -u origin 240160221016
```
