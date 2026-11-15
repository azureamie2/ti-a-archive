---
id: exp_matdas_latihan_uts
subject_slug: matdas
semester: 1
section: pre-uts
chapter_order: 9
topic_title: "Bab 9: Latihan Soal UTS Matematika Dasar TI 2026 (Pembahasan Lengkap)"
---

# Bab 9: Latihan Soal UTS Matematika Dasar TI 2026 (Pembahasan Lengkap)

![Latihan Soal UTS Matematika Dasar TI 2026 - Pembahasan Lengkap & Solusi Sistematis](/images/matdas/latihan-soal-uts.png)

> **Materi:** Latihan Soal Resmi Ujian Tengah Semester (UTS) Matematika Dasar Semester Ganjil TA 2026/2027 Program Studi Teknik Informatika.  
> Dilengkapi gambar dokumen soal resmi, petunjuk pengerjaan, penurunan rumus terperinci langkah demi langkah, dan evaluasi konsep kritis.

---

## Soal 1. Operasi Bentuk Aljabar (Model Evaluasi Pengolahan Video)

![Teks Resmi Soal 1: Operasi Bentuk Aljabar](/images/matdas/soal-1-aljabar.png)

Sebuah perusahaan multimedia menggunakan model matematika untuk menentukan skor evaluasi kualitas hasil pengolahan video:
- `x` = jumlah efek visual (`x ≥ 0, x ∈ ℤ`)
- `y` = jumlah efek suara (`y ≥ 0, y ∈ ℤ`)
- `S` = skor evaluasi (dapat bernilai positif, nol, atau negatif)

Persamaan model matematika:
```text
S = 2[3x - 2(2y - x + 1)] - 3[x - (y - 4)] + 5(y - x)
```

### a. Penyederhanaan Menggunakan Sifat Distributif & Suku Sejenis

Untuk menyederhanakan ekspresi majemuk ini, buka tanda kurung terdalam terlebih dahulu, lakukan perkalian distributif, lalu kelompokkan seluruh suku sejenis:

```text
Langkah 1: Sederhanakan bagian dalam kurung pertama
  3x - 2(2y - x + 1) = 3x - 4y + 2x - 2
                     = (3x + 2x) - 4y - 2
                     = 5x - 4y - 2

  Kalikan hasil tersebut dengan pengali luar (2):
  2[5x - 4y - 2] = 10x - 8y - 4

Langkah 2: Sederhanakan bagian dalam kurung kedua
  x - (y - 4) = x - y + 4

  Kalikan hasil tersebut dengan pengali luar (-3):
  -3[x - y + 4] = -3x + 3y - 12

Langkah 3: Buka tanda kurung ketiga
  5(y - x) = 5y - 5x

Langkah 4: Gabungkan dan kelompokkan suku sejenis
  S = (10x - 8y - 4) + (-3x + 3y - 12) + (5y - 5x)
  S = (10x - 3x - 5x) + (-8y + 3y + 5y) + (-4 - 12)
  S = 2x + 0y - 16
  S = 2x - 16
```

**Bentuk Paling Sederhana:**
> **`S = 2x - 16`**

---

### b. Menghitung Nilai S untuk x = 4 dan y = 3

Substitusikan nilai `x = 4` dan `y = 3` ke dalam bentuk sederhana yang telah diperoleh pada bagian (a):

```text
S = 2x - 16
S = 2(4) - 16
S = 8 - 16
S = -8
```

> **Hasil:** Nilai skor evaluasi adalah **`-8`** (skor negatif).

---

### c. Evaluasi Kebenaran Pernyataan Koefisien y Adalah Nol

**Pernyataan:** Anggota tim multimedia menyatakan bahwa koefisien `y` pada bentuk sederhana `S` adalah nol sehingga perubahan jumlah efek suara tidak memengaruhi skor evaluasi.

**Evaluasi Matematis:**
1. Pada hasil penyederhanaan aljabar: `S = 2x + 0y - 16 = 2x - 16`.
2. Suku yang memuat variabel `y` memiliki koefisien `0` (`0 × y = 0`).
3. Nilai turunan parsial terhadap `y` adalah `∂S/∂y = 0`, yang membuktikan bahwa nilai `S` independen (tidak bergantung) terhadap besaran variabel `y`.
4. Berapapun nilai `y` yang dimasukkan (misalnya `y = 0`, `y = 10`, atau `y = 100`), nilai `S` hanya akan ditentukan secara eksklusif oleh nilai `x`.

