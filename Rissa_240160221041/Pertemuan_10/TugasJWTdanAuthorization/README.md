# Sistem Informasi Perpustakaan — Autentikasi JWT & Role-Based Access Control (RBAC)

**Nama : Rissa Srihandita**
**NPM : 240160221041**

---

## Pembagian Role Pengguna

| Role | Keterangan | Hak Akses |
| :--- | :--- | :--- |
| **`anggota`** | Role bawaan (*default*) saat registrasi akun baru melalui `/auth/register`. | Melihat daftar dan detail buku publik (`GET /buku`, `GET /buku/:id`). |
| **`pustakawan`** | Role pengelola/admin perpustakaan. | Seluruh akses `anggota`, ditambah hak untuk menambah (`POST /buku`), mengubah (`PUT /buku/:id`), dan menghapus (`DELETE /buku/:id`) data buku. |

---

## Instalasi & Menjalankan Aplikasi

1. **Instalasi Dependensi**
   ```powershell
   npm install
   ```

2. **Konfigurasi Environment**
   Salin `.env.example` menjadi `.env` dan sesuaikan nilainya:
   ```env
   DATABASE_URL="file:./dev.db"
   JWT_SECRET="rahasia_jwt_perpustakaan_kelompok_minimal_32_karakter_998877"
   JWT_EXPIRES_IN="15m"
   PORT=3000
   ```

3. **Migrasi Database & Generate Prisma Client**
   ```powershell
   npx prisma migrate dev
   npx prisma generate
   ```

4. **Membuat Akun Awal `pustakawan` (Seeding)**
   ```powershell
   node --experimental-strip-types seed-pustakawan.ts
   ```
   Akun bawaan yang dibuat:
   - **Email**: `pustakawan@perpustakaan.ac.id`
   - **Password**: `password123`
   - **Role**: `pustakawan`

5. **Menjalankan Server Development**
   ```powershell
   npm run dev
   ```
   Server berjalan pada `http://localhost:3000`.

---

## Panduan Pengujian (`curl.exe` di PowerShell)

### 1. Registrasi & Login `anggota`
```powershell
curl.exe --% -i -X POST http://localhost:3000/auth/register -H "Content-Type: application/json" -d "{\"nama\":\"Rissa Anggota\",\"email\":\"anggota@perpustakaan.ac.id\",\"password\":\"password123\"}"
```
![Registrasi](screenshot/registeranggota.png)

```
curl.exe --% -i -X POST http://localhost:3000/auth/login -H "Content-Type: application/json" -d "{\"email\":\"anggota@perpustakaan.ac.id\",\"password\":\"password123\"}"
```
![Login](screenshot/loginanggota.png)

### 2. Login `pustakawan`
```powershell
curl.exe --% -i -X POST http://localhost:3000/auth/login -H "Content-Type: application/json" -d "{\"email\":\"pustakawan@perpustakaan.ac.id\",\"password\":\"password123\"}"
```
![Login](screenshot/loginpustakawan2.png)

### 3. Pengujian Otorisasi RBAC pada `POST /buku`
- **Tanpa Token (Menghasilkan `401 Unauthorized`):**
  ```powershell
  curl.exe --% -i -X POST http://localhost:3000/buku -H "Content-Type: application/json" -d "{\"judul\":\"Buku Tanpa Token\",\"penulis\":\"Anonim\",\"kategori\":\"Umum\",\"stok\":1,\"tahunTerbit\":2024}"
  ```
  ![Tanpa Token](screenshot/tanpatoken.png)

- **Menggunakan Token `anggota` (Menghasilkan `403 Forbidden`):**
  ```powershell
  curl.exe --% -i -X POST http://localhost:3000/buku -H "Content-Type: application/json" -H "Authorization: Bearer <TOKEN_ANGGOTA>" -d "{\"judul\":\"Buku Ilegal\",\"penulis\":\"Anonim\",\"kategori\":\"Umum\",\"stok\":1,\"tahunTerbit\":2024}"
  ```
  ![Token Anggota](screenshot/tambahbukuroleanggota.png)

- **Menggunakan Token `pustakawan` (Menghasilkan `201 Created`):**
  ```powershell
  curl.exe --% -i -X POST http://localhost:3000/buku -H "Content-Type: application/json" -H "Authorization: Bearer <TOKEN_PUSTAKAWAN>" -d "{\"judul\":\"Clean Code\",\"penulis\":\"Robert C. Martin\",\"kategori\":\"Pemrograman\",\"stok\":5,\"tahunTerbit\":2008}"
  ```
    ![Token Pustakawan](screenshot/tambahbukurolepustakawan.png)