---
id: exp_basdat_bab3
subject_slug: basdat
semester: 1
section: pre-uts
chapter_order: 3
topic_title: "Bab 3: Atribut Kunci (Superkey, Candidate, Primary, Foreign, Composite) & Integritas Relasional"
---

# Bab 3: Atribut Kunci & Integritas Basis Data Relasional

## 1. Konsep Dasar & Hirarki Kunci (*Key Attributes*)

Kunci (*Key*) adalah satu atau gabungan dari beberapa atribut yang menjamin keunikan identifikasi setiap baris rekaman (*tuple*) dalam sebuah tabel relasional.

![Skema Relasi Kunci Tabel Karyawan dan Penggajian](/materials/basdat/skema-relasi-tabel-karyawan.png)

### Hirarki Kunci: Dari Superkey Menuju Primary Key
```text
   ┌────────────────────────────────────────────────────────┐
   │                       SUPERKEY                         │
   │  (Satu atau himpunan atribut pengidentifikasi unik)    │
   │  Contoh: (nim), (nim, nama), (nim, alamat, tgl_lahir)  │
   │                                                        │
   │       ┌────────────────────────────────────────┐       │
   │       │             CANDIDATE KEY              │       │
   │       │  (Superkey MINIMAL tanpa atribut liar) │       │
   │       │  Contoh: (nim), (email_kampus)         │       │
   │       │                                        │       │
   │       │       ┌────────────────────────┐       │       │
   │       │       │      PRIMARY KEY       │       │       │
   │       │       │  (Dipilih paling ideal)│       │       │
   │       │       │  Contoh: (nim)         │       │       │
   │       │       └────────────────────────┘       │       │
   │       │                                        │       │
   │       │             ALTERNATE KEY              │       │
   │       │  (Candidate key cadangan)              │       │
   │       │  Contoh: (email_kampus)                │       │
   │       └────────────────────────────────────────┘       │
   └────────────────────────────────────────────────────────┘
```

| Jenis Kunci | Definisi Matematis & Karakteristik | Contoh Kasus Tabel Mahasiswa |
| :--- | :--- | :--- |
| **Superkey** | Kumpulan satu atau lebih atribut yang mengidentifikasi baris secara unik. Memiliki kelemahan memuat kolom mubazir. | `{nim}`, `{nim, nama}`, `{nim, nama, alamat}`. |
| **Candidate Key** | Superkey yang **minimal** (tidak memuat subset atribut unik lain). Setiap candidate key pasti superkey, tetapi tidak semua superkey adalah candidate key. | `{nim}` dan `{nomor_ktp}`. Keduanya sama-sama unik dan ringkas. |
| **Primary Key (PK)** | Candidate key terpilih yang dijadikan penentu identitas utama baris data. Syarat: **tidak boleh bernilai NULL (*NOT NULL*) dan harus UNIK**. | Dipilih `{nim}` karena lebih ringkas dan stabil dibanding nomor KTP. |
| **Alternate Key** | Candidate key yang tidak terpilih menjadi Primary Key (kunci alternatif/cadangan). | `{nomor_ktp}` atau `{email}`. |
| **Composite Key** | Primary key yang dibentuk dari **kombinasi dua atau lebih atribut** secara bersama-sama. | Tabel `detail_transaksi` menggunakan `(no_transaksi, kode_barang)` sebagai PK gabungan. |
| **Foreign Key (FK)** | Atribut di suatu tabel yang menjadi **Primary Key di tabel lain**. Berfungsi sebagai tali penghubung integritas relasi antar tabel. | Kolom `id_pelanggan` di tabel `transaksi` merujuk pada PK `id_pelanggan` di tabel `pelanggan`. |

---

## 2. Aturan Integritas Basis Data Relasional (*Data Integrity*)

DBMS menerapkan aturan integritas otomatis untuk mencegah data rusak (*corrupted data*):

### A. Integritas Entitas (*Entity Integrity Rule*)
- **Aturan**: Setiap tabel wajib memiliki Primary Key, dan nilai atribut Primary Key **TIDAK BOLEH BERNILAI NULL** (*must not be null*) serta tidak boleh duplikat.
- **Rasional**: Jika primary key bernilai NULL, maka baris data tersebut kehilangan identitasnya dan mustahil dibedakan dari rekaman lain.

### B. Integritas Referensial (*Referential Integrity Rule*)
- **Aturan**: Nilai kolom Foreign Key (FK) pada tabel anak (*child table*) **wajib cocok dengan salah satu nilai Primary Key yang sah** pada tabel induk (*parent table*), atau bernilai NULL (jika diperbolehkan).
- **Mekanisme Opsi Perubahan Relasional**:
  1. `ON DELETE CASCADE`: Jika baris induk dihapus, seluruh baris anak yang merujuk padanya otomatis ikut dihapus.
  2. `ON DELETE RESTRICT / NO ACTION`: Menolak penghapusan baris induk jika masih ada baris anak yang merujuknya.
  3. `ON DELETE SET NULL`: Jika baris induk dihapus, nilai kolom FK pada baris anak diubah menjadi NULL.

### C. Integritas Wilayah / Domain (*Domain Integrity*)
- Membatasi jenis, format, rentang nilai, dan tipe data yang sah bagi suatu atribut (misal: kolom `status` hanya boleh diisi `'Tersedia'`, `'Disewa'`, atau `'Servis'`).
