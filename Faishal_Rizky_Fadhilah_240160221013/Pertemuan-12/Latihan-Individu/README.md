# Latihan Individu — Pertemuan 12 (§17)

Struktur dipisahkan secara jelas antara modul implementasi (`src/`) dan pengujian (`tests/`).

```text
Latihan-Individu/
├── README.md
├── latihan-5-6-analisis.md
├── src/
│   ├── env-check.ts
│   ├── error-demo.ts
│   ├── logger-demo.ts
│   └── process-events-demo.ts
└── tests/
    ├── latihan-1-get-buku-not-found.test.ts
    ├── latihan-2-error-forbidden.test.ts
    ├── latihan-3-log-level.test.ts
    ├── latihan-4-redaksi-password.test.ts
    ├── latihan-5-exception-rejection.test.ts
    └── latihan-6-env-salah.test.ts
```

## Menjalankan Seluruh Latihan
```bash
node --test --experimental-strip-types tests/latihan-*.test.ts
```
