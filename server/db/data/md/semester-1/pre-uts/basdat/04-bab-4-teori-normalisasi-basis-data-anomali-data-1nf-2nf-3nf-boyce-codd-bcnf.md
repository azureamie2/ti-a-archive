---
id: exp_basdat_bab4
subject_slug: basdat
semester: 1
section: pre-uts
chapter_order: 4
topic_title: "Bab 4: Teori Normalisasi Basis Data: Anomali Data, 1NF, 2NF, 3NF, & Boyce-Codd (BCNF)"
---

# Bab 4: Teori Normalisasi Basis Data Relasional

## 1. Definisi & Tujuan Normalisasi

**Normalisasi** adalah teknik pendekatan bertahap dalam perancangan basis data relasional dengan menerapkan serangkaian aturan (*normal forms*) untuk menguraikan tabel-tabel kompleks menjadi struktur tabel yang ramping, efisien, dan bebas redundansi.

### Tujuan Pokok Normalisasi:
1. Meminimalkan kemubaziran data (*redundancy minimization*).
2. Memudahkan proses pemeliharaan dan pembaruan data (*efficient updates*).
3. Mencegah terjadinya kehilangan data secara tidak sengaja (*data loss prevention*).
4. Menghilangkan anomali operasi data.

---

## 2. Tiga Jenis Anomali Data pada Tabel Tidak Normal

Jika skema basis data dirancang buruk tanpa normalisasi, sistem akan mengalami tiga anomali fatal:

| Jenis Anomali | Istilah Teknis | Manifestasi Permasalahan Nyata |
| :--- | :--- | :--- |
| **Anomali Penyisipan** | *Insertion Anomaly* | Kondisi di mana data baru **tidak dapat dimasukkan** ke dalam tabel tanpa harus memasukkan data entitas lain yang belum ada. *(Contoh: Tidak bisa memasukkan mata kuliah baru jika belum ada mahasiswa yang mendaftar matkul tersebut).* |
| **Anomali Penghapusan** | *Deletion Anomaly* | Terjadinya **kehilangan informasi penting lain yang tidak diinginkan** saat menghapus suatu baris data. *(Contoh: Ketika menghapus mahasiswa terakhir yang mengambil matkul X, data profil matkul X ikut terhapus dari sistem).* |
| **Anomali Pembaruan** | *Update Anomaly* | Perubahan data pada satu rekaman menyebabkan ketidakkonsistenan karena data yang sama tersimpan di banyak baris dan tidak semuanya ter-update secara serentak. |

---

## 3. Tahapan Tingkatan Bentuk Normal (*Normal Forms*)

```text
Tabel Tidak Normal (UNF)
         │
         ▼  Hilangkan repeating group / jadikan setiap kolom bernilai atomik
Bentuk Normal Pertama (1NF)
         │
         ▼  Hilangkan ketergantungan parsial (partial dependency) terhadap primary key komposit
Bentuk Normal Kedua (2NF)
         │
         ▼  Hilangkan ketergantungan transitif (transitive dependency: A -> B -> C)
Bentuk Normal Ketiga (3NF)
         │
         ▼  Setiap penentu (determinant) wajib berupa superkey
Boyce-Codd Normal Form (BCNF)
```

### A. Bentuk Normal Pertama (1NF)
- **Syarat Mutlak**: Setiap perpotongan baris dan kolom hanya memuat **satu nilai tunggal (nilai atomik)**.
- **Tindakan**:
  - Tidak boleh ada atribut bernilai ganda (*multivalued*) atau grup berulang (*repeating groups*).
  - Contoh tabel belum 1NF: Kolom `nomor_telepon` berisi `"081234; 085678"`. Untuk memenuhi 1NF, nilai nomor telepon harus dipisah menjadi baris data atomik tersendiri.

### B. Bentuk Normal Kedua (2NF)
- **Syarat Mutlak**:
  1. Tabel telah memenuhi kriteria **1NF**.
  2. Seluruh atribut bukan kunci (*non-key attributes*) harus bergantung secara fungsional penuh (**Full Functional Dependency**) pada Primary Key.
- **Tindakan**:
  - Menghilangkan **Ketergantungan Parsial (*Partial Dependency*)**, yaitu kondisi di mana atribut non-kunci hanya bergantung pada **sebagian** komponen primary key komposit.
  - *Contoh*: Pada tabel `detail_transaksi` dengan PK gabungan `(no_transaksi, kode_barang)`, atribut `nama_barang` dan `harga_barang` hanya bergantung pada `kode_barang` saja (bukan gabungan). Maka atribut barang harus dipisahkan ke tabel master `barang`.

### C. Bentuk Normal Ketiga (3NF)
- **Syarat Mutlak**:
  1. Tabel telah memenuhi kriteria **2NF**.
  2. Tidak boleh ada **Ketergantungan Transitif (*Transitive Dependency*)**.
- **Definisi Transitif**: Kondisi di mana atribut non-kunci bergantung pada atribut non-kunci lainnya (`A → B` dan `B → C`, sehingga secara tidak langsung `A → C`).
- *Contoh*: Tabel `karyawan` memuat kolom `kode_jabatan` dan `nama_jabatan`. Karena `nama_jabatan` bergantung pada `kode_jabatan` (bukan langsung pada `nomor_induk`), maka `kode_jabatan` dan `nama_jabatan` harus dipecah ke tabel tersendiri `jabatan`.

---

## 4. Dua Syarat Mutlak Dekomposisi Tabel yang Baik
Ketika menguraikan tabel menjadi beberapa tabel normal, perancang wajib menjamin:
1. **Dekomposisi Tanpa Kehilangan Informasi (*Lossless-Join Decomposition*)**: Saat tabel-tabel hasil pecahan dihubungkan kembali menggunakan operasi natural join, hasilnya harus menghasilkan baris rekaman yang persis sama dengan tabel semula (tidak muncul baris fiktif/spurious tuples).
2. **Preservasi Ketergantungan (*Dependency Preservation*)**: Seluruh batasan ketergantungan fungsional awal tetap dapat ditegakkan tanpa harus melakukan join tabel.
