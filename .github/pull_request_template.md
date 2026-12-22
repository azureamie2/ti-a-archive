## Ringkasan Perubahan

<!-- Jelaskan secara singkat apa yang ditambahkan, diperbaiki, atau diperbarui -->

## Jenis Perubahan

- [ ] Materi / ringkasan bab Markdown
- [ ] Bank soal CBT / latihan praktikum
- [ ] Perbaikan bug
- [ ] Fitur atau perbaikan UI
- [ ] Dokumentasi / CI-CD

## Daftar Periksa Sebelum Merge

- [ ] `npm --prefix client run typecheck` lolos
- [ ] `npm --prefix client run lint` lolos
- [ ] `npm test` lolos
- [ ] `npm run build` lolos
- [ ] Tidak ada file database lokal (`*.db`), `client/dist/`, atau rahasia yang ikut ter-commit
- [ ] Jika mengubah UI: sudah dicek pada mode gelap, mode terang, dan ukuran layar mobile
