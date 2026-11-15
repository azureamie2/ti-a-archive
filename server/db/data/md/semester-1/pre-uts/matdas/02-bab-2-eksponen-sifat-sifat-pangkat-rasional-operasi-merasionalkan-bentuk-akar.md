---
id: exp_matdas_bab2
subject_slug: matdas
semester: 1
section: pre-uts
chapter_order: 2
topic_title: "Bab 2: Eksponen, Sifat-Sifat Pangkat Rasional, & Operasi Merasionalkan Bentuk Akar"
---

# Bab 2: Eksponen & Bentuk Akar

## 1. Definisi Pangkat & Keutamaan Tanda Kurung

Untuk bilangan real `a` (basis) dan bilangan bulat positif `n` (eksponen/pangkat):
```text
aⁿ = a × a × a × ... × a  (sebanyak n faktor)
```

> **PERINGATAN UJIAN (Pentingnya Kurung pada Basis Negatif):**
> - `(-3)² = (-3) × (-3) = 9`  ➔ Tanda minus berada **di dalam** kurung dan ikut dipangkatkan.
> - `-3² = -(3 × 3) = -9`       ➔ Tanda minus berada **di luar** pangkat; yang dipangkatkan hanya angka 3.
> - Basis negatif berpangkat **genap** menghasilkan nilai **positif**.
> - Basis negatif berpangkat **ganjil** menghasilkan nilai **negatif** (misal: `(-2)³ = -8`).

---

## 2. Tujuh Sifat Eksponen Fundamental

| No | Sifat Aljabar | Rumus Matematis | Syarat | Contoh Perhitungan |
| :---: | :--- | :--- | :--- | :--- |
| **1** | Perkalian Basis Sama | `aᵐ × aⁿ = aᵐ⁺ⁿ` | - | `2³ × 2⁴ = 2³⁺⁴ = 2⁷ = 128` |
| **2** | Pembagian Basis Sama | `aᵐ ÷ aⁿ = aᵐ⁻ⁿ` | `a ≠ 0` | `5⁶ ÷ 5² = 5⁶⁻² = 5⁴ = 625` |
| **3** | Pangkat dari Pangkat | `(aᵐ)ⁿ = aᵐˣⁿ` | - | `(2³)² = 2³ˣ² = 2⁶ = 64` |
| **4** | Pangkat dari Perkalian | `(ab)ⁿ = aⁿ × bⁿ` | - | `(2x)³ = 2³ × x³ = 8x³` |
| **5** | Pangkat dari Pembagian | `(a/b)ⁿ = aⁿ / bⁿ` | `b ≠ 0` | `(2/3)³ = 2³ / 3³ = 8/27` |
| **6** | Pangkat Nol | `a⁰ = 1` | `a ≠ 0` | `7⁰ = 1`, `(-15)⁰ = 1` (Catatan: `0⁰` tak tentu) |
| **7** | Pangkat Negatif | `a⁻ⁿ = 1 / aⁿ` | `a ≠ 0` | `2⁻³ = 1 / 2³ = 1/8`, `(3/4)⁻² = (4/3)² = 16/9` |

---

## 3. Pangkat Pecahan (Rasional) & Konversi ke Bentuk Akar

Pangkat pecahan merupakan jembatan antara operasi pemangkatan dan penarikan akar:
```text
a^(m/n) = ⁿ√(aᵐ) = (ⁿ√a)ᵐ   (dengan syarat a ≥ 0 jika n genap)
```
- Penyebut pecahan (`n`) menjadi **indeks akar**.
- Pembilang pecahan (`m`) menjadi **pangkat bilangan di dalam akar**.

### Contoh Konversi:
- `8^(2/3) = (∛8)² = (2)² = 4`
- `16^(3/4) = (⁴√16)³ = (2)³ = 8`
- `x^(1/2) = √x`

---

## 4. Operasi Aljabar pada Bentuk Akar

Dua bentuk akar hanya dapat dijumlahkan atau dikurangkan jika memiliki **indeks akar dan radikan (bilangan di bawah tanda akar) yang sama (akar sejenis)**:
```text
p√a + q√a = (p + q)√a
p√a - q√a = (p - q)√a
```

### Contoh Penyederhanaan:
Sederhanakan: `√75 - √12 + √27`
1. Uraikan setiap bilangan menjadi perkalian bilangan kuadrat sempurna:
   - `√75 = √(25 × 3) = 5√3`
   - `√12 = √(4 × 3) = 2√3`
   - `√27 = √(9 × 3) = 3√3`
2. Gabungkan akar-akar sejenis:
   `5√3 - 2√3 + 3√3 = (5 - 2 + 3)√3 = 6√3`.

---

## 5. Teknik Merasionalkan Penyebut Pecahan Bentuk Akar

Penyebut pecahan tidak boleh dibiarkan memuat tanda akar (irasional):

### Kasus A: Penyebut Tunggal Bentuk `a / √b`
Kalikan pembilang dan penyebut dengan `√b / √b`:
```text
  6 / √3 = (6 / √3) × (√3 / √3) = 6√3 / 3 = 2√3
```

### Kasus B: Penyebut Dua Suku Bentuk `c / (√a + √b)` atau `c / (a - √b)`
Kalikan dengan **bentuk sekawan (konjugat)** memanfaatkan identitas selisih kuadrat `(u + v)(u - v) = u² - v²`:

**Contoh: Rasionalkan `4 / (3 - √5)`**
1. Bentuk sekawan dari `(3 - √5)` adalah `(3 + √5)`.
2. Kalikan pecahan:
   ```text
   4 / (3 - √5) × (3 + √5) / (3 + √5) = 4(3 + √5) / (3² - (√5)²)
                                      = 4(3 + √5) / (9 - 5)
                                      = 4(3 + √5) / 4
                                      = 3 + √5
   ```