> **Kesimpulan:** Pernyataan anggota tim multimedia tersebut **BENAR**, karena koefisien variabel `y` terbukti bernilai `0` sehingga efek suara tidak memberikan kontribusi sama sekali terhadap skor akhir evaluasi.

---

## Soal 2. Fungsi Linear (Analisis Biaya Ekspedisi Logistik)

![Teks Resmi Soal 2: Fungsi Linear Biaya Pengiriman Ekspedisi](/images/matdas/soal-2-fungsi-linear.png)

Sebuah perusahaan teknologi akan memilih jasa pengiriman perangkat elektronik dari dua perusahaan ekspedisi berdasarkan berat barang `x` (dalam kg, dengan `x ≥ 0`).

| Parameter Biaya | Perusahaan Ekspedisi A | Perusahaan Ekspedisi B |
| :--- | :--- | :--- |
| **Biaya Administrasi Tetap** | Rp47.500 | Rp17.500 |
| **Tarif Variabel per Kilogram** | Rp6.500 / kg | Rp10.500 / kg |
| **Bentuk Karakteristik** | Biaya awal tinggi, tarif per kg rendah | Biaya awal rendah, tarif per kg tinggi |

---

### a. Menyusun Fungsi Biaya Pengiriman Kedua Perusahaan

Berdasarkan struktur tarif linear `f(x) = Biaya Tetap + (Tarif per kg × Berat)`:

```text
1. Fungsi Biaya Perusahaan A:
   f_A(x) = 47.500 + 6.500x

2. Fungsi Biaya Perusahaan B:
   f_B(x) = 17.500 + 10.500x
```

---

### b. Menentukan Berat Barang Ketika Biaya Kedua Perusahaan Sama

Biaya kedua perusahaan bernilai sama saat `f_A(x) = f_B(x)` (titik ekuilibrium / break-even point):

```text
  f_A(x) = f_B(x)
  47.500 + 6.500x = 17.500 + 10.500x
  47.500 - 17.500 = 10.500x - 6.500x
           30.000 = 4.000x
                x = 30.000 / 4.000
                x = 7,5 kg
```

Menghitung biaya pengiriman pada berat impas (`x = 7,5 kg`):
```text
f_A(7,5) = 47.500 + 6.500(7,5)
         = 47.500 + 48.750
         = Rp96.250

Uji pada Perusahaan B:
f_B(7,5) = 17.500 + 10.500(7,5)
         = 17.500 + 78.750
         = Rp96.250  (Sama / Konsisten)
```

> **Jawaban:** Biaya kedua perusahaan tepat sama ketika berat barang mencapai **`7,5 kg`**, dengan total biaya pengiriman sebesar **`Rp96.250`**.

---

### c. Perhitungan Biaya untuk 5 kg dan 16 kg Serta Analisis Kehematan

#### 1. Untuk Berat Barang x = 5 kg:
```text
Perusahaan A: f_A(5) = 47.500 + 6.500(5)  = 47.500 + 32.500 = Rp80.000
Perusahaan B: f_B(5) = 17.500 + 10.500(5) = 17.500 + 52.500 = Rp70.000
```
- **Selisih Biaya:** `Rp80.000 - Rp70.000 = Rp10.000`
- **Pilihan Paling Hemat:** **Perusahaan B** (lebih hemat Rp10.000).

#### 2. Untuk Berat Barang x = 16 kg:
```text
Perusahaan A: f_A(16) = 47.500 + 6.500(16)  = 47.500 + 104.000 = Rp151.500
Perusahaan B: f_B(16) = 17.500 + 10.500(16) = 17.500 + 168.000 = Rp185.500
```
- **Selisih Biaya:** `Rp185.500 - Rp151.500 = Rp34.000`
- **Pilihan Paling Hemat:** **Perusahaan A** (lebih hemat Rp34.000).

