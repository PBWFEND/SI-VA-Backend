# Tugas Pertemuan 9 - Implementasi Authentication 

**Nama:** Rissa Srihandita  
**NIM:** 240160221041  

---

## Cara Menjalankan Aplikasi

1. **Instal dependensi:**
   ```powershell
   npm install
   ```

2. **Konfigurasi file `.env`:**  
   buat file `.env` dengan isi:
   ```env
   DATABASE_URL="file:./dev.db"
   PORT=3000
   ```

4. **Jalankan migrasi database Prisma:**
   ```powershell
   npx prisma migrate dev --name add_pengguna
   ```

5. **Jalankan server development:**
   ```powershell
   npm run dev
   ```
   Server akan berjalan di `http://localhost:3000`.

---

## Daftar Endpoint Authentication

| Method | Endpoint | Deskripsi | Status Kode |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/register` | Mendaftarkan pengguna baru dengan hashing password (`scrypt`) | `201`, `400`, `409` |
| `POST` | `/auth/login` | Memverifikasi kredensial email dan password pengguna | `200`, `400`, `401` |

---

## Panduan & Bukti Pengujian Endpoint (PowerShell)

Jalankan perintah berikut pada terminal PowerShell terpisah saat server aktif, kemudian lampirkan screenshot hasilnya:

### 1. Register Sukses (`201 Created`)
**Perintah:**
```powershell
curl.exe --% -i -X POST http://localhost:3000/auth/register -H "Content-Type: application/json" -d "{\"nama\":\"Rissa Srihandita\",\"email\":\"rissa@perpustakaan.ac.id\",\"password\":\"rissa123\"}"
```
**Hasil Pengujian:**  
![Screenshot Register Sukses](screenshot/register.png)

---

### 2. Register Email Duplikat (`409 Conflict`)
**Perintah:**
```powershell
curl.exe --% -i -X POST http://localhost:3000/auth/register -H "Content-Type: application/json" -d "{\"nama\":\"Rissa S\",\"email\":\"rissa@perpustakaan.ac.id\",\"password\":\"rissa123\"}"
```
**Hasil Pengujian:**  
![Screenshot Register Duplikat](screenshot/emailduplikat.png)

---

### 3. Register Validasi Gagal (`400 Bad Request`)
**Perintah:**
```powershell
curl.exe --% -i -X POST http://localhost:3000/auth/register -H "Content-Type: application/json" -d "{\"nama\":\"\",\"email\":\"bukan-email\",\"password\":\"123\"}"
```
**Hasil Pengujian:**  
![Screenshot Register Validasi Gagal](screenshot/registergagal.png)

---

### 4. Login Sukses (`200 OK`)
**Perintah:**
```powershell
curl.exe --% -i -X POST http://localhost:3000/auth/login -H "Content-Type: application/json" -d "{\"email\":\"rissa@perpustakaan.ac.id\",\"password\":\"rissa123\"}"
```
**Hasil Pengujian:**  
![Screenshot Login Sukses](screenshot/login.png)

---

### 5. Login Gagal (`401 Unauthorized`)
**Perintah:**
```powershell
curl.exe --% -i -X POST http://localhost:3000/auth/login -H "Content-Type: application/json" -d "{\"email\":\"rissa@perpustakaan.ac.id\",\"password\":\"salahpassword\"}"
```
**Hasil Pengujian:**  
![Screenshot Login Gagal](screenshot/logingagal.png)

---
