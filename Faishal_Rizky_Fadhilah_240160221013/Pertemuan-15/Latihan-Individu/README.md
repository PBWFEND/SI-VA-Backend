# Latihan Individu — Pertemuan 15 (§19)

Struktur dipisahkan secara jelas antara modul implementasi (`src/`) dan pengujian (`tests/`).

```text
Latihan-Individu/
├── README.md
├── src/
│   └── deployment-helpers.ts
└── tests/
    ├── latihan-1-preflight-compare.test.ts
    ├── latihan-2-missing-dist.test.ts
    ├── latihan-3-port-invalid.test.ts
    ├── latihan-4-graceful-shutdown.test.ts
    ├── latihan-5-cors-origin.test.ts
    └── latihan-6-dockerfile-timeout.test.ts
```

## Menjalankan Seluruh Latihan
```bash
node --test --experimental-strip-types tests/latihan-*.test.ts
```
