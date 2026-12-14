# Tugas Authentication — Sistem Informasi Perpustakaan (Pertemuan 9)

- **Nama:** Alya Ayu Meysha
- **NIM:** 240160221003
- **Mata Kuliah:** Pemrograman Berbasis Web Back End (SI-VA Backend)
- **Port Default:** `3009`

---

## 1. Deskripsi

Project ini mengembangkan mini project UTS Sistem Informasi Perpustakaan (Pertemuan 8) dengan menambahkan modul **Authentication** sesuai instruksi **Pertemuan 9**:

- `POST /auth/register`: mendaftarkan akun pengguna baru dengan password hashing `scrypt` (`node:crypto`) + salt acak 16 byte per akun (disimpan sebagai `scrypt$<salt-hex>$<derived-key-hex>`) dan unique constraint `email`.
- `POST /auth/login`: memverifikasi kredensial menggunakan `timingSafeEqual` dengan pesan error seragam (`401 Unauthorized`) agar tidak membocorkan keberadaan akun.
- Seluruh response `register` dan `login` hanya mengembalikan profil publik (`id`, `nama`, `email`, `role`, `createdAt`) tanpa `passwordHash`.
- Resource UTS (`GET/POST/PATCH/DELETE` pada `/buku` dan `/anggota`) tetap dipertahankan.

---

## 2. Struktur Project

```text
tugas_authentication/
├── prisma/
│   ├── migrations/
│   └── schema.prisma
├── src/
│   ├── controller/
│   │   ├── anggota.controller.ts
│   │   ├── auth.controller.ts
│   │   └── buku.controller.ts
│   ├── routes/
│   │   ├── anggota.routes.ts
│   │   ├── auth.routes.ts
│   │   └── buku.routes.ts
│   └── service/
│       ├── anggota.service.ts
│       ├── auth.service.ts
│       └── buku.service.ts
├── .env.example
├── .gitignore
├── app.ts
├── client.ts
├── prisma.config.ts
├── package.json
├── tsconfig.json
├── server.ts
└── README.md
```

---

## 3. Cara Menjalankan

```bash
npm install
cp .env.example .env
npx prisma migrate dev --name init
npx prisma generate
npm start
```

---

## 4. Endpoint Authentication & Resource

| Method | Endpoint | Deskripsi | Sukses | Gagal |
|---|---|---|---|---|
| `GET` | `/health` | Status server | `200` | - |
| `POST` | `/auth/register` | Registrasi akun (`nama`, `email`, `password` ≥ 8 karakter) | `201` | `400`, `409` |
| `POST` | `/auth/login` | Verifikasi login (`email`, `password`) | `200` | `400`, `401` |
| `GET/POST/PATCH/DELETE` | `/buku`, `/buku/:id` | CRUD Buku (dari UTS) | `200`/`201`/`204` | `400`/`404`/`409` |
| `GET/POST/PATCH/DELETE` | `/anggota`, `/anggota/:id` | CRUD Anggota (dari UTS) | `200`/`201`/`204` | `400`/`404`/`409` |

---

## 5. Contoh Pengujian

```bash
# Register valid
curl -i -X POST http://localhost:3009/auth/register \
  -H "Content-Type: application/json" \
  -d '{"nama":"Alya Ayu Meysha","email":"alya@example.test","password":"password-kuat-123"}'

# Login valid
curl -i -X POST http://localhost:3009/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"alya@example.test","password":"password-kuat-123"}'

# Login password salah (401)
curl -i -X POST http://localhost:3009/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"alya@example.test","password":"salah-password"}'

# Register email duplikat (409)
curl -i -X POST http://localhost:3009/auth/register \
  -H "Content-Type: application/json" \
  -d '{"nama":"Alya Ayu Meysha","email":"alya@example.test","password":"password-kuat-123"}'
```
