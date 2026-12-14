# Latihan Individu — Pertemuan 10 (JWT dan Authorization)

- **Nama:** Alya Ayu Meysha
- **NIM:** 240160221003
- **Mata Kuliah:** Pemrograman Berbasis Web Back End (SI-VA Backend)

---

## 1. Penambahan Role Ketiga (`staf`) dan Endpoint Khusus

- Ditambahkan handler `handlerDashboardStaf` pada `src/controller/protected.controller.ts` dan didaftarkan pada `src/routes/protected.routes.ts` di `GET /protected/staf` dengan middleware `autentikasiWajib` dan `periksaRole("staf")`.
- Hanya pengguna dengan klaim `role: "staf"` yang diizinkan (`200 OK`); role `mahasiswa` maupun `dosen` ditolak dengan `403 Forbidden`; request tanpa token atau token rusak ditolak dengan `401 Unauthorized`.

## 2. Skenario Pengujian

1. `POST /auth/login` dengan kredensial valid → `200 OK` disertai JWT `token`.
2. `GET /protected/staf` tanpa header `Authorization` → `401 Unauthorized` (`"Token tidak ditemukan"`).
3. `GET /protected/staf` dengan token rusak / signature diubah → `401 Unauthorized` (`"Token tidak valid atau kedaluwarsa"`).
4. `GET /protected/staf` dengan token `role: "mahasiswa"` atau `"dosen"` → `403 Forbidden` (`"Anda tidak memiliki izin untuk endpoint ini"`).
5. `GET /protected/staf` dengan token `role: "staf"` → `200 OK`.

## 3. Mengapa Klaim `exp` Harus Diverifikasi pada Setiap Request

Klaim `exp` (*expiration time*) membatasi masa berlaku access token. Karena JWT diverifikasi secara *stateless* (tanpa mengecek session di server setiap kali request masuk), token yang sudah dicuri atau selesai dipakai akan tetap dianggap sah selama signature-nya benar kecuali `exp` diperiksa oleh `jwt.verify()`. Verifikasi `exp` pada setiap request memastikan token yang melewati masa berlaku langsung ditolak dengan `401 Unauthorized`.

## 4. Perbandingan Dampak Access Token 15 Menit vs 24 Jam Ketika Bocor

| Aspek | Access Token 15 Menit | Access Token 24 Jam |
|---|---|---|
| **Jendela penyalahgunaan (*exposure window*)** | Maksimal 15 menit sejak diterbitkan sampai otomatis kedaluwarsa. | Penyerang dapat mengakses endpoint terlindungi hingga 24 jam penuh tanpa perlu login ulang. |
| **Dampak tanpa mekanisme pencabutan (*blacklist*)** | Risiko kerusakan jauh lebih kecil dan singkat karena token cepat tidak berlaku. | Jauh lebih berbahaya bila token `dosen`/`staf` bocor karena hampir satu hari penuh tidak dapat dibatalkan. |
| **Pengalaman pengguna** | Memerlukan login ulang atau refresh token lebih sering, tetapi seimbang dengan keamanan. | Lebih jarang login ulang, namun tidak disarankan untuk access token tanpa refresh/revocation. |

## 5. Cara Menjalankan

```bash
npm install
cp .env.example .env
# Isi JWT_SECRET minimal 32 byte
npx prisma migrate dev --name init
npx prisma generate
npm start
```
