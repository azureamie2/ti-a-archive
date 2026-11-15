---
id: exp_basdat_bab5
subject_slug: basdat
semester: 1
section: pre-uts
chapter_order: 5
topic_title: "Bab 5: Implementasi SQL Komprehensif: Sintaks DDL, DML, DQL (Join & Agregasi) & Studi Kasus Restoran"
---

# Bab 5: Implementasi SQL: DDL, DML, DQL, & Studi Kasus Database Restoran

## 1. Tiga Sub-Bahasa Utama SQL

SQL (*Structured Query Language*) terbagi menjadi sub-bahasa fungsional:
1. **DDL (*Data Definition Language*)**: Perintah untuk mendefinisikan, mengubah, dan menghapus skema struktur objek basis data: `CREATE`, `ALTER`, `DROP`, `TRUNCATE`
2. **DML (*Data Manipulation Language*)**: Perintah untuk memanipulasi baris data di dalam tabel: `INSERT`, `UPDATE`, `DELETE`
3. **DQL (*Data Query Language*)**: Perintah untuk mengekstrak, memfilter, dan menyajikan data dari satu atau banyak tabel: `SELECT`

---

## 2. Sintaks Lengkap DDL (Data Definition Language)

### Membuat Database & Tabel Relasional
```sql
-- 1. Membuat dan memilih database
CREATE DATABASE db_restoran;
USE db_restoran;

-- 2. Membuat tabel master Kategori
CREATE TABLE kategori (
    id_kategori INT AUTO_INCREMENT PRIMARY KEY,
    nama_kategori VARCHAR(50) NOT NULL UNIQUE
);

-- 3. Membuat tabel master Menu
CREATE TABLE menu (
    id_menu INT AUTO_INCREMENT PRIMARY KEY,
    id_kategori INT NOT NULL,
    nama_menu VARCHAR(100) NOT NULL,
    harga DECIMAL(10,2) NOT NULL CHECK (harga >= 0),
    status ENUM('Tersedia', 'Habis') DEFAULT 'Tersedia',
    CONSTRAINT fk_menu_kategori FOREIGN KEY (id_kategori)
        REFERENCES kategori (id_kategori)
        ON UPDATE CASCADE ON DELETE RESTRICT
);
```

### Mengubah Struktur Tabel (ALTER TABLE)
```sql
-- Menambah kolom baru
ALTER TABLE menu ADD COLUMN kalori INT DEFAULT 0;

-- Mengubah tipe data kolom
ALTER TABLE menu MODIFY COLUMN nama_menu VARCHAR(150) NOT NULL;

-- Menghapus kolom
ALTER TABLE menu DROP COLUMN kalori;
```

---

## 3. Sintaks Lengkap DML (Data Manipulation Language)

### A. Memasukkan Baris Data (INSERT)
```sql
-- Memasukkan data ke tabel kategori
INSERT INTO kategori (id_kategori, nama_kategori) VALUES
(1, 'Makanan Utama'),
(2, 'Minuman Dingin'),
(3, 'Camilan / Dessert');

-- Memasukkan data ke tabel menu
INSERT INTO menu (id_menu, id_kategori, nama_menu, harga, status) VALUES
(101, 1, 'Nasi Goreng Spesial', 25000.00, 'Tersedia'),
(102, 1, 'Ayam Bakar Madu', 30000.00, 'Tersedia'),
(103, 2, 'Es Teh Manis', 5000.00, 'Tersedia'),
(104, 3, 'Pisang Bakar Keju', 15000.00, 'Tersedia');
```

### B. Memperbarui Data (UPDATE)
> **PENTING:** Selalu sertakan klausa `WHERE`. Menjalankan `UPDATE` tanpa `WHERE` akan mengubah seluruh baris dalam tabel!
```sql
-- Menaikkan harga Nasi Goreng Spesial menjadi 28000
UPDATE menu 
SET harga = 28000.00 
WHERE id_menu = 101;
```

### C. Menghapus Data (DELETE vs TRUNCATE)
```sql
-- Menghapus satu menu spesifik
DELETE FROM menu WHERE id_menu = 104;

-- TRUNCATE: Mengosongkan seluruh baris tabel secara cepat dan mereset AUTO_INCREMENT ke 1
TRUNCATE TABLE detail_penjualan;
```

---

## 4. Query DQL Lanjutan: Join, Filter, dan Fungsi Agregasi

### A. Penggabungan Dua Tabel (INNER JOIN)
Menggabungkan data dari tabel `menu` dan tabel `kategori` berdasarkan foreign key:
```sql
SELECT 
    m.id_menu,
    m.nama_menu,
    k.nama_kategori,
    m.harga,
    m.status
FROM menu m
INNER JOIN kategori k ON m.id_kategori = k.id_kategori
WHERE m.status = 'Tersedia'
ORDER BY m.harga DESC;
```

### B. Pengelompokan & Filter Agregasi (GROUP BY & HAVING)
Menghitung rata-rata harga menu per kategori dan hanya menampilkan kategori yang memiliki rata-rata harga di atas Rp 10.000:
```sql
SELECT 
    k.nama_kategori,
    COUNT(m.id_menu) AS total_variasi_menu,
    AVG(m.harga) AS rata_rata_harga
FROM kategori k
LEFT JOIN menu m ON k.id_kategori = m.id_kategori
GROUP BY k.id_kategori, k.nama_kategori
HAVING AVG(m.harga) > 10000;
```

> **Perbedaan Klausa WHERE vs HAVING:**
> - `WHERE`: Memfilter baris data mentah **sebelum** proses agregasi/pengelompokan dijalankan.
> - `HAVING`: Memfilter hasil kalkulasi fungsi agregat (`COUNT`, `SUM`, `AVG`, `MAX`, `MIN`) **setelah** klausa `GROUP BY` dievaluasi.
