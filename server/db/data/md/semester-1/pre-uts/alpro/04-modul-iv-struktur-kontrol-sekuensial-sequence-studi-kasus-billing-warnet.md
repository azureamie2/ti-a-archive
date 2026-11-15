---
id: exp_alpro_modul4
subject_slug: alpro
semester: 1
section: pre-uts
chapter_order: 4
topic_title: "Modul IV: Struktur Kontrol Sekuensial (Sequence) & Studi Kasus Billing Warnet"
---

# Modul IV: Struktur Kontrol Sekuensial (Sequence) & Studi Kasus Billing Warnet

## 1. Konsep Struktur Kontrol Sekuensial
Struktur kontrol sekuensial adalah struktur algoritma paling sederhana dan mendasar di mana sederet instruksi primitif dieksekusi oleh komputer secara berurutan baris demi baris (*sequential step*) sesuai dengan urutan penulisannya dari atas ke bawah.

### Karakteristik Penting Sekuensi:
- Jika terdapat instruksi $1, 2, 3, dots, n$, maka instruksi akan dieksekusi mulai dari instruksi ke-1, kemudian ke-2, ke-3, hingga ke-$n$.
- Tidak ada lompatan kondisi (*no branching*) maupun pengulangan instruksi (*no looping*).
- **Sensitivitas Urutan**: Terdapat kelompok sekuensi di mana perubahan urutan baris instruksi **akan merusak atau mengubah total hasil akhir program**. Namun ada pula sekuensi independen yang urutannya dapat ditukar tanpa mengubah hasil akhir.

---

## 2. Studi Kasus Praktikum: Perhitungan Biaya Penggunaan Jasa Warnet

### Pseudocode Kasus Billing Warnet
```
PROGRAM hitung_billing_warnet
DEKLARASI
    jam_mulai, menit_mulai     : integer
    jam_selesai, menit_selesai : integer
    tarif                      : integer
    lama, biaya                : integer

ALGORITMA
    tarif = 150   // Tarif Rp 150 per menit
    read(jam_mulai, menit_mulai)
    read(jam_selesai, menit_selesai)

    // Konversi jam dan menit ke total menit untuk mencari selisih durasi
    lama = ((jam_selesai * 60) + menit_selesai) - ((jam_mulai * 60) + menit_mulai)
    biaya = lama * tarif

    write("Total biaya: Rp ", biaya)
    write("Lama pemakaian: ", lama, " menit")
```

### Implementasi Program PHP: `billing-warnet.php`
```php
<?php
// 1. Inisialisasi Masukan Waktu Mulai & Selesai
$jam_mulai = 13;
$menit_mulai = 30;

$jam_selesai = 15;
$menit_selesai = 45;

$tarif_per_menit = 150; // Rp 150 / menit

// 2. Pemrosesan Logika Sekuensial
$total_menit_mulai = ($jam_mulai * 60) + $menit_mulai;
$total_menit_selesai = ($jam_selesai * 60) + $menit_selesai;

// Menghitung selisih lama sewa dalam menit
$durasi_menit = $total_menit_selesai - $total_menit_mulai;

// Menghitung total tagihan biaya
$total_biaya = $durasi_menit * $tarif_per_menit;

// Konversi kembali ke format jam dan menit untuk pelaporan ramah pengguna
$durasi_jam = floor($durasi_menit / 60);
$sisa_menit = $durasi_menit % 60;

// 3. Pelaporan Keluaran (Output)
echo "<h3>=== BUKTI TRANSAKSI WARNET CITRA ===</h3>";
echo "Waktu Mulai   : " . sprintf("%02d:%02d", $jam_mulai, $menit_mulai) . "<br>";
echo "Waktu Selesai : " . sprintf("%02d:%02d", $jam_selesai, $menit_selesai) . "<br>";
echo "Lama Pemakaian: " . $durasi_jam . " jam " . $sisa_menit . " menit (" . $durasi_menit . " menit)<br>";
echo "Tarif / Menit : Rp " . number_format($tarif_per_menit, 0, ',', '.') . "<br>";
echo "<hr>";
echo "<b>Total Tagihan : Rp " . number_format($total_biaya, 0, ',', '.') . "</b><br>";
?>
```

---

## 3. Analisis Swap Value (Pertukaran Nilai Dua Variabel)
Salah satu implementasi klasik algoritma sekuensial yang kerap diujikan pada UTS adalah penukaran nilai dua variabel tanpa variabel perantara:

```php
<?php
$a = 15;
$b = 25;

// Langkah 1: a ditambahkan b
$a = $a + $b; // a = 40, b = 25

// Langkah 2: b diisi a dikurangi b (menghasilkan nilai awal a)
$b = $a - $b; // b = 40 - 25 = 15

// Langkah 3: a diisi a dikurangi b yang baru (menghasilkan nilai awal b)
$a = $a - $b; // a = 40 - 15 = 25

echo "Nilai a sekarang: $a, Nilai b sekarang: $b"; // Output: a=25, b=15
?>
```