#### Kaitan dengan Hasil Titik Impas (b):
Titik potong grafik kedua fungsi biaya terletak pada `x = 7,5 kg`.
1. **Daerah Kiri Titik Impas (`0 ≤ x < 7,5 kg`):**
   Fungsi `f_B(x) < f_A(x)`. Untuk paket-paket ringan (seperti 5 kg), beban biaya administrasi tetap Perusahaan B yang sangat kecil (Rp17.500) mendominasi, sehingga **Perusahaan B jauh lebih menguntungkan**.
2. **Daerah Kanan Titik Impas (`x > 7,5 kg`):**
   Fungsi `f_A(x) < f_B(x)`. Untuk paket-paket berat (seperti 16 kg), tarif variabel Perusahaan A yang jauh lebih murah (Rp6.500/kg vs Rp10.500/kg) mampu mengompensasi biaya awalnya, sehingga **Perusahaan A jauh lebih hemat**.

---

## Soal 3. Fungsi Linear (Pemodelan Biaya Percetakan Modul Seminar)

![Teks Resmi Soal 3: Fungsi Linear Percetakan Modul](/images/matdas/soal-3-fungsi-linear.png)

Panitia seminar mahasiswa Teknik Informatika akan mencetak modul pelatihan bagi peserta dengan `x` menyatakan banyaknya modul (`x ∈ ℤ, x ≥ 0`).

| Ketentuan Biaya | Percetakan A | Percetakan B |
| :--- | :--- | :--- |
| **Biaya Persiapan Cetak (1 kali)** | Rp60.000 | Rp24.000 |
| **Biaya Cetak per Modul** | Rp4.000 / modul | Rp7.000 / modul |

---

### a. Menyusun Fungsi Biaya Total Pencetakan (4 poin)

```text
1. Fungsi Biaya Percetakan A:
   B_A(x) = 60.000 + 4.000x

2. Fungsi Biaya Percetakan B:
   B_B(x) = 24.000 + 7.000x
```

---

### b. Menentukan Banyaknya Modul Saat Biaya Sama (6 poin)

Samakan kedua persamaan biaya `B_A(x) = B_B(x)`:

```text
  B_A(x) = B_B(x)
  60.000 + 4.000x = 24.000 + 7.000x
  60.000 - 24.000 = 7.000x - 4.000x
           36.000 = 3.000x
                x = 36.000 / 3.000
                x = 12 modul
```

Menghitung total biaya pada saat jumlah pesanan 12 modul:
```text
B_A(12) = 60.000 + 4.000(12)
        = 60.000 + 48.000
        = Rp108.000

Uji pada Percetakan B:
B_B(12) = 24.000 + 7.000(12)
        = 24.000 + 84.000
        = Rp108.000  (Sesuai)
```

> **Jawaban:** Biaya kedua percetakan tepat bernilai sama saat mencetak **`12 modul`**, dengan total biaya sebesar **`Rp108.000`**.

---

### c. Menghitung Biaya untuk 8 Modul dan 20 Modul Serta Analisisnya (7 poin)

#### 1. Untuk Pesanan Sebanyak 8 Modul:
```text
Percetakan A: B_A(8) = 60.000 + 4.000(8)  = 60.000 + 32.000 = Rp92.000
Percetakan B: B_B(8) = 24.000 + 7.000(8)  = 24.000 + 56.000 = Rp80.000
```
- **Pilihan Paling Hemat:** **Percetakan B** (lebih hemat Rp12.000).

#### 2. Untuk Pesanan Sebanyak 20 Modul:
```text
Percetakan A: B_A(20) = 60.000 + 4.000(20) = 60.000 + 80.000  = Rp140.000
Percetakan B: B_B(20) = 24.000 + 7.000(20) = 24.000 + 140.000 = Rp164.000
```
- **Pilihan Paling Hemat:** **Percetakan A** (lebih hemat Rp24.000).

#### Kaitan dengan Titik Impas (b):
- Jumlah pesanan **8 modul** berada pada domain `x < 12`. Pada domain ini, Percetakan B unggul karena panitia belum mencetak cukup banyak modul untuk menutupi biaya setup Percetakan A yang mahal (Rp60.000).
- Jumlah pesanan **20 modul** berada pada domain `x > 12`. Pada skala pesanan yang lebih banyak, selisih tarif per modul yang lebih hemat Rp3.000 pada Percetakan A mampu melampaui biaya persiapan awal, sehingga **Percetakan A lebih ekonomis**.

