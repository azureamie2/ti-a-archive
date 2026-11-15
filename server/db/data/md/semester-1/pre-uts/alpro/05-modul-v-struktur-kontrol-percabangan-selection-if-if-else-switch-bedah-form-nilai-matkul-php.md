---
id: exp_alpro_modul5
subject_slug: alpro
semester: 1
section: pre-uts
chapter_order: 5
topic_title: "Modul V: Struktur Kontrol Percabangan (Selection IF, IF-ELSE, SWITCH) & Bedah Form nilai-matkul.php"
---

# Modul V: Struktur Kontrol Percabangan (Selection IF, IF-ELSE, SWITCH) & Bedah Form nilai-matkul.php

## 1. Konsep Dasar Struktur Seleksi
Struktur seleksi (percabangan / pengambilan keputusan) adalah struktur kendali program di mana sekumpulan instruksi hanya akan dieksekusi jika kondisi ekspresi logika tertentu terpenuhi (`TRUE`).

### Macam-Macam Seleksi dalam PHP:
1. **Statement IF**: Percabangan tunggal, instruksi dieksekusi jika kondisi bernilai benar.
2. **Statement IF-ELSE**: Percabangan ganda, memilih antara blok instruksi jika kondisi benar atau blok alternatif jika salah.
3. **Statement IF-ELSEIF-ELSE**: Percabangan majemuk bertingkat untuk menguji lebih dari dua kondisi secara hierarkis.
4. **Statement SWITCH-CASE**: Percabangan berbasis perbandingan nilai konstan diskrit terhadap suatu ekspresi variabel tunggal.

---

## 2. Bedah Lengkap Kode Praktikum: `nilai-matkul.php` (Sesuai Referensi Obsidian)
Program ini mengintegrasikan formulir antarmuka HTML dengan skrip pemrosesan PHP untuk menghitung nilai akhir mahasiswa berdasarkan bobot persentase, menentukan grade huruf, serta memberikan predikat kelulusan dan sapaan yang sesuai.

### A. Struktur Form HTML
```html
<form method="POST">
    <label>Nama Mahasiswa:</label><br>
    <input type="text" name="nama" value="Ernawati" required><br><br>

    <label>Jenis Kelamin:</label><br>
    <input type="radio" name="jk" value="L"> Laki-laki (L)
    <input type="radio" name="jk" value="P" checked> Perempuan (P)<br><br>

    <label>Mata Kuliah:</label><br>
    <input type="text" name="matkul" value="Alpro" required><br><br>

    <label>Nilai Lain-lain (40%):</label><br>
    <input type="number" step="any" name="nilai_lain" min="0" max="100" required><br><br>

    <label>Nilai UTS (30%):</label><br>
    <input type="number" step="any" name="uts" min="0" max="100" required><br><br>

    <label>Nilai UAS (30%):</label><br>
    <input type="number" step="any" name="uas" min="0" max="100" required><br><br>

    <input type="submit" name="proses" value="Hitung Nilai">
</form>
```

- **`method="POST"`**: Mengirimkan data input ke HTTP request body secara aman di balik layar tanpa mengekspos parameter di URL bar.
- **`name="..."`**: Kunci asosiatif yang digunakan untuk menangkap data pada superglobal `$_POST` di PHP.
- **`type="radio"`**: Pilihan eksklusif jenis kelamin (L atau P).
- **`type="number" step="any"`**: Memvalidasi input hanya berupa bilangan numerik (termasuk desimal berkoma).

---

### B. Pemrosesan Logika Percabangan PHP
```php
<?php
if (isset($_POST['proses'])) {
    // 1. Pengambilan dan Konversi Tipe Data
    $nama = $_POST['nama'];
    $jk = $_POST['jk'];
    $matkul = $_POST['matkul'];
    $nilai_lain = (float)$_POST['nilai_lain'];
    $uts = (float)$_POST['uts'];
    $uas = (float)$_POST['uas'];

    // 2. Logika Seleksi Panggilan Sapaan Berdasarkan Jenis Kelamin
    if (strtoupper($jk) == "L" || strtolower($jk) == "laki-laki") {
        $panggilan = "Mas";
    } elseif (strtoupper($jk) == "P" || strtolower($jk) == "perempuan") {
        $panggilan = "Mba";
    } else {
        $panggilan = "";
    }

    // 3. Perhitungan Nilai Akhir Berdasarkan Bobot Resmi
    // Nilai Lain-lain 40%, UTS 30%, UAS 30%
    $total = (0.40 * $nilai_lain) + (0.30 * $uts) + (0.30 * $uas);

    // 4. Struktur Percabangan Majemuk Penentuan Grade Nilai
    if ($total >= 80 && $total <= 100) {
        $grade = "A";
    } elseif ($total >= 70 && $total < 80) {
        $grade = "B";
    } elseif ($total >= 60 && $total < 70) {
        $grade = "C";
    } elseif ($total >= 50 && $total < 60) {
        $grade = "D";
    } else {
        $grade = "E";
    }

    // 5. Penentuan Status Kelulusan
    if ($grade == "A" || $grade == "B" || $grade == "C") {
        $keterangan = "LULUS";
    } else {
        $keterangan = "TIDAK LULUS";
    }

    // 6. Pencetakan Laporan
    echo "<hr><h3>HASIL PENILAIAN AKADEMIK</h3>";
    echo "Kepada Mahasiswa: <b>$panggilan $nama</b><br>";
    echo "Mata Kuliah: $matkul<br>";
    echo "Total Nilai Angka: <b>" . number_format($total, 2) . "</b><br>";
    echo "Nilai Huruf (Grade): <b>$grade</b><br>";
    echo "Status: <b>$keterangan</b><br>";
}
?>
```

---

## 3. Struktur Percabangan `switch...case` & Bahaya Fall-Through
Statement `switch` mencocokkan variabel terhadap sejumlah konstanta `case`. Kata kunci `break` wajib dicantumkan pada akhir setiap blok `case` untuk mencegah **Fall-Through** (eksekusi meluncur liar ke case berikutnya).

```php
<?php
$kodeProdi = "TI";

switch ($kodeProdi) {
    case "TI":
        $namaProdi = "Teknik Informatika";
        break; // Mencegah fall-through
    case "TM":
        $namaProdi = "Teknik Mesin";
        break;
    case "TE":
        $namaProdi = "Teknik Elektro";
        break;
    default:
        $namaProdi = "Program Studi Tidak Terdaftar";
        break;
}

echo "Prodi Anda: " . $namaProdi;
?>
```
