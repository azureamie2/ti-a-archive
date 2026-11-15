---
id: exp_matdas_bab4
subject_slug: matdas
semester: 1
section: pre-uts
chapter_order: 5
topic_title: "Bab 5: Persamaan Linear Satu Variabel (PLSV) & Dua Variabel (SPLDV - Substitusi, Eliminasi, Campuran)"
---

# Bab 5: Persamaan Linear: PLSV & SPLDV

## 1. Persamaan Linear Satu Variabel (PLSV)

**PLSV** adalah kalimat terbuka yang dihubungkan oleh tanda sama dengan (`=`) dan hanya memuat satu variabel dengan pangkat tertinggi satu.

### Bentuk Umum PLSV:
```text
ax + b = 0   (dengan a ≠ 0; a, b ∈ ℝ)
```

### Prinsip Operasi Aljabar Setara (*Equivalent Equations*):
Nilai kebenaran suatu persamaan tidak berubah jika kedua ruas:
1. Ditambah atau dikurang dengan bilangan yang sama.
2. Dikalikan atau dibagi dengan bilangan bukan nol yang sama.

### Contoh 1: PLSV dengan Tanda Kurung Majemuk
Selesaikan persamaan: `4(2x - 3) - 3(x + 5) = 2x + 9`
1. Terapkan sifat distributif untuk membuka kurung:
   `8x - 12 - 3x - 15 = 2x + 9`
2. Gabungkan suku sejenis di ruas kiri:
   `5x - 27 = 2x + 9`
3. Pindahkan variabel ke ruas kiri dan konstanta ke ruas kanan:
   `5x - 2x = 9 + 27`
   `3x = 36`
   `x = 12`.

### Contoh 2: PLSV dengan Koefisien Pecahan (Teknik Pengali KPK)
Selesaikan: `(2x - 1)/3 - (x + 2)/4 = 5/6`
1. Cari KPK dari seluruh penyebut (3, 4, 6) ➔ `KPK = 12`.
2. Kalikan **seluruh suku pada kedua ruas** dengan 12:
   `12 × [(2x - 1)/3] - 12 × [(x + 2)/4] = 12 × (5/6)`
   `4(2x - 1) - 3(x + 2) = 10`
3. Buka tanda kurung:
   `8x - 4 - 3x - 6 = 10`
   `5x - 10 = 10`
   `5x = 20`
   `x = 4`.

---

## 2. Sistem Persamaan Linear Dua Variabel (SPLDV)

SPLDV adalah kumpulan dua atau lebih persamaan linear yang memuat dua variabel yang sama dan harus dipenuhi secara bersama-sama.

### Bentuk Umum SPLDV:
```text
a₁x + b₁y = c₁   ... (Persamaan 1)
a₂x + b₂y = c₂   ... (Persamaan 2)
```
Himpunan penyelesaian ditulis sebagai pasangan bilangan terurut `(x, y)`.

---

## 3. Empat Metode Penyelesaian SPLDV

### A. Metode Substitusi
Mengisolasi salah satu variabel dari satu persamaan, lalu menyubstitusikannya ke persamaan lainnya.

### B. Metode Eliminasi
Menghilangkan salah satu variabel dengan menyamakan nilai mutlak koefisiennya melalui perkalian, lalu menjumlahkan atau mengurangkan kedua persamaan.

### C. Metode Campuran (Eliminasi - Substitusi)
Merupakan metode yang **paling direkomendasikan dalam ujian karena paling cepat dan meminimalkan kesalahan hitung**:

**Contoh Soal Praktikum:**
Tentukan nilai `(x, y)` yang memenuhi:
```text
2x + 3y = 8   ... (1)
3x - 2y = -1  ... (2)
```

**Langkah 1: Eliminasi variabel y**
- Kalikan persamaan (1) dengan 2: `4x + 6y = 16`
- Kalikan persamaan (2) dengan 3: `9x - 6y = -3`
- Jumlahkan kedua persamaan (karena tanda koefisien y berlawanan, `+6y` dan `-6y`):
  ```text
   4x + 6y = 16
   9x - 6y = -3
  ------------- +
       13x = 13
         x = 1
  ```

**Langkah 2: Substitusikan nilai x = 1 ke persamaan (1)**
```text
2(1) + 3y = 8
   2 + 3y = 8
       3y = 6
        y = 2
```
➔ Himpunan Penyelesaian: **HP = {(1, 2)}**.
