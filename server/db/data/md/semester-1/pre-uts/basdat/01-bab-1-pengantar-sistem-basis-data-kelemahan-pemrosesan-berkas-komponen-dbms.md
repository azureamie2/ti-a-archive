---
id: exp_basdat_bab1
subject_slug: basdat
semester: 1
section: pre-uts
chapter_order: 1
topic_title: "Bab 1: Pengantar Sistem Basis Data, Kelemahan Pemrosesan Berkas, & Komponen DBMS"
---

# Bab 1: Pengantar Sistem Basis Data & Arsitektur DBMS

## 1. Evolusi Pemrosesan Data: Manual, Berkas, ke Basis Data

Sebelum era sistem manajemen basis data modern, pengelolaan data organisasi melewati fase **Sistem Pemrosesan Manual** (berbasis lemari arsip fisik/kertas) dan **Sistem Pemrosesan Berkas Tradisional** (*File-Based Processing System* menggunakan file terpisah seperti text/spreadsheet).

### Tiga Kelemahan Fatal Sistem Pemrosesan Berkas Tradisional:
1. **Kemubaziran Data (*Data Redundancy*)**:
   - Data yang sama dicatat berulang-ulang di berbagai departemen/aplikasi yang berbeda karena tidak ada mekanisme berbagi data terpusat (*lack of data sharing*). Akibatnya, pemborosan ruang penyimpanan (*storage overhead*).
2. **Ketidakkonsistenan Data (*Data Inconsistency*)**:
   - Terjadi ketika data yang sama diubah di satu berkas aplikasi, namun tidak diperbarui di berkas aplikasi lain (misal: mahasiswa pindah alamat diperbarui di bagian akademik, tapi di bagian keuangan masih alamat lama). Hal ini merusak **integritas data**.
3. **Kekurangluwesan & Ketergantungan Format (*Lack of Data Independence*)**:
   - Struktur data terikat erat dengan kode program (*program-data dependence*). Jika format berkas diubah (misalnya menambah kolom kode pos), seluruh program aplikasi yang membaca berkas tersebut wajib ditulis ulang dan dikompilasi kembali.

> **Definisi Independensi Data (*Data Independence*):**
> Sifat ketahanan sistem di mana perubahan pada struktur penyimpanan internal berkas/tabel **tidak mempengaruhi** program aplikasi pengguna, dan sebaliknya perubahan program aplikasi tidak mengubah representasi data fisik di penyimpanan.

---

## 2. Analogi Lemari Arsip & Definisi Basis Data

Basis data dapat dianalogikan secara konseptual seperti sebuah **Lemari Arsip Kantor**:
- Lemari arsip memiliki berbagai map folder yang tersusun rapi menurut kategori tertentu (abjad, tanggal, nomor induk).
- Keduanya memiliki prinsip kerja yang sama: **pengaturan data terstruktur**.
- **Tujuan Utama Basis Data**: Menjamin **kemudahan (*ease*)** dan **kecepatan (*speed/performance*)** saat penyimpanan, pengorganisasian, dan pengambilan kembali (*retrieval*) data.

> **Definisi Formal Basis Data (*Database*):**
> Kumpulan data yang saling berelasi secara logis, disimpan secara terstruktur dan terpadu (*integrated*) di media penyimpanan komputer, serta dikelola untuk memenuhi kebutuhan informasi berbagai pemakai dalam suatu organisasi tanpa redundansi yang merugikan.

---

## 3. Tujuh (7) Komponen Utama DBMS (Database Management System)

DBMS adalah perangkat lunak perantara (*middleware*) yang memfasilitasi pembuatan, pemeliharaan, manipulasi, dan pengamanan basis data.

| No | Komponen Utama DBMS | Peran & Deskripsi Operasional | Contoh Wujud Nyata |
| :---: | :--- | :--- | :--- |
| **1** | **Perangkat Keras (*Hardware*)** | Infrastruktur fisik komputer tempat DBMS dan data beroperasi. | Komputer server, hard disk enterprise (SSD/NVMe RAID), memori RAM, switch jaringan. |
| **2** | **Perangkat Lunak (*Software*)** | Program DBMS itu sendiri, sistem operasi, serta aplikasi klien perantara. | Mesin DBMS (MySQL, PostgreSQL, Oracle 10g/19c, SQL Server, MariaDB), OS Linux/Windows Server. |
| **3** | **Basis Data (*Database*)** | Kumpulan berkas tabel, indeks relasi, dan kamus data (*data dictionary*) yang tersimpan. | File fisik tabel `.ibd` (InnoDB MySQL) atau `.mdf` (SQL Server). |
| **4** | **Data** | Entitas nilai fakta aktual yang disimpan beserta metadata (definisi skema struktur data). | Rekaman transaksi pembelian, biodata mahasiswa, stok barang, katalog harga. |
| **5** | **Bahasa Akses Basis Data** | Bahasa standar antarmuka untuk mendefinisikan skema dan memanipulasi baris data. | **SQL (Structured Query Language)**: DDL, DML, DQL, DCL, TCL. |
| **6** | **Prosedur (*Procedure*)** | Instruksi tertulis dan pedoman tata kelola operasional (SOP). | Prosedur login hak akses, panduan validasi formulir input, aturan backup berkala, disaster recovery. |
| **7** | **Pengguna (*People/Users*)** | Manusia yang berinteraksi dengan sistem basis data. | Database Administrator (DBA), System Analyst, Application Programmer, End-User (kasir/staf). |
