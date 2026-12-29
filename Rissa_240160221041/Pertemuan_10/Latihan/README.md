# Latihan Individu Pertemuan 10 

**Nama : Rissa Srihandita**
**NPM : 240160221041**
---

## 1. Cara Menjalankan Proyek

1. **Instal dependensi:**
   ```powershell
   npm install
   ```

2. **Konfigurasi file `.env`:**
   Buat file `.env` baru dengan isi:
   ```env
   DATABASE_URL="file:./dev.db"
   JWT_SECRET="rahasia_jwt_super_panjang_minimal_32_karakter_12345"
   JWT_EXPIRES_IN="15m"
   PORT=3000
   ```

3. **Jalankan migrasi database Prisma:**
   ```powershell
   npx prisma migrate dev --name init
   ```

4. **Buat akun uji role `staf` (seeding):**
   ```powershell
   node --experimental-strip-types seed-staf.ts
   ```

5. **Jalankan server development:**
   ```powershell
   npm run dev
   ```

---

## 2. Langkah & Perintah Pengujian (PowerShell)

### A. Menyiapkan Akun `mahasiswa` & Mengambil Kedua Token

1. **Buat akun mahasiswa baru (`201 Created`):**
   ```powershell
   curl.exe --% -i -X POST http://localhost:3000/auth/register -H "Content-Type: application/json" -d "{\"nama\":\"Rissa Mahasiswa\",\"email\":\"mahasiswa@kampus.ac.id\",\"password\":\"password123\"}"
   ```
   ![Buat Akun Mahasiswa Baru](screenshot/akunmhs.png)

2. **Login sebagai mahasiswa (`200 OK`):**
   ```powershell
   curl.exe --% -i -X POST http://localhost:3000/auth/login -H "Content-Type: application/json" -d "{\"email\":\"mahasiswa@kampus.ac.id\",\"password\":\"password123\"}"
   ```
   *(Salin nilai `"token"` dari respons JSON ini, simpan sebagai `<TOKEN_MAHASISWA>`).*
   ![Login sebagai Mahasiswa](screenshot/loginmhs.png)

3. **Login sebagai staf (`200 OK`):**
   ```powershell
   curl.exe --% -i -X POST http://localhost:3000/auth/login -H "Content-Type: application/json" -d "{\"email\":\"staf@kampus.ac.id\",\"password\":\"password123\"}"
   ```
   *(Salin nilai `"token"` dari respons JSON ini, simpan sebagai `<TOKEN_STAF>`).*
   ![Login sebagai Staff](screenshot/loginstaff.png)

### B. Uji 4 Skenario pada Endpoint Khusus `staf` (`GET /protected/staf/dashboard`)

1. **Akses valid dengan role `staf` (`200 OK`):**
   ```powershell
   curl.exe --% -i -X GET http://localhost:3000/protected/staf/dashboard -H "Authorization: Bearer <TOKEN_STAF>"
   ```
   ![Akses Valid dengan Role](screenshot/aksesvalidrole.png)

2. **Akses tanpa token (`401 Unauthorized`):**
   ```powershell
   curl.exe --% -i -X GET http://localhost:3000/protected/staf/dashboard
   ```
   ![Akses tanpa Token](screenshot/aksestanpatoken.png)

3. **Akses dengan token rusak (`401 Unauthorized`):**
   ```powershell
   curl.exe --% -i -X GET http://localhost:3000/protected/staf/dashboard -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.tokenrusak.signaturerusak"
   ```
   ![Akses Token Rusak](screenshot/tokenrusak.png)

4. **Akses dengan role tidak sesuai / token mahasiswa (`403 Forbidden`):**
   ```powershell
   curl.exe --% -i -X GET http://localhost:3000/protected/staf/dashboard -H "Authorization: Bearer <TOKEN_MAHASISWA>"
   ```
   ![Akses Role tidak sesuai](screenshot/aksesroletidaksesuai.png)

### C. Ringkasan Hasil Pengujian

| No | Skenario Pengujian | Kondisi Request | Status HTTP | Hasil Respons |
| :--- | :--- | :--- | :--- | :--- |
| 1 | Login & Akses Valid (`staf`) | Header `Authorization: Bearer <TOKEN_STAF>` | `200 OK` | Berhasil mengambil data operasional staf. |
| 2 | Akses Tanpa Token | Tanpa header `Authorization` | `401 Unauthorized` | Ditolak dengan pesan `"Token tidak ditemukan"`. |
| 3 | Akses dengan Token Rusak | Token dengan payload/signature dimodifikasi | `401 Unauthorized` | Ditolak dengan pesan `"Token tidak valid atau kedaluwarsa"`. |
| 4 | Akses dengan Role Tidak Sesuai | Header `Authorization: Bearer <TOKEN_MAHASISWA>` | `403 Forbidden` | Ditolak dengan pesan `"Anda tidak memiliki izin untuk endpoint ini"`. |

---

## 3. Analisis Keamanan JWT

### A. Mengapa Klaim `exp` Harus Diverifikasi pada Setiap Request?

JWT bersifat *stateless*, artinya server tidak menyimpan daftar sesi aktif di memori atau database dan hanya memercayai isi token selama *signature*-nya valid. Verifikasi klaim `exp` (*expiration time*) pada setiap request wajib dilakukan karena:
- **Mencegah token berlaku selamanya:** Apabila token bocor atau dicuri (melalui XSS, log jaringan, atau perangkat bersama), penyerang tidak dapat menggunakan token tersebut tanpa batas waktu.
- **Membatasi hak akses lama:** Jika akun pengguna dinonaktifkan atau perannya diturunkan di database, token lama tetap akan ditolak secara otomatis setelah masa berlakunya habis.
- **Memperkecil jendela serangan (*attack window*):** Pemeriksaan `exp` pada middleware (`jwt.verify`) memastikan hanya token yang masih berada dalam rentang waktu sah yang diteruskan ke handler endpoint terlindungi.

### B. Perbandingan Dampak Kebocoran Access Token: 15 Menit vs 24 Jam

| Aspek Perbandingan | Access Token Berumur 15 Menit | Access Token Berumur 24 Jam |
| :--- | :--- | :--- |
| **Jendela Waktu Eksploitasi (*Attack Window*)** | Sempit (maksimal 15 menit). Setelah melewati 15 menit, token otomatis kedaluwarsa dan tidak dapat dipakai lagi oleh penyerang. | Sangat lebar (hingga 24 jam). Penyerang memiliki waktu seharian penuh untuk mengeksplorasi API, mencuri data, atau mengubah resource atas nama korban. |
| **Tingkat Risiko Kerusakan** | Rendah–sedang, terbatas pada aksi yang sempat dilakukan penyerang dalam hitungan menit. | Tinggi, karena penyerang dapat mengotomatiskan pengambilan seluruh data sesuai hak akses korban dalam waktu lama. |
| **Kebutuhan Mekanisme Revocation** | Server tetap dapat mempertahankan arsitektur *stateless* murni tanpa wajib menyimpan token *blacklist* di database/Redis. | Membutuhkan mekanisme pencabutan token (*blacklist* / *revocation list*) di server agar sesi dapat segera diputus ketika kebocoran terdeteksi. |
| **Pengalaman Pengguna (UX)** | Pengguna perlu login ulang setiap 15 menit jika sistem belum mengimplementasikan *refresh token*. | Pengguna lebih nyaman karena tidak sering diminta login ulang selama satu hari kerja. |