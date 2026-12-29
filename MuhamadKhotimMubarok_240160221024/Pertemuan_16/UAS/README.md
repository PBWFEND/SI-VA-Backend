# Pengumpulan UAS — RuangLab Kampus API

- **Nama:** Muhamad Khotim Mubarok
- **NIM:** `240160221024`
- **Kelas:** `SI-VA`
- **Repository:** `PBWFEND/SI-VA-Backend`
- **Branch:** `240160221024`
- **Studi Kasus:** **RuangLab Kampus** (Sistem Reservasi Ruang & Laboratorium Kampus)

## Menjalankan Proyek
```powershell
npm install
Copy-Item .env.example .env
npx prisma@7 migrate dev --name init
npx prisma@7 generate
npm run seed
npm start
```

## Pengujian
| Perintah | Deskripsi |
| --- | --- |
| `npm run typecheck` | Pemeriksaan tipe TypeScript |
| `npm test` | Menjalankan unit test |
| `npm run build` | Kompilasi ke `dist/` |
| `npm run cek:uas` | Verifikasi endpoint `/health`, `/ready`, `/openapi.json`, `/api/ruang` |