---

## Soal 4. Pertidaksamaan Kuadrat (Uji Tanda Parameter Algoritma)

![Teks Resmi Soal 4: Pertidaksamaan Kuadrat](/images/matdas/soal-4-pertidaksamaan-kuadrat.png)

Dalam pengujian kinerja suatu algoritma komputasi, parameter `x` harus memenuhi pertidaksamaan kuadrat:
```text
6x² - 17x - 14 ≥ 0    (dengan x ∈ ℝ)
```

Dua mahasiswa memberikan kesimpulan berbeda:
- **Mahasiswa A:** `x ≤ -2/3  atau  x ≥ 7/2`
- **Mahasiswa B:** `-2/3 ≤ x ≤ 7/2`

---

### a. Faktorisasi & Penentuan Interval dengan Uji Tanda

#### Langkah 1: Faktorisasi Bentuk Kuadrat (Metode a × c)
Bentuk persamaan: `a = 6`, `b = -17`, `c = -14`.
Nilai `a × c = 6 × (-14) = -84`.
Cari dua bilangan yang hasil kalinya `-84` dan jumlahnya `-17`:
- Bilangan tersebut adalah **`-21`** dan **`+4`** (`-21 × 4 = -84`, `-21 + 4 = -17`).

Pecah suku tengah:
```text
6x² - 17x - 14 = 6x² - 21x + 4x - 14
               = 3x(2x - 7) + 2(2x - 7)
               = (3x + 2)(2x - 7)
```

#### Langkah 2: Menentukan Titik Pembuat Nol (Akar Batas)
```text
(3x + 2)(2x - 7) = 0
• 3x + 2 = 0  ➔  x₁ = -2/3
• 2x - 7 = 0  ➔  x₂ = 7/2 = 3,5
```

#### Langkah 3: Uji Tanda Interval pada Garis Bilangan
Titik batas `-2/3` dan `7/2` membagi garis bilangan real menjadi 3 interval pengujian:

| Interval | Titik Uji (x) | Perhitungan Nilai (3x + 2)(2x - 7) | Tanda | Keterangan |
| :--- | :--- | :--- | :---: | :--- |
| **Kiri (`x < -2/3`)** | `x = -1` | `(3(-1) + 2)(2(-1) - 7) = (-1)(-9) = +9` | **`+`** (Positif) | Memenuhi `≥ 0` |
| **Tengah (`-2/3 < x < 7/2`)** | `x = 0` | `(3(0) + 2)(2(0) - 7) = (2)(-7) = -14` | **`-`** (Negatif) | Tidak memenuhi |
| **Kanan (`x > 7/2`)** | `x = 4` | `(3(4) + 2)(2(4) - 7) = (14)(1) = +14` | **`+`** (Positif) | Memenuhi `≥ 0` |

Karena pertidaksamaan bertanda **`≥ 0` (lebih dari atau sama dengan nol)**, maka interval yang dipilih adalah daerah bertanda **POSITIF (+)** beserta kedua titik batasnya.

---

### b. Evaluasi Kesimpulan Mahasiswa & Analisis Kesalahan

- **Mahasiswa yang Memberikan Kesimpulan Benar:** **Mahasiswa A**
  Kesimpulan Mahasiswa A adalah `x ≤ -2/3  atau  x ≥ 7/2`. Ini tepat sesuai dengan daerah uji bertanda positif pada pertidaksamaan `≥ 0`.
  
- **Penjelasan Kesalahan Matematis Mahasiswa B:**
  Mahasiswa B menyimpulkan `-2/3 ≤ x ≤ 7/2`. Kesalahan mendasarnya adalah Mahasiswa B mengambil **interval daerah bernilai negatif (`≤ 0`)**, yaitu daerah di antara dua akar. 
  Secara grafis, kurva fungsi kuadrat `f(x) = 6x² - 17x - 14` memiliki koefisien `a = 6 > 0`, yang artinya parabola **terbuka ke atas**. Oleh karena itu:
  - Nilai fungsi bernilai negatif di antara akar-akarnya (`-2/3 < x < 7/2`).
  - Nilai fungsi bernilai positif di luar akar-akarnya (`x ≤ -2/3` atau `x ≥ 7/2`).
  Kesimpulan Mahasiswa B hanya valid apabila tanda pertidaksamaannya adalah `6x² - 17x - 14 ≤ 0`.

