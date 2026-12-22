# StudyHub TI

Portal belajar mandiri untuk mahasiswa D3 Teknik Informatika. Mencakup bahan kuliah Semester 1 sampai Semester 4, ringkasan bab Markdown, simulasi kuis CBT, papan peringkat progres belajar, serta sandbox praktikum MariaDB SQL dan PHP 8.5.

Live site: [https://arul.cc.cd](https://arul.cc.cd)

## Fitur Utama

- **Kurikulum Semester 1 - 4 (Pre-UTS & Post-UTS):** Modul unduhan (PDF, PPT, DOCX), ringkasan bab Markdown dengan penanda selesai, dan pencarian cepat (`Ctrl+K`).
- **Simulasi Kuis CBT:** Mode simulasi ujian (timer 60 menit) dan mode latihan mandiri dengan pembahasan per soal, petunjuk bertahap 2 tingkat, serta rekap topik lemah.
- **SQL Training & Live-Exam Sandbox:** Terminal MariaDB pribadi per akun dengan 10 database praktikum (`db_toko`, `akademik`, `restoran`, `hotel`, dan lainnya), 6 modul materi sintaks, dan 30 soal latihan ujian live dengan pemeriksaan otomatis.
- **PHP 8.5 Code Runner:** 17 topik praktikum PHP dari dasar hingga studi kasus form penjualan dengan pratinjau HTML dan stdout langsung.
- **Papan Peringkat:** Akumulasi poin dari penyelesaian bab, skor terbaik kuis CBT, latihan SQL, dan topik PHP.
- **Tema & Latar Belakang:** Mode gelap dan terang serta pemilih latar belakang di halaman utama.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, React Router, React Markdown, Lucide React
- **Backend:** Node.js 22, Express 5, SQLite (`better-sqlite3`), JWT, Helmet, `express-rate-limit`
- **Deployment:** GitHub Actions CI/CD, Tailscale, Nginx, systemd

## Struktur Repositori

```text
web-study/
├── client/                  # Frontend React + TypeScript + Vite
│   ├── public/              # Aset statis dan wallpaper lokal
│   └── src/
│       ├── components/      # CBTQuiz, ReaderView, SQLSandbox, PHPSandbox, Navbar, modal
│       ├── data/            # Data kurikulum semester dan modul sintaks SQL
│       ├── lib/             # Klien API, utilitas tema, wallpaper, dan parser Markdown
│       └── pages/           # HomePage, SubjectPage, ToolPage, LeaderboardPage, AdminPage
├── server/                  # Backend Express + SQLite
│   ├── db/                  # Skema SQLite, seeder, mesin SQL sandbox, bank soal, dan bab .md
│   ├── lib/                 # Utilitas auth, poin, parser Markdown, dan multipart upload
│   ├── routes/              # api.js, auth.js, admin.js
│   └── storage/materials/   # Berkas modul kuliah yang diindeks
├── scripts/                 # Skrip sinkronisasi materi dan migrasi
├── tests/                   # Automated test suite (`node --test`)
├── deploy/                  # Template systemd, Nginx, dan panduan CI/CD
└── .github/workflows/       # Pipeline CI/CD GitHub Actions
```

## Menjalankan Secara Lokal

### Prasyarat

- Node.js 20+ (disarankan Node.js 22 LTS)
- npm 10+
- PHP CLI (opsional, dibutuhkan bila ingin mengeksekusi kode di PHP Runner secara lokal)

### Instalasi

```bash
git clone https://github.com/zuraruldev/web-study.git
cd web-study

npm ci
npm --prefix client ci
```

### Variabel Lingkungan (Opsional)

Konfigurasikan variabel lingkungan berikut untuk server produksi (atau lewat unit `systemd`):

```bash
PORT=3000
NODE_ENV=development
ADMIN_EMAIL=<email-admin>
ADMIN_PASSWORD=<kata-sandi-admin>
JWT_SECRET=<kunci-jwt>
ADMIN_SECRET_KEY=<kunci-admin>
```

### Perintah Pengembangan

```bash
# Jalankan backend (:3000) dan frontend Vite (:5173) bersamaan
npm run dev

# Jalankan typecheck, linter, test suite, dan build produksi
npm --prefix client run typecheck
npm --prefix client run lint
npm test
npm run build

# Jalankan server produksi (API + static client/dist)
npm start
```

| Script | Fungsi |
|---|---|
| `npm run dev` | Menjalankan server Express dan dev server Vite bersamaan |
| `npm run build` | Mengompilasi TypeScript dan membangun bundle produksi ke `client/dist/` |
| `npm start` | Menjalankan server produksi di port `3000` |
| `npm test` | Menjalankan seluruh pengujian otomatis di folder `tests/` |
| `npm run seed` | Mengisi ulang data mata kuliah, bab Markdown, dan bank soal ke SQLite |
| `npm run sync` | Memindai `server/storage/materials/` dan menyinkronkan metadata berkas |

## Berkontribusi

Teman sekelas dan kontributor sangat dipersilakan menambahkan ringkasan bab Markdown, soal latihan CBT, atau perbaikan tampilan. Baca panduan lengkap di [CONTRIBUTING.md](CONTRIBUTING.md) sebelum membuka Pull Request.

## Deployment & CI/CD

Repositori ini menggunakan GitHub Actions (`.github/workflows/ci-cd.yml`) untuk menjalankan typecheck, test, build, lalu auto-deploy ke VPS lewat Tailscale saat ada push ke `main`. Detail konfigurasi tersedia di [deploy/CICD_SETUP.md](deploy/CICD_SETUP.md).

## Lisensi

Dirilis di bawah lisensi [ISC](LICENSE).
