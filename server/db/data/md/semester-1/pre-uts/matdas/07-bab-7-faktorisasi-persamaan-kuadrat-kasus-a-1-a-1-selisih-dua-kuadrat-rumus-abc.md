---
id: exp_matdas_bab6
subject_slug: matdas
semester: 1
section: pre-uts
chapter_order: 7
topic_title: "Bab 7: Faktorisasi & Persamaan Kuadrat (Kasus a = 1, a ≠ 1, Selisih Dua Kuadrat, & Rumus ABC)"
---

# Bab 7: Faktorisasi & Penyelesaian Persamaan Kuadrat

## 1. Bentuk Umum Persamaan Kuadrat

Persamaan kuadrat adalah persamaan polinomial satu variabel yang memiliki derajat tertinggi dua:
```text
ax² + bx + c = 0   (dengan syarat a ≠ 0; a, b, c ∈ ℝ)
```
- `a` = koefisien `x²`
- `b` = koefisien `x`
- `c` = suku konstanta

---

## 2. Faktorisasi Kasus 1: Ketika Koefisien `a = 1`

Bentuk: `x² + bx + c = (x + f₁)(x + f₂)`
Syarat penentuan faktor:
- `f₁ + f₂ = b` (jumlah kedua faktor sama dengan koefisien tengah)
- `f₁ × f₂ = c` (hasil kali kedua faktor sama dengan konstanta)

### Pedoman Tanda Faktor:
1. **Dua Faktor Positif (`c > 0` dan `b > 0`)**:
   - Contoh: Faktorkan `x² + 5x + 6 = 0`
   - Faktor dari 6 yang jika dijumlahkan bernilai 5 adalah `2` dan `3`.
   - Bentuk faktor: `(x + 2)(x + 3) = 0` ➔ Akar-akar: `x₁ = -2` atau `x₂ = -3`.
2. **Dua Faktor Negatif (`c > 0` dan `b < 0`)**:
   - Contoh: Faktorkan `x² - 9x + 20 = 0`
   - Faktor dari 20 yang jika dijumlahkan bernilai -9 adalah `-4` dan `-5`.
   - Bentuk faktor: `(x - 4)(x - 5) = 0` ➔ Akar-akar: `x₁ = 4` atau `x₂ = 5`.
3. **Faktor Berlawanan Tanda (`c < 0`)**:
   - Contoh A: `x² + 3x - 10 = 0`
     - Pasangan faktor dari -10 yang dijumlahkan bernilai +3 adalah `+5` dan `-2`.
     - Faktor: `(x + 5)(x - 2) = 0` ➔ Akar: `x₁ = -5` atau `x₂ = 2`.
   - Contoh B: `x² - 2x - 24 = 0`
     - Pasangan faktor dari -24 yang dijumlahkan bernilai -2 adalah `-6` dan `+4`.
     - Faktor: `(x - 6)(x + 4) = 0` ➔ Akar: `x₁ = 6` atau `x₂ = -4`.

---

## 3. Faktorisasi Kasus 2: Ketika Koefisien `a ≠ 1` (Metode AC)

Ketika koefisien `x²` bukan satu, gunakan teknik penguraian suku tengah:
1. Kalikan koefisien pertama dan konstanta: `k = a × c`.
2. Cari dua bilangan `p` dan `q` sedemikian rupa sehingga:
   - `p × q = a × c`
   - `p + q = b`
3. Uraikan suku tengah `bx` menjadi `px + qx`.
4. Lakukan pemfaktoran berpasangan (*grouping*).

### Contoh Soal:
Faktorkan: `2x² + 7x + 3 = 0`
1. Hitung `a × c = 2 × 3 = 6`.
2. Cari dua bilangan yang jika dikali = 6 dan dijumlah = 7 ➔ yaitu `6` dan `1`.
3. Uraikan suku tengah:
   `2x² + 6x + 1x + 3 = 0`
4. Faktorkan per kelompok:
   `2x(x + 3) + 1(x + 3) = 0`
   `(2x + 1)(x + 3) = 0`
5. Akar penyelesaian:
   `2x + 1 = 0 ➔ x = -1/2`
   `x + 3 = 0  ➔ x = -3`.

---

## 4. Rumus Kuadratik ABC & Analisis Diskriminan

Jika suatu persamaan kuadrat sulit difaktorkan dengan bilangan bulat, gunakan rumus kuadratik universal:
```text
x₁,₂ = [-b ± √(b² - 4ac)] / (2a)
```

Besaran di dalam tanda akar disebut **Diskriminan (`D`)**:
```text
D = b² - 4ac
```

### Karakteristik Jenis Akar Berdasarkan Diskriminan:
- **D > 0**: Persamaan memiliki **dua akar real yang berbeda** (grafik parabola memotong sumbu X di dua titik).
- **D = 0**: Persamaan memiliki **dua akar real kembar / satu solusi tunggal** (grafik parabola menyinggung sumbu X di satu titik).
- **D < 0**: Persamaan **tidak memiliki akar real** (akar imajiner / kompleks, grafik parabola tidak memotong sumbu X sama sekali).
