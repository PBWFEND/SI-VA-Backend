# Latihan Individu — Pertemuan 10
## JWT dan Authorization: Access Token, Middleware, dan Role

**Nama Mahasiswa:** Khoirunnisa Sholeha  
**NIM:** 240160221018  
**Kelas:** SI-VA  
**Studi Kasus:** Sistem Informasi Absensi Organisasi

---

## 1. Tujuan Latihan

Menambahkan role `staf` sesuai instruksi literal dosen tanpa menghapus role `admin`, `pengurus`, maupun `anggota` yang sudah digunakan pada proyek **Sistem Informasi Absensi Organisasi**, membangun endpoint eksklusif `GET /auth/staf` yang hanya dapat diakses oleh role `staf`, membuktikan penolakan `401` dan `403`, memastikan penetapan role `staf` hanya melalui mekanisme tepercaya (`PATCH /pengguna/:id/role` oleh `admin` / seed), serta memahami kewajiban verifikasi klaim `exp` dan perbandingan umur access token.

---

## 2. Ringkasan Instruksi Asli Dosen (`10-Pertemuan-10.md` Bagian 19)

1. Tambahkan role `staf` dan buat endpoint yang **hanya** dapat diakses oleh role tersebut (`GET /auth/staf`).
2. Uji login, akses tanpa token, token rusak, dan role tidak sesuai.
3. Jelaskan mengapa klaim `exp` harus diverifikasi pada setiap request.
4. Bandingkan dampak access token berumur 15 menit dengan berumur 24 jam ketika token bocor.
5. *(Pendukung)* Jawab Kuis Formatif Bagian 21.

---

## 3. Implementasi yang Dilakukan

- **Daftar Role Valid (`ROLE_VALID`):** Ditetapkan dalam `ROLE_VALID = ["admin", "pengurus", "staf", "anggota"]` pada `auth.validation.ts` dan divalidasi di `token.service.ts`.
- **Endpoint Eksklusif Role `staf` (`GET /auth/staf`):**
  - Dipasang pada `auth.routes.ts` memakai middleware berurutan `autentikasiWajib` → `periksaRole("staf")`.
  - Handler `handlerStafEksklusif` pada `auth.controller.ts` hanya merespons `200 OK` untuk pengguna ber-role `staf`. Role `admin`, `pengurus`, dan `anggota` sama-sama ditolak dengan `403 Forbidden`, sedangkan tanpa token / token rusak / kedaluwarsa ditolak dengan `401 Unauthorized`.
- **Mekanisme Tepercaya Penetapan Role `staf`:** `POST /auth/register` menolak field `role` (`400 Bad Request`) dan memaksa role `"anggota"`; role `staf` hanya dapat diberikan melalui `PATCH /pengguna/:id/role` oleh `admin` atau `prisma/seed.ts`.
- **Pertahanan Endpoint & RBAC Sebelumnya:** `GET /auth/pengurus` (`periksaRole("pengurus")`), endpoint tulis domain (`/anggota` dan `/absensi` POST/PATCH untuk `"admin", "pengurus"`), serta `DELETE` & `/pengguna` (`"admin"`) tetap dipertahankan tanpa regresi.

---

## 4. Lokasi File Implementasi

