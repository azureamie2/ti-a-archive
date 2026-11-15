---
id: exp_matdas_bab1
subject_slug: matdas
semester: 1
section: pre-uts
chapter_order: 1
topic_title: "Bab 1: Sistem Bilangan Real, Hierarki Himpunan, Sifat Operasi, & Urutan Operasi (PEMDAS)"
---

# Bab 1: Sistem Bilangan Real, Hierarki Himpunan, & Operasi Bilangan

## 1. Hierarki & Klasifikasi Himpunan Bilangan Real

Dalam matematika dasar komputasi, bilangan real (nyata) membentuk fondasi seluruh representasi data, pemrosesan algoritma, dan komputasi numerik.

### Hubungan Ketercakupan Himpunan:
```text
  ℕ (Bilangan Asli) ⊂ Bilangan Cacah ⊂ ℤ (Bilangan Bulat) ⊂ ℚ (Bilangan Rasional) ⊂ ℝ (Bilangan Real)
```

| Simbol | Nama Himpunan | Definisi & Karakteristik | Contoh Anggota |
| :---: | :--- | :--- | :--- |
| **ℕ** | **Bilangan Asli** (*Natural Numbers*) | Bilangan bulat positif yang digunakan untuk mencacah objek mulai dari angka satu. | `{1, 2, 3, 4, 5, ...}` |
| **Cacah** | **Bilangan Cacah** (*Whole Numbers*) | Gabungan bilangan asli dengan angka nol. | `{0, 1, 2, 3, 4, ...}` |
| **ℤ** | **Bilangan Bulat** (*Integers*) | Himpunan yang mencakup bilangan bulat negatif, nol, dan bilangan bulat positif. Berasal dari kata Jerman *Zahlen*. | `{..., -3, -2, -1, 0, 1, 2, 3, ...}` |
| **ℚ** | **Bilangan Rasional** (*Rational Numbers*) | Bilangan yang dapat dinyatakan dalam bentuk pecahan `p/q`, di mana `p, q ∈ ℤ` dan `q ≠ 0`. Desimalnya berhenti atau berulang teratur. | `1/2 = 0.5`, `3/4 = 0.75`, `1/3 = 0.333...`, `-5 = -5/1` |
| **Irasional** | **Bilangan Irasional** | Bilangan yang **tidak dapat** ditulis sebagai pecahan dua bilangan bulat. Bentuk desimalnya tak berhingga dan tidak berpola (tidak berulang). | `√2 ≈ 1.4142...`, `√5`, `π ≈ 3.14159...`, `e ≈ 2.71828...` |
| **ℝ** | **Bilangan Real** (*Real Numbers*) | Gabungan seluruh bilangan rasional dan irasional yang dapat direpresentasikan pada garis bilangan kontinu. | Seluruh titik pada garis bilangan dari `-∞` hingga `+∞` |

---

## 2. Mengubah Desimal Berulang Menjadi Pecahan Rasional

Untuk membuktikan bahwa desimal berulang adalah bilangan rasional (`ℚ`), kita menggunakan metode aljabar eliminasi:

### Contoh: Ubah `0.7777...` menjadi pecahan `p/q`
1. Misalkan: `x = 0.7777...`
2. Karena periode perulangan adalah 1 digit (angka 7), kalikan kedua ruas dengan 10:
   ```text
   10x = 7.7777...
     x = 0.7777...
   --------------- - (Kurangkan kedua persamaan)
    9x = 7
     x = 7/9
   ```
➔ Jadi, `0.7777... = 7/9` (terbukti rasional).

### Contoh 2: Ubah `0.252525...` menjadi pecahan `p/q`
1. Misalkan: `x = 0.252525...`
2. Karena periode perulangan adalah 2 digit (angka 25), kalikan dengan 100:
   ```text
   100x = 25.252525...
      x =  0.252525...
   ------------------- -
    99x = 25
      x = 25/99
   ```

---

## 3. Sifat-Sifat Operasi Aritmatika Bilangan Real

Untuk setiap bilangan real `a, b, c ∈ ℝ`, berlaku aksioma dasar:

| Nama Sifat | Operasi Penjumlahan | Operasi Perkalian | Keterangan / Syarat |
| :--- | :--- | :--- | :--- |
| **Komutatif** | `a + b = b + a` | `a × b = b × a` | Urutan bilangan tidak mempengaruhi hasil. |
| **Asosiatif** | `(a + b) + c = a + (b + c)` | `(a × b) × c = a × (b × c)` | Pengelompokan operasi tidak mengubah hasil. |
| **Distributif** | `a × (b + c) = (a × b) + (a × c)` | `(b + c) × a = (b × a) + (c × a)` | Perkalian mendistribusikan penjumlahan. |
| **Identitas** | `a + 0 = a` (Elemen netral: 0) | `a × 1 = a` (Elemen netral: 1) | Operasi dengan identitas menghasilkan bilangan itu sendiri. |
| **Invers** | `a + (-a) = 0` (Invers aditif) | `a × (1/a) = 1` (Invers multiplikatif) | Untuk perkalian, syarat mutlak: `a ≠ 0`. |

---

## 4. Urutan Operasi Hitung (Hierarki PEMDAS / BODMAS)

Banyak kesalahan perhitungan kalkulasi komputasi berakar dari ketidakpatuhan terhadap hierarki operator:
1. **P** - *Parentheses* (Tanda Kurung terdalam terlebih dahulu `( )` / `[ ]`)
2. **E** - *Exponents & Roots* (Pangkat dan Bentuk Akar)
3. **MD** - *Multiplication & Division* (Perkalian dan Pembagian sederajat, dikerjakan berurutan dari **kiri ke kanan**)
4. **AS** - *Addition & Subtraction* (Penjumlahan dan Pengurangan sederajat, dikerjakan berurutan dari **kiri ke kanan**)

### Contoh Soal:
Hitung: `8 + 2 × (3² - 1) ÷ 4`
1. Hitung tanda kurung: `(3² - 1) = (9 - 1) = 8`
2. Evaluasi perkalian & pembagian dari kiri: `2 × 8 ÷ 4 = 16 ÷ 4 = 4`
3. Evaluasi penjumlahan: `8 + 4 = 12`.

---

## 5. Notasi Interval & Konsep Nilai Mutlak

### Notasi Interval pada Garis Bilangan Real:
- **Interval Terbuka `(a, b)`**: `{x ∈ ℝ | a < x < b}` (titik `a` dan `b` tidak termasuk / bulatan kosong).
- **Interval Tertutup `[a, b]`**: `{x ∈ ℝ | a ≤ x ≤ b}` (titik `a` dan `b` termasuk / bulatan penuh).
- **Interval Setengah Terbuka `[a, b)`**: `{x ∈ ℝ | a ≤ x < b}`.
- **Interval Tak Terhingga `(-∞, b]`**: `{x ∈ ℝ | x ≤ b}`.

### Definisi Nilai Mutlak (*Absolute Value*):
Secara geometris, nilai mutlak menyatakan jarak suatu bilangan dari titik 0 pada garis bilangan (selalu bernilai non-negatif):
```text
|x| =  x,  jika x ≥ 0
|x| = -x,  jika x < 0
```
*Sifat Utama Pertidaksamaan Nilai Mutlak (untuk a > 0):*
- `|x| ≤ a  ⟺  -a ≤ x ≤ a`
- `|x| ≥ a  ⟺  x ≤ -a  atau  x ≥ a`
