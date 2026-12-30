# Latihan 3 — Mengapa Hash Tidak Boleh Menjadi Pengganti Password pada Response?

## 1. Perbedaan Password Plaintext dan Password Hash
- **Password plaintext:** kata sandi asli yang dimasukkan pengguna saat registrasi atau login.
- **Password hash:** keluaran satu arah dari algoritma *key derivation* (`scrypt`) yang menggabungkan password dengan *salt* acak (`randomBytes(16)`). Hash tidak dapat didekripsi kembali secara langsung menjadi password asli.

## 2. Fungsi Salt dan `scrypt`
- **Salt** (`16 byte` acak unik per pengguna) membuat dua password sama menghasilkan hash yang berbeda serta menggagalkan serangan *rainbow table*.
- **`scrypt`** sengaja memerlukan biaya CPU dan memori lebih tinggi dibanding hash cepat (seperti SHA-256), sehingga memperlambat serangan *brute-force*.

## 3. Alasan Hash Tetap Bersifat Sensitif
1. **Risiko *offline brute-force / dictionary attack*:** Jika hash dikirim ke client atau bocor, penyerang dapat mencoba jutaan kandidat password secara lokal tanpa dibatasi *rate limit* atau proteksi server.
2. **Client tidak membutuhkan hash:** Proses verifikasi password sepenuhnya menjadi tanggung jawab backend.
3. **Kredensial verifikasi server:** Mengirim `passwordHash` sama saja membuka bahan uji kredensial milik sistem.
4. **Pencegahan kebocoran di log/cache:** Response HTTP berpotensi tersimpan di *browser devtools*, proxy, atau log; mengirim hash memperluas permukaan kebocoran data.

## 4. Contoh Response Aman pada Implementasi Aktual
Implementasi `src/service/auth.service.ts` menggunakan `select` eksplisit sehingga hanya profil publik yang dikirim:

```json
{
  "success": true,
  "message": "Login berhasil",
  "data": {
    "id": 1,
    "nama": "Pengguna Uji P9",
    "email": "test-p9-auth@example.com",
    "nim": "240160229701",
    "createdAt": "2026-12-30T06:52:47.000Z"
  }
}
```
Tidak terdapat `password`, `passwordHash`, `salt`, maupun token pada response maupun log server.
