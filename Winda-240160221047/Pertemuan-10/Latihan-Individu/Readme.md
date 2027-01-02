# LATIHAN INDIVIDU PERTEMUAN 10

**Nama:** Winda Nurhidayah  
**NIM:** 240160221047  
**Kelas:** SI-VA  
**Mata Kuliah:** Backend Development

## Deskripsi

Project ini merupakan hasil pengerjaan latihan individu Pertemuan 10 yang membahas penerapan autentikasi dan otorisasi menggunakan JSON Web Token (JWT). Pada latihan ini, dilakukan proses pendaftaran dan login pengguna, pengujian token untuk mengakses halaman yang dilindungi, serta penerapan pembatasan akses berdasarkan role pengguna. Selain itu, ditambahkan role staf dan endpoint khusus yang hanya dapat diakses oleh pengguna dengan role tersebut.
## 1. Persiapan Project

Project dikerjakan menggunakan folder `latihan-individu` dengan struktur utama sebagai berikut:

```text
latihan-individu/
├── prisma/
├── src/
│   ├── controller/
│   ├── middleware/
│   ├── routes/
│   └── service/
├── app.ts
├── client.ts
├── server.ts
├── prisma.config.ts
├── package.json
└── tsconfig.json
```

Instalasi package dilakukan menggunakan perintah:

```bash
npm install
```

Kemudian dibuat konfigurasi `.env` untuk menghubungkan aplikasi dengan database SQLite dan mengatur secret JWT.

```env
DATABASE_URL="file:./prisma/dev.db"
PORT=3010
JWT_SECRET="secret_random_minimal_32_byte"
JWT_EXPIRES_IN="15m"
```

Prisma Client dibuat dan database disiapkan menggunakan perintah:

```bash
npx prisma generate
npx prisma migrate dev --name init
```

Server dijalankan menggunakan:

```bash
npm start
```

Server berhasil berjalan pada alamat `http://localhost:3010`.

## 2. Registrasi dan Login Pengguna

Pengujian pertama dilakukan dengan membuat akun pengguna melalui endpoint registrasi.

Data akun pengujian:
- Nama: Winda Uji
- Email: winda@p10.test
- Password: password123

Registrasi berhasil dengan status `201 Created`. Akun yang dibuat secara otomatis memiliki role `mahasiswa`.

Selanjutnya dilakukan login menggunakan akun tersebut melalui endpoint `/auth/login`.

Login berhasil dengan status `200 OK` dan sistem memberikan JWT access token untuk digunakan pada request berikutnya.

## 3. Pengujian Autentikasi Token

Setelah mendapatkan token, dilakukan pengujian terhadap endpoint yang membutuhkan autentikasi.

Pengujian yang dilakukan meliputi:

- Mengakses profil menggunakan token valid.
- Mengakses endpoint tanpa token.
- Menggunakan token yang tidak valid.
- Menggunakan token yang sudah kedaluwarsa.

Salah satu pengujian token tidak valid menghasilkan status `401 Unauthorized` dengan pesan:

```json
{
  "success": false,
  "message": "Token tidak valid atau kedaluwarsa"
}
```

Hasil tersebut menunjukkan bahwa sistem dapat menolak token yang tidak dapat diverifikasi.

## 4. Penambahan dan Pengujian Role Staf

Pada latihan individu, dilakukan penambahan role `staf` sebagai role ketiga setelah mahasiswa dan dosen.

Endpoint khusus staf ditambahkan pada file:

`src/routes/protected.routes.ts`

Endpoint yang dibuat adalah:

```text
GET /protected/staf
```

Endpoint menggunakan middleware `autentikasiWajib` dan `periksaRole("staf")`.

Untuk pengujian, role akun Winda Uji yang awalnya mahasiswa diubah menjadi staf pada database lokal menggunakan `better-sqlite3`. Setelah perubahan, akun melakukan login kembali untuk mendapatkan token dengan role terbaru.

Pengujian menghasilkan:

**Akses menggunakan akun staf**

Status: `200 OK`

Respons menunjukkan bahwa pengguna berhasil mengakses halaman khusus staf.

**Akses menggunakan akun mahasiswa**

Dibuat akun pengujian mahasiswa baru dan dilakukan login untuk mendapatkan token yang valid.

Status: `403 Forbidden`

Sistem menolak akses karena akun mahasiswa tidak memiliki izin untuk membuka endpoint khusus staf.

Dengan demikian, pembatasan akses berdasarkan role berhasil diuji.

## 5. Pembahasan Soal Individu

**Mengapa claim exp harus diperiksa pada setiap request?**

Claim `exp` menunjukkan waktu kedaluwarsa token JWT. Pemeriksaan diperlukan pada setiap request yang membutuhkan autentikasi agar token yang sudah melewati masa berlakunya tidak dapat digunakan kembali.

**Perbandingan token 15 menit dan 24 jam jika bocor**

Token dengan masa berlaku 15 menit memiliki waktu penyalahgunaan yang lebih singkat apabila bocor. Sementara token 24 jam memberikan waktu penggunaan yang lebih panjang sehingga risiko penyalahgunaannya juga lebih besar. Oleh karena itu, masa berlaku 15 menit dipilih untuk membatasi risiko penggunaan token oleh pihak lain.

## 6. Kesimpulan

Berdasarkan pengerjaan latihan individu, aplikasi berhasil menjalankan proses registrasi dan login, memverifikasi JWT, serta membatasi akses berdasarkan role pengguna.

Penambahan endpoint khusus staf juga berhasil dilakukan. Hasil pengujian menunjukkan bahwa akun staf mendapatkan akses dengan status `200 OK`, sedangkan akun mahasiswa mendapatkan status `403 Forbidden`.

Hal ini menunjukkan bahwa penerapan autentikasi dan otorisasi pada project telah berjalan sesuai dengan pengujian yang dilakukan.