---

### c. Sajian Himpunan Penyelesaian pada Garis Bilangan

![Garis Bilangan dan Interval Uji Tanda Soal 4](/images/matdas/soal-4-garis-bilangan.png)

```text
Himpunan Penyelesaian (HP):
HP = { x | x ≤ -2/3  atau  x ≥ 7/2,  x ∈ ℝ }

Notasi Interval:
HP = (-∞, -2/3] ∪ [7/2, +∞)
```

**Karakteristik Garis Bilangan:**
1. Titik batas `x = -2/3` dan `x = 7/2` ditandai dengan **bulatan penuh (solid circle)** karena tanda pertidaksamaan memuat relasi sama dengan (`≥`).
2. Arsiran himpunan solusi mengarah ke **sebelah kiri** dari `-2/3` dan ke **sebelah kanan** dari `7/2`.

---

## Soal 5. Sistem Persamaan Linear Dua Variabel (SPLDV)

![Teks Resmi Soal 5: SPLDV Pengadaan Perangkat Komputer](/images/matdas/soal-5-spldv.png)

Sebuah perusahaan teknologi informasi melakukan pengadaan dua jenis perangkat:
- `x` = harga satu unit monitor (dalam rupiah)
- `y` = harga satu unit printer (dalam rupiah)

---

### a. Menyusun Model Matematika Persamaan Linear

Berdasarkan riwayat transaksi pembelian:
1. Transaksi 1: Pembelian 4 monitor dan 3 printer seharga Rp8.600.000
   ```text
   4x + 3y = 8.600.000   ... Persamaan (1)
   ```
2. Transaksi 2: Pembelian 3 monitor dan 5 printer seharga Rp9.200.000
   ```text
   3x + 5y = 9.200.000   ... Persamaan (2)
   ```

---

### b. Menentukan Nilai x dan y Menggunakan Metode Eliminasi & Substitusi

#### Langkah 1: Eliminasi Variabel x
Samakan koefisien `x` dengan mengalikan Persamaan (1) dengan 3 dan Persamaan (2) dengan 4:

```text
(1) × 3 ➔ 12x +  9y = 25.800.000
(2) × 4 ➔ 12x + 20y = 36.800.000
--------------------------------- - (Kurangkan)
             -11y = -11.000.000
                y = -11.000.000 / -11
                y = 1.000.000
```
> Diperoleh harga 1 unit printer: **`y = Rp1.000.000`**

#### Langkah 2: Substitusi Nilai y ke Persamaan (1)
```text
  4x + 3y = 8.600.000
  4x + 3(1.000.000) = 8.600.000
  4x + 3.000.000    = 8.600.000
  4x                = 8.600.000 - 3.000.000
  4x                = 5.600.000
   x                = 5.600.000 / 4
   x                = 1.400.000
```
> Diperoleh harga 1 unit monitor: **`x = Rp1.400.000`**

#### Verifikasi pada Persamaan (2):
`3(1.400.000) + 5(1.000.000) = 4.200.000 + 5.000.000 = Rp9.200.000` *(Tepat)*

---

### c. Menghitung Total Biaya Pembelian Baru & Sisa Anggaran

Perusahaan berencana membeli **5 monitor** dan **4 printer** dengan pagu anggaran **Rp12.000.000**.

```text
1. Total Biaya Pembelian:
   Biaya = 5x + 4y
   Biaya = 5(1.400.000) + 4(1.000.000)
   Biaya = 7.000.000 + 4.000.000
   Biaya = Rp11.000.000

2. Sisa Anggaran:
   Sisa = Anggaran Tersedia - Total Biaya
   Sisa = 12.000.000 - 11.000.000
   Sisa = Rp1.000.000
```

> **Hasil:** Total pengeluaran adalah **`Rp11.000.000`** dan sisa anggaran operasional perusahaan adalah **`Rp1.000.000`**.

---

## Soal 6. Sistem Persamaan Linear Tiga Variabel (SPLTV)

![Teks Resmi Soal 6: SPLTV Ukuran Berkas Konten Multimedia](/images/matdas/soal-6-spltv.png)

