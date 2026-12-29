# Tugas Keamanan API 

**Nama : Rissa Srihandita**
**NPM : 240160221041**

---

## Konfigurasi Lingkungan (`.env`)

```env
DATABASE_URL="file:./dev.db"
PORT=3000
JWT_SECRET="ganti_dengan_secret_key_panjang_dan_aman"
JWT_EXPIRES_IN="15m"

# Konfigurasi Keamanan API
CORS_ORIGIN="http://localhost:5173,http://localhost:3000"
RATE_LIMIT_WINDOW_MS=15000
RATE_LIMIT_MAX=30
```

---

## Cara Menjalankan Proyek

1. **Instalasi Dependensi:**
   ```powershell
   npm install
   ```
2. **Migrasi & Generate Prisma Client:**
   ```powershell
   npx prisma migrate dev --name init
   npx prisma generate
   ```
3. **Menjalankan Server Development:**
   ```powershell
   npm run dev
   ```

---

## Dokumentasi Pengujian Keamanan (`curl.exe` PowerShell)

### 1. Pengujian Helmet & CORS Selektif

* **Origin Tidak Terdaftar (`http://evil-site.com`):**
  ```powershell
  curl.exe --% -i -X GET http://localhost:3000/buku -H "Origin: http://evil-site.com"
  ```
  ![Hasil Pengujian](screenshot/originditolak.png)

---

* **Origin Terdaftar (`http://localhost:5173`):**
  ```powershell
  curl.exe --% -i -X GET http://localhost:3000/buku -H "Origin: http://localhost:5173"
  ```
  ![Hasil Pengujian](screenshot/origindiizinkan.png)

---

### 2. Pengujian Input Validation Konsisten

* **Parameter `:id` Tidak Valid:**
  ```powershell
  curl.exe --% -i -X GET http://localhost:3000/buku/abc
  ```
  ![Hasil Pengujian](screenshot/parametertidakvalid.png)

---
* **Query Pencarian `minStok` Negatif:**
  ```powershell
  curl.exe --% -i -X GET "http://localhost:3000/buku?minStok=-5"
  ```
  ![Hasil Pengujian](screenshot/pencariantidakvalid.png)

---

### 3. Pengujian Query Terparameterisasi (Mitigasi SQL Injection)

```powershell
curl.exe -i -G "http://localhost:3000/buku" --data-urlencode "judul=' OR 1=1 --"
```
![Hasil Pengujian](screenshot/queryterparameterisasi.png)

---

### 4. Pengujian Rate Limiting Ketat pada Autentikasi

Mengirimkan percobaan `POST /auth/login` dalam rentang 1 menit:
```powershell
curl.exe --% -i -X POST http://localhost:3000/auth/login -H "Content-Type: application/json" -d "{\"email\":\"test@mail.com\",\"password\":\"salah\"}"
```
![Hasil Pengujian](screenshot/ratelimiting1.png)

---

### 5. Pengujian Batas Ukuran Body (`limit: "100kb"`)

Mengirimkan payload JSON sebesar $\approx 120\text{ KB}$ melalui *standard input*:
```powershell
'{"judul":"' + ('A' * 120000) + '","penulis":"Tester"}' | curl.exe -i -X POST http://localhost:3000/buku -H "Content-Type: application/json" -d "@-"
```
![Hasil Pengujian](screenshot/batasukuran.png)

---

### 6. Pengujian Error Handler Aman (Malformed JSON)

```powershell
curl.exe --% -i -X POST http://localhost:3000/auth/login -H "Content-Type: application/json" -d "{json rusak"
```
![Hasil Pengujian](screenshot/errorhandler.png)

---