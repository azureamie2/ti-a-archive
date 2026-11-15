---
id: exp_alpro_modul6
subject_slug: alpro
semester: 1
section: pre-uts
chapter_order: 6
topic_title: "Modul VI: Struktur Kontrol Perulangan (FOR, WHILE, DO-WHILE) & Pola Bersarang Segitiga Bintang"
---

# Modul VI: Struktur Kontrol Perulangan (FOR, WHILE, DO-WHILE) & Pola Bersarang Segitiga Bintang

## 1. Filosofi & Tiga Elemen Kunci Perulangan
Perulangan (*looping / iterasi*) adalah struktur kendali program yang mengontrol berapa kali sekumpulan instruksi harus dieksekusi berulang-ulang tanpa perlu menduplikasi baris kode (*prinsip efisiensi pengkodean*).

Setiap struktur loop wajib memiliki tiga elemen:
1. **Inisialisasi (*variable_inisiasi*)**: Nilai awal variabel pencacah (*counter*).
2. **Kondisi Uji (*kondisi_perulangan*)**: Ekspresi boolean penentu apakah loop berlanjut atau berhenti.
3. **Pembaruan Nilai (*peubah*)**: Operasi *increment* `$i++` atau *decrement* `$i--`

---

## 2. Perbandingan Tiga Jenis Loop Utama dalam PHP

| Jenis Loop | Tipe Pengujian | Karakteristik Utama | Sintaks Dasar PHP |
| :--- | :--- | :--- | :--- |
| **`for`** | *Pre-tested* (di awal) | Digunakan saat **jumlah perulangan sudah diketahui pasti** sebelum loop dijalankan. | `for ($i = 1; $i <= $n; $i++) { ... }` |
| **`while`** | *Pre-tested* (di awal) | Mengulang selama kondisi bernilai TRUE. Jika dari awal FALSE, **tidak pernah dieksekusi sama sekali (0 kali)**. | `while ($kondisi) { ...; $i++; }` |
| **`do...while`** | *Post-tested* (di akhir) | Kondisi baru diuji di akhir blok. **Dijamin dieksekusi minimal 1 kali** meski kondisi dari awal bernilai FALSE. | `do { ...; $i++; } while ($kondisi);` |

---

## 3. Perulangan Bersarang (Nested Loop) & Analisis Pola

Perulangan bersarang adalah konstruksi di mana sebuah blok perulangan berada di dalam tubuh perulangan lainnya:
- **Loop Luar (*Outer Loop*)**: Mengontrol pergerakan baris (*row*).
- **Loop Dalam (*Inner Loop*)**: Mengontrol pergerakan kolom (*column*) pada baris yang sedang aktif.

### Script 1: Pola Kotak Segiempat (`perulangan-segiempat.php`)
```php
<?php
$panjang = 5;
$lebar = 4;

for ($baris = 1; $baris <= $lebar; $baris++) {
    for ($kolom = 1; $kolom <= $panjang; $kolom++) {
        echo "* ";
    }
    echo "<br>";
}
?>
```
Output:
```
* * * * * 
* * * * * 
* * * * * 
* * * * * 
```

---

### Script 2: Pola Segitiga Bintang Siku-Siku (`perulangan-segitiga.php`)
```php
<?php
$tinggi = 5;

for ($i = 1; $i <= $tinggi; $i++) {
    // Loop dalam berjalan sebanyak nilai baris aktif ($i)
    for ($j = 1; $j <= $i; $j++) {
        echo "* ";
    }
    echo "<br>";
}
?>
```
Output:
```
* 
* * 
* * * 
* * * * 
* * * * * 
```

### Tracing Logika Segitiga Bintang:
- Saat `$i = 1`: Loop kolom `$j` berjalan dari 1 sampai 1 &rarr; mencetak 1 bintang (`*`).
- Saat `$i = 2`: Loop kolom `$j` berjalan dari 1 sampai 2 &rarr; mencetak 2 bintang (`* *`).
- Saat `$i = 3`: Loop kolom `$j` berjalan dari 1 sampai 3 &rarr; mencetak 3 bintang (`* * *`).
- Pola berulang hingga baris ke-`$tinggi`.

---

## 4. Perintah Lompatan: `break` vs `continue`

| Perintah | Efek pada Eksekusi Loop | Contoh Kasus |
| :--- | :--- | :--- |
| **`break`** | Menghentikan paksa dan **keluar dari seluruh siklus loop** saat itu juga. | Menemukan data yang dicari dalam pencarian array (*early exit*). |
| **`continue`** | **Melompati sisa instruksi pada iterasi berjalan** dan langsung meloncat ke iterasi berikutnya. | Melewati bilangan ganjil saat hanya ingin memproses angka genap. |