Aplikasi pengolah konten digital memadukan tiga komponen:
- `x` = ukuran 1 berkas gambar (MB)
- `y` = ukuran 1 berkas audio (MB)
- `z` = ukuran 1 berkas animasi (MB)

---

### a. Menyusun Tiga Persamaan Linear

Berdasarkan hasil tiga kali pengujian integrasi berkas:
```text
Pengujian I   ➔  3x + 2y +  z = 55   ... (Persamaan 1)
Pengujian II  ➔  2x + 3y + 2z = 65   ... (Persamaan 2)
Pengujian III ➔  4x +  y + 3z = 90   ... (Persamaan 3)
```

---

### b. Menyelesaikan Nilai x, y, dan z

Gunakan kombinasi metode substitusi dan eliminasi:

#### Langkah 1: Nyatakan z dalam x dan y dari Persamaan (1)
```text
z = 55 - 3x - 2y   ... (Persamaan 1a)
```

#### Langkah 2: Substitusikan z ke Persamaan (2)
```text
2x + 3y + 2(55 - 3x - 2y) = 65
2x + 3y + 110 - 6x - 4y   = 65
-4x - y + 110             = 65
-4x - y                   = 65 - 110
-4x - y                   = -45
 4x + y                   = 45        ... (Persamaan 4)
```

#### Langkah 3: Substitusikan z ke Persamaan (3)
```text
4x + y + 3(55 - 3x - 2y) = 90
4x + y + 165 - 9x - 6y   = 90
-5x - 5y + 165           = 90
-5x - 5y                 = 90 - 165
-5x - 5y                 = -75
```
Bagi kedua ruas dengan `-5`:
```text
x + y = 15   ... (Persamaan 5)
```

#### Langkah 4: Eliminasi y dari Persamaan (4) dan Persamaan (5)
```text
  4x + y = 45   (Persamaan 4)
   x + y = 15   (Persamaan 5)
  ----------- - (Kurangkan)
      3x = 30
       x = 10 MB
```

#### Langkah 5: Cari Nilai y dan z
Substitusi `x = 10` ke Persamaan (5):
```text
x + y = 15  ➔  10 + y = 15  ➔  y = 5 MB
```

Substitusi `x = 10` dan `y = 5` ke Persamaan (1a):
```text
z = 55 - 3(10) - 2(5)
z = 55 - 30 - 10
z = 15 MB
```

#### Uji Validasi ke Ketiga Persamaan:
- Persamaan 1: `3(10) + 2(5) + 15 = 30 + 10 + 15 = 55` *(Valid)*
- Persamaan 2: `2(10) + 3(5) + 2(15) = 20 + 15 + 30 = 65` *(Valid)*
- Persamaan 3: `4(10) + 1(5) + 3(15) = 40 + 5 + 45 = 90` *(Valid)*

> **Hasil:**
> - Ukuran 1 berkas gambar (`x`) = **`10 MB`**
> - Ukuran 1 berkas audio (`y`) = **`5 MB`**
> - Ukuran 1 berkas animasi (`z`) = **`15 MB`**

---

## Soal 7. Sistem Persamaan Linear Tiga Variabel (SPLTV)

![Teks Resmi Soal 7: SPLTV Paket Layanan Jasa TI](/images/matdas/soal-7-spltv.png)

Sebuah penyedia jasa teknologi informasi menawarkan tiga layanan:
- `x` = biaya 1 kali instalasi perangkat lunak (dalam **puluhan ribu rupiah**)
- `y` = biaya 1 kali konfigurasi jaringan (dalam **puluhan ribu rupiah**)
- `z` = biaya 1 kali pemeliharaan komputer (dalam **puluhan ribu rupiah**)

---

### a. Menyusun Model Matematika SPLTV

Berdasarkan tarif ketiga paket (satuan diubah ke puluhan ribu rupiah):
- Rp390.000 = `39` puluhan ribu
- Rp450.000 = `45` puluhan ribu
- Rp430.000 = `43` puluhan ribu

```text
Paket I   ➔  2x + 3y +  z = 39   ... (Persamaan 1)
Paket II  ➔  3x + 2y + 2z = 45   ... (Persamaan 2)
Paket III ➔  4x +  y + 2z = 43   ... (Persamaan 3)
```

---

