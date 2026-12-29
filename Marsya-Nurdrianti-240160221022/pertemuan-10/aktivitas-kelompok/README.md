# Aktivitas Kelompok — Pertemuan 10
## Perancangan Endpoint Terlindungi, Klaim JWT, dan Authorization Berbasis Role

## Identitas Kelompok

- **Kelompok:** 4
- **Kelas:** SI-VA
- **Anggota Kelompok:**
  1. Dadika Yudiana
  2. Faatin Ashri
  3. Marsya Nurdrianti (`240160221022`)
- **Domain Studi Kasus Kelompok:** Sistem Informasi Absensi Mahasiswa

---

## 1. Deskripsi Aktivitas

Aktivitas kelompok Pertemuan 10 melanjutkan perancangan *authentication* dari Pertemuan 9 (`POST /auth/register` dan `POST /auth/login`) menuju tahap **authorization** menggunakan **JSON Web Token (JWT)** dan middleware Express.js.

Pada sistem informasi absensi mahasiswa, identitas pengguna yang sudah terverifikasi saat login diterbitkan dalam bentuk *access token* (`Authorization: Bearer <token>`), lalu setiap request ke endpoint terlindungi harus melewati pemeriksaan token (**authentication middleware**) dan pemeriksaan hak akses berbasis peran (**role-based authorization middleware**).

### Definisi Peran (*Role*) pada Domain Absensi Mahasiswa

| Role | Deskripsi Peran |
|:-----|:----------------|
| `mahasiswa` | Mahasiswa terdaftar yang melihat profilnya sendiri, mencatat kehadiran pribadi, dan melihat riwayat absensi |
| `dosen` | Pengampu mata kuliah yang memantau daftar pengguna, melihat seluruh absensi, serta mengubah/memvalidasi status absensi mahasiswa (`Hadir`, `Izin`, `Sakit`, `Alpa`) |
| `staf` | Staf administrasi akademik yang mengakses rekapitulasi absensi keseluruhan dan berwenang menghapus data absensi yang keliru |

---

## 2. Rancangan Payload JWT (Klaim Token)

JWT menggunakan algoritma `HS256` dengan masa berlaku singkat (`JWT_EXPIRES_IN=15m`) dan ditandatangani menggunakan `JWT_SECRET` minimal 32 byte dari environment variable.

```json
{
  "sub": 1,
  "role": "mahasiswa",
  "iat": 1794800000,
  "exp": 1794800900
}
```

| Klaim | Tipe | Fungsi | Catatan Keamanan |
|:------|:-----|:-------|:-----------------|
| `sub` | `number` | ID unik akun pengguna (`User.id`) | Menjadi acuan query database tanpa memercayai input ID dari client |
| `role` | `string` | Peran pengguna (`mahasiswa`, `dosen`, `staf`) | Digunakan oleh middleware `periksaRole` |
| `iat` | `number` | Waktu token diterbitkan (*Issued At*) | Diisi otomatis oleh `jsonwebtoken` |
| `exp` | `number` | Batas waktu kedaluwarsa (*Expiration Time*) | Wajib diverifikasi pada setiap request |

> **Catatan keamanan:** Payload JWT hanya disandikan dengan *base64url*, bukan dienkripsi. Data sensitif seperti `password` dan `passwordHash` **dilarang** dimasukkan ke dalam payload token.

---

## 3. Tabel Rancangan Endpoint Terlindungi, Klaim, Role, serta Status `401` dan `403`

