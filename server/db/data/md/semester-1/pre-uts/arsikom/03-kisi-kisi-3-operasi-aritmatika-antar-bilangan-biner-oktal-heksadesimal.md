---
id: exp_arsikom_kisi3
subject_slug: arsikom
semester: 1
section: pre-uts
chapter_order: 3
topic_title: "Kisi-Kisi 3: Operasi Aritmatika Antar Bilangan (Biner, Oktal, Heksadesimal)"
---

# Kisi-Kisi 3: Operasi Aritmatika Antar Bilangan Komputer

Operasi sistem bilangan tidak hanya terbatas pada konversi, tetapi juga mencakup perhitungan aritmatika dasar: **Penjumlahan (+), Pengurangan (-), Perkalian (×), dan Pembagian (÷)** pada basis 2, basis 8, dan basis 16.

---

## 1. Operasi Aritmatika Bilangan Biner

### A. Penjumlahan Biner (*Binary Addition*)
Aturan penjumlahan dasar:
- `0 + 0 = 0`
- `0 + 1 = 1`
- `1 + 0 = 1`
- `1 + 1 = 0` (dengan **Carry-Out 1** ke posisi kiri berikutnya, bernilai 10₂)
- `1 + 1 + 1 = 1` (dengan **Carry-Out 1**, bernilai 11₂)

**Contoh: 111₂ + 101₂**
```text
  ¹ ¹     (simpanan / carry)
   1 1 1₂   (= 7₁₀)
   1 0 1₂   (= 5₁₀)
  ------- +
 1 1 0 0₂   (= 12₁₀)
```
*Penjabaran dari kanan:*
1. Kolom 0: 1 + 1 = 10₂ ➔ tulis 0, carry 1 ke kolom 1.
2. Kolom 1: 1 (carry) + 1 + 0 = 10₂ ➔ tulis 0, carry 1 ke kolom 2.
3. Kolom 2: 1 (carry) + 1 + 1 = 11₂ ➔ tulis 1, carry 1 ke kolom 3.
4. Kolom 3: tulis 1. Hasil akhir: **1100₂**.

---

### B. Pengurangan Biner (*Binary Subtraction*)
Aturan pengurangan dasar:
- `0 - 0 = 0`
- `1 - 0 = 1`
- `1 - 1 = 0`
- `0 - 1 = 1` (dengan **Borrow 1** dari digit sebelah kiri, di mana 1 pinjaman bernilai 2₁₀ atau 10₂)

**Contoh: 100₂ - 010₂**
```text
   1 0 0₂   (= 4₁₀)
   0 1 0₂   (= 2₁₀)
  ------- -
   0 1 0₂ = 10₂ (= 2₁₀)
```
*Penjabaran dari kanan:*
1. Kolom 0: 0 - 0 = 0.
2. Kolom 1: 0 - 1 tidak bisa, maka meminjam 1 dari kolom 2. Nilai pinjaman adalah 10₂ (= 2₁₀). Maka: 2 - 1 = 1.
3. Kolom 2: digit 1 sudah dipinjam, bersisa 0. 0 - 0 = 0. Hasil akhir: **10₂** (atau 010₂).

---

### C. Perkalian Biner (*Binary Multiplication*)
Perkalian biner sangat sederhana karena hanya mengalikan angka dengan 0 atau 1, lalu melakukan pergeseran (*shift-and-add*):

**Contoh: 1011₂ × 1110₂**
```text
        1 0 1 1₂   (= 11₁₀)
        1 1 1 0₂   (= 14₁₀)
        --------- ×
        0 0 0 0    (1011 × 0)
      1 0 1 1 0    (1011 × 1, geser 1 digit kiri)
    1 0 1 1 0 0    (1011 × 1, geser 2 digit kiri)
  1 0 1 1 0 0 0    (1011 × 1, geser 3 digit kiri)
  --------------- +
  1 0 0 1 1 0 1 0₂ (= 154₁₀)
```

---