### b. Menentukan Nilai x, y, dan z

Perhatikan bahwa koefisien `z` pada Persamaan (2) dan Persamaan (3) sudah bernilai sama, yaitu `2`.

#### Langkah 1: Eliminasi Variabel z dari Persamaan (2) dan Persamaan (3)
```text
  3x + 2y + 2z = 45   (Persamaan 2)
  4x +  y + 2z = 43   (Persamaan 3)
  ----------------- - (Kurangkan)
    -x + y     = 2
             y = x + 2   ... (Persamaan 4)
```

#### Langkah 2: Eliminasi Variabel z dari Persamaan (1) dan Persamaan (2)
Kalikan Persamaan (1) dengan 2, lalu kurangkan dengan Persamaan (2):
```text
  (1) × 2 ➔ 4x + 6y + 2z = 78
  (2)     ➔ 3x + 2y + 2z = 45
  ---------------------------- - (Kurangkan)
             x + 4y      = 33   ... (Persamaan 5)
```

#### Langkah 3: Substitusi Persamaan (4) ke Persamaan (5)
```text
  x + 4(x + 2) = 33
  x + 4x + 8   = 33
  5x + 8       = 33
  5x           = 33 - 8
  5x           = 25
   x           = 5
```

#### Langkah 4: Tentukan Nilai y dan z
Substitusikan `x = 5` ke Persamaan (4):
```text
y = x + 2  ➔  y = 5 + 2 = 7
```

Substitusikan `x = 5` dan `y = 7` ke Persamaan (1):
```text
2x + 3y + z = 39
2(5) + 3(7) + z = 39
10 + 21 + z     = 39
31 + z          = 39
z               = 39 - 31
z               = 8
```

#### Konversi ke Nilai Nominal Rupiah:
| Layanan Teknologi Informasi | Variabel | Nilai (Puluhan Ribu) | Tarif Nominal |
| :--- | :---: | :---: | :--- |
| **Instalasi Perangkat Lunak** | `x` | 5 | **Rp50.000** |
| **Konfigurasi Jaringan** | `y` | 7 | **Rp70.000** |
| **Pemeliharaan Komputer** | `z` | 8 | **Rp80.000** |

---

## Soal 8. Eksponen dan Bentuk Akar (Aplikasi Grafika Komputer)

![Teks Resmi Soal 8: Eksponen dan Operasi Bentuk Akar](/images/matdas/soal-8-eksponen-akar.png)

Dalam perancangan grafika komputer dan pengolahan citra digital (`a ≠ 0, b ≠ 0`):

```text
Ekspresi P:
     [(a⁻⁴ b³)³ (a⁵ b⁻²)² (a⁻² b⁴)]
P = --------------------------------
             [(a⁻³ b²)²]

Ekspresi Q:
Q = 6√147 - 5√108 + 4√75 - 3√192 + 2√48
```

---

### a. Menyederhanakan Ekspresi P dengan Pangkat Positif

Gunakan sifat-sifat dasar eksponen:
1. `(x^m)^n = x^(m × n)`
2. `x^m × x^n = x^(m + n)`
3. `x^m / x^n = x^(m - n)`

```text
Langkah 1: Sederhanakan pangkat di dalam pembilang
• (a⁻⁴ b³)³ = a^(-4×3) b^(3×3) = a⁻¹² b⁹
• (a⁵ b⁻²)² = a^(5×2) b^(-2×2) = a¹⁰ b⁻⁴
• (a⁻² b⁴)¹ = a⁻² b⁴

Langkah 2: Kalikan seluruh suku pada pembilang
Pembilang = (a⁻¹² b⁹) × (a¹⁰ b⁻⁴) × (a⁻² b⁴)
• Basis a: a^(-12 + 10 - 2) = a⁻⁴
• Basis b: b^(9 - 4 + 4)    = b⁹
➔ Pembilang = a⁻⁴ b⁹

Langkah 3: Sederhanakan pangkat pada penyebut
Penyebut = (a⁻³ b²)² = a^(-3×2) b^(2×2) = a⁻⁶ b⁴

Langkah 4: Bagi pembilang dengan penyebut
P = (a⁻⁴ b⁹) / (a⁻⁶ b⁴)
• Basis a: a^(-4 - (-6)) = a^(-4 + 6) = a²
• Basis b: b^(9 - 4)                 = b⁵
```