| Endpoint & Method | Middleware Terpasang | Klaim Dibutuhkan | Role Diizinkan | Kasus `401 Unauthorized` ("Belum Login") | Kasus `403 Forbidden` ("Tidak Berhak") |
|:------------------|:---------------------|:-----------------|:---------------|:-----------------------------------------|:---------------------------------------|
| `POST /auth/register` | Tidak ada (publik) | — | Publik | — *(menghasilkan `400` bila input/field `role` dikirim, `409` bila email/NIM duplikat)* | — |
| `POST /auth/login` | Tidak ada (publik) | — | Publik | Email tidak ditemukan atau password salah (pesan umum) | — |
| `GET /protected/me` | `autentikasiWajib` | `sub`, `exp` | `mahasiswa`, `dosen`, `staf` | Tidak ada header `Authorization: Bearer ...`, token rusak, signature salah, atau `exp` kedaluwarsa | — *(seluruh role yang sudah login berhak melihat profil sendiri)* |
| `GET /api/absensi` | `autentikasiWajib`, `periksaRole("mahasiswa", "dosen", "staf")` | `sub`, `role`, `exp` | `mahasiswa`, `dosen`, `staf` *(khusus `mahasiswa` difilter berdasarkan `nim`/identitas akunnya atau read-only)* | Tanpa token, skema header salah (`Basic`), token rusak, atau token kedaluwarsa | Akun memiliki role di luar daftar yang diizinkan atau mencoba membaca data di luar cakupan hak aksesnya |
| `GET /api/absensi/:id` | `autentikasiWajib`, `periksaRole("mahasiswa", "dosen", "staf")` | `sub`, `role`, `exp` | `mahasiswa`, `dosen`, `staf` | Tanpa token, token tidak valid, atau `exp` kedaluwarsa | `mahasiswa` mencoba mengakses detail absensi milik mahasiswa lain |
| `POST /api/absensi` | `autentikasiWajib`, `periksaRole("mahasiswa", "dosen", "staf")` | `sub`, `role`, `exp` | `mahasiswa`, `dosen`, `staf` | Tanpa token, token rusak, atau `exp` kedaluwarsa | Role tidak diizinkan (misal akun tanpa hak input presensi) |
| `PATCH /api/absensi/:id` | `autentikasiWajib`, `periksaRole("dosen", "staf")` | `sub`, `role`, `exp` | `dosen`, `staf` | Tanpa token, token rusak, signature tidak cocok, atau `exp` kedaluwarsa | Pengguna login sebagai `mahasiswa` mencoba mengubah status/catatan absensi |
| `DELETE /api/absensi/:id` | `autentikasiWajib`, `periksaRole("staf")` | `sub`, `role`, `exp` | `staf` | Tanpa token, token rusak, atau `exp` kedaluwarsa | Pengguna login sebagai `mahasiswa` atau `dosen` mencoba menghapus record absensi |
| `GET /protected/pengguna` | `autentikasiWajib`, `periksaRole("dosen")` | `sub`, `role`, `exp` | `dosen` | Tanpa token, token rusak, atau `exp` kedaluwarsa | Pengguna login sebagai `mahasiswa` atau `staf` mencoba melihat seluruh daftar akun pengguna |
| `GET /protected/staf/rekap-absensi` | `autentikasiWajib`, `periksaRole("staf")` | `sub`, `role`, `exp` | `staf` | Tanpa token, skema bukan `Bearer`, token rusak, atau `exp` kedaluwarsa | Pengguna login sebagai `mahasiswa` atau `dosen` mencoba mengakses rekap administrasi khusus staf |

---

## 4. Alur Pemeriksaan Token dan Role (Sequence Diagram)

```mermaid
sequenceDiagram
    autonumber
    actor Pengguna
    participant Router as Express Router
    participant AuthMW as autentikasiWajib
    participant RoleMW as periksaRole
    participant Ctrl as Controller / Service

    Pengguna->>Router: Request + Header Authorization: Bearer <token>
    Router->>AuthMW: Jalankan verifikasi token
    alt Header kosong / bukan Bearer / token rusak / exp lewat
        AuthMW-->>Pengguna: 401 Unauthorized (belum login / token tidak valid)
    else Token valid (signature & exp sah)
        AuthMW->>AuthMW: Tempelkan request.klaim (sub, role)
        AuthMW->>RoleMW: Lanjutkan ke pemeriksaan role
        alt Role tidak ada di roleDiizinkan
            RoleMW-->>Pengguna: 403 Forbidden (tidak berhak)
        else Role sesuai
            RoleMW->>Ctrl: Lanjutkan ke handler endpoint
            Ctrl-->>Pengguna: 200 / 201 / 204 sesuai operasi
        end
    end
```

---

## 5. Hasil Peninjauan Silang Rancangan (*Peer Review*)

