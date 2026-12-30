# Latihan 3 & 4 — Klaim `exp` dan Perbandingan Umur Access Token

## Latihan 3 — Mengapa Klaim `exp` Harus Diverifikasi pada Setiap Request?
1. JWT bersifat *stateless*: server tidak menyimpan sesi aktif di memori/database untuk setiap token yang sudah terbit.
2. Jika klaim `exp` tidak diperiksa pada setiap request, token yang pernah terbit akan berlaku selamanya meskipun sudah melewati masa berlaku.
3. Dengan memverifikasi `now < payload.exp` di `verifikasiAccessToken()`, setiap request otomatis menolak token kedaluwarsa dengan `401 Unauthorized` (`TOKEN_EXPIRED`).

## Latihan 4 — Perbandingan Access Token 15 Menit vs 24 Jam Saat Bocor

| Aspek | Umur 15 Menit (`900` detik) | Umur 24 Jam (`86400` detik) |
| :--- | :--- | :--- |
| **Jendela penyalahgunaan** | Maksimal 15 menit sejak diterbitkan | Hingga 1 hari penuh |
| **Dampak jika bocor** | Terbatas dan lebih cepat kadaluwarsa | Risiko akses ilegal jauh lebih lama |
| **Keseimbangan UX** | Lebih aman; idealnya dipasangkan mekanisme re-login/refresh token | Jarang re-login, tetapi tidak disarankan untuk access token |