> **Bentuk Sederhana:**
> **`P = a²b⁵`**

---

### b. Evaluasi Hasil Mahasiswa & Analisis Kesalahan

Diberikan hasil kedua mahasiswa:
- **Mahasiswa A:** `P = a²b⁵`
- **Mahasiswa B:** `P = b⁵ / a²`

**Evaluasi Kebenaran:**
- **Mahasiswa A adalah BENAR**, karena perhitungannya sesuai dengan hukum operasi pembagian eksponen.
- **Mahasiswa B adalah SALAH.**

**Penjelasan Kesalahan Mahasiswa B:**
Mahasiswa B menuliskan `P = b⁵ / a² = a⁻²b⁵`. Kesalahannya terletak pada operasi pembagian pangkat basis `a`:
- Perhitungan yang benar: `a⁻⁴ / a⁻⁶ = a^(-4 - (-6)) = a^(-4 + 6) = a²`.
- Mahasiswa B kemungkinan mengabaikan tanda negatif di penyebut sehingga menghitung `-4 - 6 = -10` atau keliru mengurangkan pangkat menjadi `a⁻²`. Jika pangkat `a` berada di penyebut sebagai `1/a²`, nilainya setara dengan `a⁻²`, yang jelas tidak sama dengan `a²`.

---

### c. Menyederhanakan Ekspresi Bentuk Akar Q

Gunakan sifat penyederhanaan bentuk akar: `√(m × n) = √m × √n`, cari faktor kuadrat terbesar (`3`):

```text
Langkah 1: Faktorkan masing-masing bilangan di bawah tanda akar
• 6√147 = 6√(49 × 3) = 6 × 7√3  =  42√3
• 5√108 = 5√(36 × 3) = 5 × 6√3  =  30√3
• 4√75  = 4√(25 × 3) = 4 × 5√3  =  20√3
• 3√192 = 3√(64 × 3) = 3 × 8√3  =  24√3
• 2√48  = 2√(16 × 3) = 2 × 4√3  =   8√3

Langkah 2: Gabungkan seluruh suku sejenis (akar 3)
Q = 42√3 - 30√3 + 20√3 - 24√3 + 8√3
Q = (42 - 30 + 20 - 24 + 8)√3
Q = (12 + 20 - 24 + 8)√3
Q = (32 - 24 + 8)√3
Q = (8 + 8)√3
Q = 16√3
```

> **Bentuk Paling Sederhana:**
> **`Q = 16√3`**

---

## Ringkasan Konsep Kunci Sukses Ujian

| Materi Ujian | Kaidah & Rumus Kritis | Tips Pengerjaan Terbukti |
| :--- | :--- | :--- |
| **Operasi Aljabar** | `k(ax + by) = kax + kby` (Distributif) | Buka kurung terdalam terlebih dahulu, hati-hati tanda minus di depan kurung, kelompokkan suku sejenis `x`, `y`, dan konstanta. |
| **Fungsi Linear** | `f(x) = Biaya Tetap + (Tarif × x)` | Cari titik impas `f_A(x) = f_B(x)` untuk mengetahui ambang batas efisiensi kuantitas pemesanan. |
| **Pertidaksamaan Kuadrat** | `ax² + bx + c ≥ 0` | Cari pembuat nol via faktorisasi, buat 3 interval pada garis bilangan, uji satu titik uji per interval. Jika `≥ 0`, pilih daerah bertanda **positif (+)**. |
| **SPLDV & SPLTV** | Eliminasi & Substitusi Sistematis | Pada SPLTV, pilih satu variabel termudah untuk dieliminasi dari dua pasangan persamaan sehingga tereduksi menjadi SPLDV 2 variabel. |
| **Eksponen & Pangkat** | `a^m / a^n = a^(m - n)` | Hati-hati dengan pengurangan bilangan negatif: `a^(-4) / a^(-6) = a^(-4 - (-6)) = a^2`. |
| **Bentuk Akar** | `√(k² × p) = k√p` | Keluarkan bilangan kuadrat sempurna (4, 9, 16, 25, 36, 49, 64, dst.) dari bawah tanda akar, lalu jumlahkan koefisien akar sejenis. |