### D. Pembagian Biner (*Binary Long Division*)
Prinsip pembagian biner mengikuti pola porogapit desimal:
- Jika bilangan yang diambil ≥ pembagi ➔ tulis hasil **1**, lalu kurangkan dengan pembagi.
- Jika bilangan yang diambil < pembagi ➔ tulis hasil **0**, lalu turunkan bit berikutnya.

**Contoh: 1110011₂ ÷ 101₂**
```text
Ambil 3 bit pertama: 111 ≥ 101 ➔ tulis 1
  111 - 101 = 010
Turunkan 0: 100 < 101 ➔ tulis 0
Turunkan 0: 1000 > 101 ➔ tulis 1 (1000₂ - 101₂ = 8 - 5 = 3 = 011₂)
Turunkan 1: 111 > 101 ➔ tulis 1 (111₂ - 101₂ = 2 = 010₂)
Turunkan 1: 101 ≥ 101 ➔ tulis 1 (101₂ - 101₂ = 0)
Hasil pembagian akhir = 10111₂ (= 23₁₀).
```

---

## 2. Operasi Aritmatika Oktal & Heksadesimal (Sangat Krusial di UTS)

> **Golden Rules yang Wajib Dihafal:**
> 1. **Oktal (Basis 8)**:
>    - Jika penjumlahan kolom **≥ 8**, bagi dengan 8. Hasil bagi menjadi **Carry-Out**, dan sisa baginya ditulis di bawah.
>    - Jika pengurangan meminjam dari kolom sebelah kiri, **1 pinjaman bernilai 8**.
> 2. **Heksadesimal (Basis 16)**:
>    - Jika penjumlahan kolom **≥ 16**, bagi dengan 16. Hasil bagi menjadi **Carry-Out**, dan sisa baginya ditulis di bawah.
>    - Jika pengurangan meminjam dari kolom sebelah kiri, **1 pinjaman bernilai 16**.

### Penjumlahan Oktal: 54₈ + 35₈
```text
  ¹   (carry)
  5 4₈
  3 5₈
  ---- +
  1 1 1₈
```
- Kolom kanan: `4 + 5 = 9`. Karena 9 ≥ 8: `9 / 8 = 1 sisa 1`. Tulis 1, simpan carry 1.
- Kolom kiri: `1 (carry) + 5 + 3 = 9`. `9 / 8 = 1 sisa 1`. Tulis 1, sisa carry 1 ditulis paling kiri. Hasil: **111₈**.

### Pengurangan Oktal: 54₈ - 35₈
```text
  5 4₈
  3 5₈
  ---- -
  1 7₈
```
- Kolom kanan: `4 - 5` tidak bisa. Pinjam 1 dari kolom kiri (bernilai 8). Maka: `(4 + 8) - 5 = 12 - 5 = 7`. Tulis 7.
- Kolom kiri: 5 sudah dipinjam 1, bersisa 4. Maka `4 - 3 = 1`. Tulis 1. Hasil: **17₈**.

---

### Penjumlahan Heksadesimal: 2A₁₆ + 1F₁₆
```text
  ¹   (carry)
  2 A₁₆   (A = 10)
  1 F₁₆   (F = 15)
  ----- +
  4 9₁₆
```
- Kolom kanan: `A + F = 10 + 15 = 25`. Karena 25 ≥ 16: `25 / 16 = 1 sisa 9`. Tulis 9, carry 1.
- Kolom kiri: `1 (carry) + 2 + 1 = 4`. Tulis 4. Hasil: **49₁₆**.

### Pengurangan Heksadesimal: 2A₁₆ - 1F₁₆
```text
  2 A₁₆
  1 F₁₆
  ----- -
  0 B₁₆ = B₁₆
```
- Kolom kanan: `A - F = 10 - 15` tidak bisa. Pinjam 1 dari kiri (bernilai 16). Maka: `(10 + 16) - 15 = 26 - 15 = 11`. Angka 11 dalam heksadesimal adalah huruf **B**.
- Kolom kiri: 2 sudah dipinjam 1, tersisa 1. Maka `1 - 1 = 0`. Hasil: **B₁₆**.
