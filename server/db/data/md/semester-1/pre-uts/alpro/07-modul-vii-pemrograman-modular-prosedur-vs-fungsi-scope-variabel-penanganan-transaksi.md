---
id: exp_alpro_modul7
subject_slug: alpro
semester: 1
section: pre-uts
chapter_order: 7
topic_title: "Modul VII: Pemrograman Modular: Prosedur vs Fungsi, Scope Variabel, & Penanganan Transaksi"
---

# Modul VII: Pemrograman Modular: Prosedur vs Fungsi, Scope Variabel, & Penanganan Transaksi

## 1. Filosofi Pemrograman Modular & Prinsip DRY
Pemrograman modular menerapkan prinsip **Divide and Conquer**: memecah persoalan perangkat lunak yang besar menjadi subprogram-subprogram kecil yang mandiri (*dekomposisi*).

Manfaat arsitektur modular:
- **Reusability**: Subprogram dapat dipanggil berulang kali dari bagian manapun (*Don't Repeat Yourself*).
- **Maintainability**: Pelacakan dan perbaikan bug terlokalisasi di satu subprogram.
- **Abstraksi**: Pengguna modul hanya perlu mengetahui parameter input dan hasil keluaran tanpa harus memahami algoritma internalnya.

---

## 2. Perbedaan Fundamental: Fungsi (*Function*) vs Prosedur (*Procedure*)
Di dalam bahasa PHP, baik fungsi maupun prosedur sama-sama dideklarasikan menggunakan satu kata kunci yang seragam, yaitu `function`. Namun secara konseptual ilmu komputer:

| Dimensi Perbandingan | Fungsi (*Function*) | Prosedur (*Procedure*) |
| :--- | :--- | :--- |
| **Nilai Kembalian (*Return Value*)** | **Wajib mengembalikan nilai** ke pemanggilnya melalui pernyataan `return`. | **Tidak mengembalikan nilai** (`void`). Bekerja melalui *side-effect* (misal langsung mencetak output atau memodifikasi state). |
| **Cara Pemanggilan** | Dapat ditempatkan di dalam ekspresi matematika atau ditampung ke variabel: `$x = hitung(5) + 10;` | Dipanggil sebagai pernyataan instruksi yang berdiri sendiri: `tampilkanNota();` |
| **Tujuan Utama** | Transformasi data dan menghasilkan nilai kalkulasi matematis. | Menjalankan serangkaian aksi terstruktur (mencetak nota, menyimpan log). |

---

## 3. Bedah Script Program Berdasarkan Referensi Proyek

### A. Prosedur Tanpa Argumen (`prosedur-nonparameter.php`)
```php
<?php
// Deklarasi prosedur tanpa parameter
function hitung_luas_segitiga() {
    $alas = 10;
    $tinggi = 12;
    $luas = 0.5 * $alas * $tinggi;

    echo "<h3><b>Prosedur Tanpa Argumen</b></h3>";
    echo "<b>Prosedur untuk menghitung Luas Segitiga</b><hr>";
    echo "<i>Hasil Perhitungan :</i><br>";
    echo "Luas Segitiga dengan alas $alas cm dan tinggi $tinggi cm adalah $luas cm";
}

// Pemanggilan prosedur
hitung_luas_segitiga();
?>
```

---

### B. Prosedur Dengan Argumen Dinamis (`prosedur-withparameter.php`)
```php
<?php
// Deklarasi prosedur dengan argumen
function hitung_luas_segitiga_dinamis($alas, $tinggi) {
    $luas = 0.5 * $alas * $tinggi;

    echo "<h3><b>Prosedur Dengan Argumen</b></h3>";
    echo "<b>Prosedur untuk menghitung Luas Segitiga</b><hr>";
    echo "<i>Hasil Perhitungan :</i><br>";
    echo "Luas Segitiga dengan alas $alas cm dan tinggi $tinggi cm adalah $luas cm";
}

// Pemanggilan prosedur dengan passing parameter
hitung_luas_segitiga_dinamis(15, 10);
?>
```

---

### C. Pemrosesan Transaksi Belanja & Diskon Bertingkat (`tugas-output.php`)
```php
<?php
// Mengambil data transaksi dari form input
$customer = $_POST['customer'];
$nama_barang = $_POST['nama_barang'];
$harga = (float)$_POST['harga'];
$jumlah = (int)$_POST['jumlah'];

// Variabel global untuk menampung hasil
$total_belanja = 0;
$diskon = 0;
$total_bayar = 0;

// Prosedur 1: Menghitung total belanja awal
function hitungTotalBelanja($harga, $jumlah) {
    global $total_belanja;
    $total_belanja = $harga * $jumlah;
}

// Prosedur 2: Menghitung diskon bertingkat (Nested IF-ELSE)
function hitungDiskon($total) {
    global $diskon;
    if ($total >= 100000) {
        $diskon = 0.10 * $total; // Diskon 10% jika belanja >= 100 ribu
    } elseif ($total >= 50000) {
        $diskon = 0.05 * $total; // Diskon 5% jika belanja >= 50 ribu
    } else {
        $diskon = 0;
    }
}

// Prosedur 3: Menghitung total bayar akhir
function hitungTotalBayar() {
    global $total_belanja, $diskon, $total_bayar;
    $total_bayar = $total_belanja - $diskon;
}

// Eksekusi prosedur secara sekuensial
hitungTotalBelanja($harga, $jumlah);
hitungDiskon($total_belanja);
hitungTotalBayar();

echo "<h3>NOTA TRANSAKSI PEMBELIAN</h3><hr>";
echo "Pelanggan     : " . $customer . "<br>";
echo "Nama Barang   : " . $nama_barang . "<br>";
echo "Total Belanja : Rp " . number_format($total_belanja, 0, ',', '.') . "<br>";
echo "Potongan Diskon : Rp " . number_format($diskon, 0, ',', '.') . "<br>";
echo "<b>Total Bayar : Rp " . number_format($total_bayar, 0, ',', '.') . "</b><br>";
?>
```

---

## 4. Mekanisme Parameter: Passing by Value vs Passing by Reference

| Mekanisme | Sintaks Parameter | Cara Kerja di Memori | Dampak pada Variabel Asli di Luar |
| :--- | :--- | :--- | :--- |
| **Passing by Value** (Bawaan) | `function ubah($x)` | Menyalin salinan nilai variabel ke memori lokal fungsi. | **TIDAK ADA PERUBAHAN** pada variabel asli di luar fungsi. |
| **Passing by Reference** | `function ubah(&$x)` | Mengirimkan alamat memori (*memory pointer*) dari variabel asli menggunakan tanda `&`. | **LANGSUNG MENGUBAH NILAI** variabel asli di luar fungsi. |
