---
id: exp_alpro_modul2
subject_slug: alpro
semester: 1
section: pre-uts
chapter_order: 2
topic_title: "Modul II: Mengenal Tipe Data Dasar dan Tipe Data Bentukan (Array & Kalkulator)"
---

# Modul II: Mengenal Tipe Data Dasar dan Tipe Data Bentukan (Array & Kalkulator)

## 1. Klasifikasi Tipe Data dalam PHP
Dalam bahasa PHP, tipe data secara garis besar diklasifikasikan menjadi dua rumpun utama:
1. **Tipe Data Dasar (Skalar / Primitif)**: Hanya dapat menampung satu nilai tunggal dalam satu waktu.
2. **Tipe Data Bentukan (Koleksi / Majemuk)**: Terdiri dari kumpulan tipe data lainnya dalam satu wadah variabel terstruktur.

---

## 2. Rincian Tipe Data Dasar (Skalar)

| Tipe Data | Kata Kunci | Contoh Nilai | Keterangan & Batasan |
| :--- | :--- | :--- | :--- |
| **Integer** | `int` / `integer` | `42`, `-100`, `0` | Bilangan bulat tanpa koma desimal, mendukung format desimal, heksadesimal (`0x`), dan biner (`0b`). |
| **Float / Double** | `float` / `real` | `3.14159`, `-85.75` | Bilangan pecahan/desimal menggunakan titik (`.`) sebagai pemisah fraksional. |
| **String** | `string` | `"Manarul"`, `'Cilacap'` | Rangkaian karakter teks diapit petik ganda (mendukung interpolasi variabel) atau petik tunggal (literal). |
| **Boolean** | `bool` | `TRUE`, `FALSE` | Nilai logika kebenaran, bersifat *case-insensitive* (`true` sama dengan `TRUE`). |
| **NULL** | `null` | `NULL` | Tipe data spesial untuk menandai variabel yang belum diisi nilai atau dikosongkan. |

### Script Program 1: `tipedata-dasar.php`
```php
<?php
// Mendefinisikan berbagai macam tipe data dasar
$nim = "260102025";              // String
$nama = "Arul";                   // String
$umur = 19;                       // Integer
$ipk = 3.85;                      // Float
$is_aktif = true;                 // Boolean
$catatan_khusus = NULL;           // NULL

echo "<h3>Biodata Mahasiswa (Tipe Data Dasar)</h3>";
echo "NIM: " . $nim . "<br>";
echo "Nama: " . $nama . "<br>";
echo "Umur: " . $umur . " tahun<br>";
echo "IPK Semester: " . $ipk . "<br>";
echo "Status Aktif: " . ($is_aktif ? "Ya" : "Tidak") . "<br>";
?>
```

---

## 3. Mengenal Tipe Data Bentukan (Array Homogen vs Heterogen)
Tipe data bentukan adalah struktur data yang mampu menyimpan sekumpulan elemen data sekaligus. Di dalam PHP, tipe bentukan yang paling fundamental adalah **Array**.

Berdasarkan keseragaman tipe elemen di dalamnya, array dibedakan menjadi:
1. **Array Homogen**: Seluruh elemen yang tersimpan memiliki tipe data yang **sama/seragam** (misalnya seluruhnya bertipe `string`).
2. **Array Heterogen**: Elemen-elemen yang tersimpan memiliki tipe data yang **berbeda-beda / campuran** (misal memuat kombinasi `integer`, `string`, dan `float` dalam satu array).