- Validasi Role: [auth.validation.ts](file:///d:/Khoirunnisa/SI-VA-Backend/KhoirunnisaSholeha_240160221018/Pertemuan-10/Tugas-jwt/src/validation/auth.validation.ts)
- Service JWT (`HS256`, `exp` check): [token.service.ts](file:///d:/Khoirunnisa/SI-VA-Backend/KhoirunnisaSholeha_240160221018/Pertemuan-10/Tugas-jwt/src/service/token.service.ts)
- Middleware Auth & RBAC: [auth.middleware.ts](file:///d:/Khoirunnisa/SI-VA-Backend/KhoirunnisaSholeha_240160221018/Pertemuan-10/Tugas-jwt/src/middleware/auth.middleware.ts)
- Controller & Route Eksklusif: [auth.controller.ts](file:///d:/Khoirunnisa/SI-VA-Backend/KhoirunnisaSholeha_240160221018/Pertemuan-10/Tugas-jwt/src/controller/auth.controller.ts) & [auth.routes.ts](file:///d:/Khoirunnisa/SI-VA-Backend/KhoirunnisaSholeha_240160221018/Pertemuan-10/Tugas-jwt/src/routes/auth.routes.ts)
- Test Suite Otomatis: [p10.test.ts](file:///d:/Khoirunnisa/SI-VA-Backend/KhoirunnisaSholeha_240160221018/Pertemuan-10/Tugas-jwt/tests/p10.test.ts)

---

## 5. Cara Menjalankan Pengujian

```powershell
cd D:\Khoirunnisa\SI-VA-Backend\KhoirunnisaSholeha_240160221018\Pertemuan-10\Tugas-jwt
npm run typecheck
npm test
```

---

## 6. Bukti Output Aktual

```text
> pertemuan-10-jwt-authorization-absensi@1.0.0 typecheck
> tsc --noEmit

typecheck_exit=0

> pertemuan-10-jwt-authorization-absensi@1.0.0 test
> node --experimental-strip-types --test tests/*.test.ts

▶ Pertemuan 10 - Secret & Konfigurasi JWT
  ✔ menolak startup apabila JWT_SECRET kosong, < 32 karakter, atau masih placeholder (295.5327ms)
✔ Pertemuan 10 - Secret & Konfigurasi JWT (314.6395ms)
▶ Pertemuan 10 - Register, Login, dan Penerbitan JWT
  ✔ POST /auth/register selalu menetapkan role 'anggota' dan menolak field 'role' (400) (757.1172ms)
  ✔ POST /auth/login menerbitkan JWT HS256 dengan klaim sub, role, iat, exp tanpa passwordHash (590.4084ms)
✔ Pertemuan 10 - Register, Login, dan Penerbitan JWT (1349.1128ms)
▶ Pertemuan 10 - Middleware Authentication (401)
  ✔ menolak request tanpa token, skema bukan Bearer, token rusak, alg: none, dan token expired dengan 401 (297.6249ms)
✔ Pertemuan 10 - Middleware Authentication (401) (299.4688ms)
▶ Pertemuan 10 - Role-Based Access Control (403) & CRUD Terlindungi
  ✔ menerapkan RBAC untuk admin, pengurus, dan anggota pada /pengguna, /anggota, dan /absensi (955.7663ms)
  ✔ GET /auth/pengurus hanya mengizinkan role 'pengurus' (admin, staf, anggota ditolak 403; tanpa token 401) (2201.3594ms)
  ✔ GET /auth/staf hanya mengizinkan role 'staf' (401 tanpa/token rusak, 403 admin/pengurus/anggota, 200 staf + promosi tepercaya) (1052.9085ms)
✔ Pertemuan 10 - Role-Based Access Control (403) & CRUD Terlindungi (4210.9314ms)
ℹ tests 7
ℹ suites 4
ℹ pass 7
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 12369.6471
test_exit=0
```

---

## 7. Penjelasan Hasil

### Mengapa Klaim `exp` Harus Diverifikasi pada Setiap Request
Tanpa verifikasi `exp` (yang dijalankan `jwt.verify`), sebuah JWT yang bocor akan berlaku selamanya (*infinite session*). Verifikasi `exp` pada setiap request memaksa server menolak token lama dengan `401 Unauthorized` meskipun signature token tersebut asli.

### Perbandingan Access Token 15 Menit vs 24 Jam Saat Bocor

| Aspek | Access Token 15 Menit | Access Token 24 Jam |
|:--|:--|:--|
| Jendela penyalahgunaan saat bocor | Maksimal 15 menit | Hingga 24 jam penuh |
| Dampak pencabutan/penurunan role | Perubahan cepat memaksa token baru | Role lama tetap aktif sepanjang hari |
| Kebutuhan client | Memerlukan login ulang / refresh berkala | Lebih jarang login ulang tetapi berisiko tinggi |

---

## 8. Kesimpulan

Seluruh instruksi Latihan Individu Pertemuan 10 telah diimplementasikan dan diverifikasi (`7/7` test lulus, `typecheck` 0 error): login menerbitkan JWT `HS256`, verifikasi token menolak request tanpa token/rusak/`alg: none`/expired (`401`), role `staf` ditambahkan tanpa menghapus role `admin`, `pengurus`, maupun `anggota`, dan endpoint eksklusif `GET /auth/staf` membuktikan pembatasan khusus role `staf` (`200` untuk `staf`, `403` untuk `admin`, `pengurus`, dan `anggota`, serta `401` tanpa/token rusak).  
**Status Latihan Individu Pertemuan 10:** **PASS**.

---

## Lampiran: Jawaban Kuis Formatif

1. **`401` vs `403`:** `401 Unauthorized` berarti identitas belum terbukti; `403 Forbidden` berarti identitas terbukti, tetapi role tidak memiliki izin.
2. **Fungsi signature:** Membuktikan header & payload token tidak dimodifikasi serta ditandatangani oleh pemegang `JWT_SECRET`.
3. **Payload bebas password:** Payload hanya di-encode *base64url*, bukan dienkripsi.
4. **Header `Authorization` vs query string:** Query string mudah bocor ke log server, riwayat browser, dan header `Referer`.
5. **Secret dari environment:** Mencegah rahasia masuk ke repository Git dan mempermudah rotasi antarlingkungan.
6. **Risiko umur token panjang:** Token yang bocor pada sistem stateless tetap sah dipakai sampai `exp` kedaluwarsa.
