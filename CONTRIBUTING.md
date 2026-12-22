# Panduan Berkontribusi di StudyHub TI

Terima kasih sudah ingin membantu melengkapi materi, bank soal, dan fitur StudyHub TI untuk teman sekelas D3 Teknik Informatika.

## Cara Kontribusi yang Paling Bermanfaat

1. **Menambah atau Memperbaiki Ringkasan Bab (`.md`):**
   - File ringkasan bab disimpan di `server/db/data/md/`.
   - Gunakan struktur heading Markdown yang rapi (`##`, `###`), tabel ringkas, dan blok kode berlabel bahasa (`sql`, `php`, `bash`, `c`).
2. **Menambah Soal Latihan CBT:**
   - Bank soal terstruktur berada di `server/db/data/` dan didaftarkan lewat seeder di `server/db/seeders.js`.
   - Sertakan 4 opsi jawaban (`A`-`D`), kunci jawaban benar, pembahasan yang jelas, dan topik soal agar analitik topik lemah akurat.
3. **Perbaikan UI, Aksesibilitas, atau Fitur Praktikum:**
   - Kode frontend berada di `client/src/` (React + TypeScript + Tailwind CSS).
   - Pastikan tampilan berjalan rapi di mode gelap, mode terang, desktop, dan layar ponsel tanpa overflow horizontal.

## Alur Kerja Pull Request

1. Fork repositori ini atau buat branch baru dari `main`:
   ```bash
   git checkout -b feat/nama-materi-atau-perbaikan
   ```
2. Pasang dependensi jika belum:
   ```bash
   npm ci
   npm --prefix client ci
   ```
3. Lakukan perubahan, lalu jalankan semua pemeriksaan wajib sebelum commit:
   ```bash
   npm --prefix client run typecheck
   npm --prefix client run lint
   npm test
   npm run build
   ```
4. Buat commit yang ringkas dan jelas menggunakan format Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`).
5. Buka Pull Request ke branch `main` dan isi daftar periksa pada template PR.

## Hal yang Jangan Di-commit

- Jangan commit database lokal (`server/data/*.db`), folder `client/dist/`, `node_modules/`, atau berkas `.env` yang berisi kredensial.
- Jangan sertakan kata sandi, token JWT, atau kunci SSH pada kode maupun dokumentasi.