### Script Program 2: `tipedata-bentukan.php` (Sesuai Jobsheet Modul II)
```php
<?php
// 1. Ini contoh array dengan tipe homogen (seluruh elemen berupa string)
$larik = array("satu", "dua", "tiga", "empat");

// 2. Ini contoh array dengan tipe heterogen (campuran integer, string, dan float)
$data = array(
    5,
    "enam",
    7.5,
    "delapan"
);

echo "<h3><b>Ini contoh array dengan tipe homogen</b></h3><hr>";
echo "larik[0] = " . $larik[0] . "<br>";
echo "larik[1] = " . $larik[1] . "<br>";
echo "larik[2] = " . $larik[2] . "<br>";
echo "larik[3] = " . $larik[3] . "<br>";

echo "<p><b>Struktur Array larik:</b>";
echo "<pre>";
print_r($larik);
echo "</pre>";
echo "</p>";
echo "<hr>";

echo "<h3><b>Ini contoh array dengan tipe heterogen</b></h3><hr>";
echo "data[0] = " . $data[0] . "<br>";
echo "data[1] = " . $data[1] . "<br>";
echo "data[2] = " . $data[2] . "<br>";
echo "data[3] = " . $data[3] . "<br>";

echo "<p><b>Struktur Array data:</b>";
echo "<pre>";
print_r($data);
echo "</pre>";
echo "</p>";
?>
```

### Bedah Kode Baris demi Baris `tipedata-bentukan.php`
- **Baris 3**: Deklarasi array homogen `$larik`. Indeks secara implisit dimulai dari nol: `[0] => "satu"` `[1] => "dua"` `[2] => "tiga"` `[3] => "empat"`
- **Baris 6–8**: Deklarasi array heterogen `$data`. Elemen indeks 0 adalah integer `5`, indeks 1 adalah string `"enam"`, indeks 2 adalah float `7.5`, dan indeks 3 adalah string `"delapan"`.
- **Baris 11–14 & 24–27**: Mengakses dan mencetak elemen individu array menggunakan notasi kurung siku `$array[indeks]`.
- **Baris 16–19 & 29–32**: Tag HTML `<pre>...</pre>` (*preformatted text*) berfungsi mempertahankan spasi dan indentasi asli keluaran fungsi `print_r()`, sehingga visualisasi struktur pohon array di browser menjadi sangat rapi dan mudah dianalisis.

### Tampilan Output Program di Browser:
```
Ini contoh array dengan tipe homogen
------------------------------------------------------------
larik[0] = satu
larik[1] = dua
larik[2] = tiga
larik[3] = empat

Struktur Array larik:
Array
(
    [0] => satu
    [1] => dua
    [2] => tiga
    [3] => empat
)
------------------------------------------------------------
Ini contoh array dengan tipe heterogen
------------------------------------------------------------
data[0] = 5
data[1] = enam
data[2] = 7.5
data[3] = delapan

Struktur Array data:
Array
(
    [0] => 5
    [1] => enam
    [2] => 7.5
    [3] => delapan
)
```

---

## 4. Post-Test Modul II: Aplikasi Kalkulator Sederhana (`kalkulator-sederhana.php`)
Implementasi notasi algoritma sekuensial perhitungan 4 operasi aritmatika dasar:

```php
<?php
// Inisialisasi variabel nilai awal A dan B
$A = 20;
$B = 5;

echo "<h3>Ini adalah aplikasi kalkulator sederhana</h3>";
echo "---------------------------------------<br>";
echo "Nilai awal A dan B:<br>";
echo "Nilai A : " . $A . "<br>";
echo "Nilai B : " . $B . "<br>";
echo "---------------------------------------<br>";

// 1. Operasi Penambahan
$hasil = $A + $B;
echo "1. Penambahan<br>";
echo "Hasil A + B = " . $hasil . "<br>";
echo "---------------------------------------<br>";

// 2. Operasi Pengurangan
$hasil = $A - $B;
echo "2. Pengurangan<br>";
echo "Hasil A - B = " . $hasil . "<br>";
echo "---------------------------------------<br>";

// 3. Operasi Perkalian
$hasil = $A * $B;
echo "3. Perkalian<br>";
echo "Hasil A * B = " . $hasil . "<br>";
echo "---------------------------------------<br>";

// 4. Operasi Pembagian
$hasil = $A / $B;
echo "4. Pembagian<br>";
echo "Hasil A / B = " . $hasil . "<br>";
?>
```