Sesuai instruksi aktivitas kelompok, rancangan di atas ditinjau terhadap tiga fokus utama keamanan authorization:

### A. Tinjauan Endpoint yang Tidak Memasang Middleware
- **Risiko:** Jika pemeriksaan token dilakukan manual di dalam masing-masing controller, endpoint baru (misalnya `DELETE /api/absensi/:id` atau `GET /protected/staf/rekap-absensi`) rawan terlupa dilindungi sehingga terbuka untuk akses anonim.
- **Solusi pada rancangan:**
  1. Seluruh router `/protected` dan `/api/absensi` memasang `router.use(autentikasiWajib)` pada tingkat router sehingga **tidak ada** endpoint internal yang lolos tanpa verifikasi JWT.
  2. Endpoint sensitif (`PATCH`, `DELETE`, `/protected/pengguna`, `/protected/staf/rekap-absensi`) wajib memasang `periksaRole(...)` tepat pada definisi route sebelum controller.
  3. Hanya `/auth/register`, `/auth/login`, `/` (info API), dan `/api/health` yang dibiarkan tanpa middleware token.

### B. Tinjauan Kebocoran Data Sensitif pada Payload dan Response
- **Payload JWT:** Hanya berisi `sub`, `role`, `iat`, dan `exp`. Tidak memuat `password`, `passwordHash`, maupun data sensitif lainnya karena isi payload JWT dapat di-*decode* oleh siapa saja yang memegang token.
- **Response API:** Endpoint `/auth/login` dan `/protected/me` wajib memakai proyeksi kolom aman (`select` Prisma atau fungsi mapper publik) agar `passwordHash` tidak pernah dikirim ke client.
- **Konfigurasi Secret:** `JWT_SECRET` minimal 32 byte dibaca dari environment variable (`.env`), tidak ditulis langsung (*hardcode*) di kode sumber, dan `.env` masuk ke `.gitignore`.
- **Registrasi Publik:** `POST /auth/register` menolak field `role` bila dikirim client (`400 Bad Request`) dan menetapkan role default `mahasiswa` di sisi server agar mencegah eskalasi hak akses (*privilege escalation*).

### C. Tinjauan Perbedaan Antara "Belum Login" (`401`) dan "Tidak Berhak" (`403`)

| Aspek | `401 Unauthorized` — Belum Login / Bukti Tidak Sah | `403 Forbidden` — Sudah Login, Tidak Berhak |
|:------|:---------------------------------------------------|:--------------------------------------------|
| **Makna keamanan** | Server belum mengenali identitas pengirim request (*authentication* gagal). | Server sudah memverifikasi identitas pengirim dari JWT yang valid, tetapi perannya tidak memiliki izin (*authorization* gagal). |
| **Middleware penanggung jawab** | `autentikasiWajib` | `periksaRole(...roleDiizinkan)` |
| **Penyebab umum** | Header `Authorization` kosong, tidak diawali `Bearer `, format token rusak, signature diubah/secret salah, atau klaim `exp` sudah kedaluwarsa. | Token valid dan belum kedaluwarsa, tetapi klaim `role` misalnya bernilai `mahasiswa` saat mengakses `DELETE /api/absensi/:id` atau `GET /protected/staf/rekap-absensi`. |
| **Tindakan yang diharapkan dari client** | Mengarahkan pengguna untuk login ulang guna memperoleh token yang sah. | Tidak mengulang request dengan token yang sama; menampilkan pesan akses ditolak sesuai peran akun. |

---

## 6. Kesimpulan

Rancangan endpoint terlindungi untuk **Sistem Informasi Absensi Mahasiswa** memisahkan secara tegas tahap **authentication** (`autentikasiWajib` → `401`) dan **authorization** (`periksaRole` → `403`) untuk tiga role (`mahasiswa`, `dosen`, dan `staf`). Pemasangan middleware pada tingkat router mencegah adanya endpoint yang terlewat dilindungi, pembatasan klaim JWT (`sub`, `role`, `iat`, `exp`) mencegah kebocoran data sensitif pada payload, dan pemisahan status `401` vs `403` memastikan client menerima umpan balik kesalahan akses yang akurat.
