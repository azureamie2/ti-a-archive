---
id: exp_basdat_bab2
subject_slug: basdat
semester: 1
section: pre-uts
chapter_order: 2
topic_title: "Bab 2: Entity Relationship Diagram (ERD): Notasi Chen, Klasifikasi Atribut, & Derajat Relasi"
---

# Bab 2: Pemodelan Konseptual Entity Relationship Diagram (ERD)

## 1. Komponen Pokok ERD (Notasi Peter Chen)

ERD (*Entity Relationship Diagram*) adalah model konseptual semantik data yang digunakan untuk menggambarkan struktur logis basis data sebelum ditransformasikan menjadi tabel-tabel fisik.

![Klasifikasi Atribut Lengkap ERD Chen](/materials/basdat/jenis-atribut-erd-chen.png)

Tiga komponen utama dalam notasi Chen:
1. **Entitas (*Entity*)**:
   - Objek di dunia nyata yang dapat dibedakan dari objek lain dan bermakna bagi organisasi. Digambarkan dengan simbol **Persegi Panjang**.
   - *Entitas Kuat*: Entitas mandiri yang keberadaannya tidak bergantung pada entitas lain (contoh: `MAHASISWA`, `DOKTER`, `BARANG`).
   - *Entitas Lemah (*Weak Entity*)*: Entitas yang keberadaannya mutlak bergantung pada entitas kuat; tidak memiliki primary key sendiri melainkan hanya *partial key/discriminator*. Digambarkan dengan **Persegi Panjang Ganda** (contoh: `TANGGUNGAN_ANAK` bergantung pada entitas `KARYAWAN`).
2. **Atribut (*Attribute*)**:
   - Karakteristik atau sifat yang mendeskripsikan suatu entitas. Digambarkan dengan simbol **Elips (Oval)**.
3. **Relasi (*Relationship*)**:
   - Hubungan logis yang mengaitkan dua atau lebih entitas. Digambarkan dengan simbol **Belah Ketupat (Diamond)**.

---

## 2. Taksonomi Enam (6) Jenis Atribut dalam ERD

Berdasarkan struktur dan perilakunya, atribut diklasifikasikan menjadi:

![Atribut Multivalued dan Composite](/materials/basdat/multivalued-composite-erd.png)

| Jenis Atribut | Simbol Notasi Chen | Definisi & Karakteristik | Contoh Konkret |
| :--- | :---: | :--- | :--- |
| **1. Atribut Kunci (*Key Attribute*)** | Elips dengan **teks digarisbawahi** (`<u>kode_barang</u>`) | Atribut yang nilainya unik dan membedakan setiap instan baris entitas secara mutlak. | `NIM`, `kode_barang`, `no_transaksi`, `id_dokter`. |
| **2. Atribut Sederhana (*Simple/Atomic*)** | Elips tunggal standar | Atribut yang tidak dapat dipecah lagi menjadi bagian-bagian yang lebih kecil yang bermakna. | `jenis_kelamin`, `golongan_darah`, `harga_satuan`. |
| **3. Atribut Komposit (*Composite Attribute*)** | Elips bercabang menjadi sub-elips | Atribut yang dapat dipecah menjadi beberapa sub-atribut komponen yang lebih mendasar. | Atribut `name` dipecah menjadi `first-name`, `middle-initial`, `last-name`. Atribut `address` dipecah menjadi `street`, `city`, `state`, `zip-code`. |
| **4. Atribut Bernilai Tunggal (*Single-Valued*)** | Elips tunggal standar | Atribut yang hanya memiliki tepat satu nilai untuk setiap baris data entitas. | `tanggal_lahir`, `NIM`. Seseorang hanya memiliki 1 tanggal lahir. |
| **5. Atribut Bernilai Banyak (*Multivalued Attribute*)** | **Elips Ganda (*Double Ellipse*)** | Atribut yang dapat memiliki lebih dari satu nilai untuk instan entitas yang sama. | `phone_number` (seseorang bisa memiliki 2–3 nomor HP), `gelar_akademik`, `hobi`. |
| **6. Atribut Turunan (*Derived Attribute*)** | **Elips Garis Putus-Putus (*Dashed Ellipse*)** | Atribut yang nilainya tidak disimpan permanen, melainkan dihitung (*computed*) dari nilai atribut lain. | `age` (dihitung dari selisih tanggal sekarang dengan `date_of_birth`), `total_bayar` (dihitung dari `jumlah × harga`). |

---

## 3. Derajat Relasi (*Relationship Degree*)

Derajat relasi menunjukkan jumlah entitas yang berpartisipasi dalam satu relasi:
1. **Derajat Satu (Relasi Unary / Rekursif)**:
   - Relasi yang menghubungkan satu entitas dengan dirinya sendiri.
   - *Contoh*: Entitas `KARYAWAN` memiliki relasi *memimpin/supervisi* terhadap sesama `KARYAWAN` (karyawan manajer memimpin karyawan staf).
2. **Derajat Dua (Relasi Binary)**:
   - Relasi yang menghubungkan dua tipe entitas berbeda (merupakan bentuk relasi paling umum).
   - *Contoh*: `DOKTER` *membuat* `RESEP`, `PELANGGAN` *melakukan* `TRANSAKSI`.
3. **Derajat Tiga (Relasi Ternary)**:
   - Relasi yang menghubungkan tiga tipe entitas sekaligus dalam satu peristiwa transaksi.
   - *Contoh*: Relasi *pemberian tugas* melibatkan entitas `PEGAWAI`, `PROYEK`, dan `LOKASI`.

---

## 4. Rasio Kardinalitas Hubungan (*Cardinality Ratio*)

Kardinalitas memetakan jumlah maksimum keterlibatan entitas satu terhadap entitas lain:
- **Satu ke Satu (1 : 1)**:
  - Setiap baris pada entitas A berpasangan dengan maksimal 1 baris pada entitas B, dan sebaliknya.
  - *Contoh*: Satu `DOSEN` hanya dapat menjabat sebagai Ketua Jurusan di satu `JURUSAN`.
- **Satu ke Banyak (1 : N atau 1 : ∞)**:
  - Satu baris pada entitas A dapat berpasangan dengan banyak baris pada entitas B, tetapi satu baris entitas B hanya terikat pada satu baris entitas A.
  - *Contoh*: Satu `DOKTER` membuat banyak `RESEP`, namun satu lembar resep hanya dibuat oleh tepat satu dokter.
- **Banyak ke Banyak (M : N atau ∞ : ∞)**:
  - Satu baris entitas A berpasangan dengan banyak baris entitas B, dan satu baris entitas B dapat berpasangan dengan banyak baris entitas A.
  - *Contoh*: `MAHASISWA` *mengambil* `MATA_KULIAH` (satu mahasiswa mengambil banyak matkul, satu matkul diikuti banyak mahasiswa).
  - **Kaidah Relasional**: Relasi M:N **tidak dapat diimplementasikan langsung** dalam basis data relasional. Relasi M:N wajib diurai dengan menghadirkan **Tabel Penghubung (*Bridge Table / Junction Table*)** (misal: tabel `detail_penjualan` atau `ambil_mk`).
