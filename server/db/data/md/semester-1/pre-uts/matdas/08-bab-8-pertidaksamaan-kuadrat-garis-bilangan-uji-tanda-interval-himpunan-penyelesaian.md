---
id: exp_matdas_bab7
subject_slug: matdas
semester: 1
section: pre-uts
chapter_order: 8
topic_title: "Bab 8: Pertidaksamaan Kuadrat, Garis Bilangan, Uji Tanda Interval, & Himpunan Penyelesaian"
---

# Bab 8: Pertidaksamaan Kuadrat & Analisis Interval

## 1. Definisi & Bentuk Umum Pertidaksamaan Kuadrat

Pertidaksamaan kuadrat adalah kalimat matematika terbuka yang memuat polinomial derajat dua dengan notasi ketaksamaan (`>`, `< `, `≥`, `≤`):

```text
ax² + bx + c > 0
ax² + bx + c < 0
ax² + bx + c ≥ 0
ax² + bx + c ≤ 0
(dengan syarat a ≠ 0; a, b, c ∈ ℝ)
```

---

## 2. Enam (6) Langkah Baku Penyelesaian Pertidaksamaan Kuadrat

Berdasarkan slide perkuliahan *PPT_Pertidaksamaan_Kuadrat_2026 TI.pdf*, prosedur standar penyelesaian terdiri dari 6 tahapan terstruktur:

1. **Langkah 1**: Pindahkan semua suku ke salah satu ruas (biasanya ruas kiri) sehingga ruas kanan bernilai nol: `f(x) ≥ 0` atau `f(x) < 0`.
2. **Langkah 2**: Cari pembuat nol (akar-akar persamaan) dengan menyelesaikan persamaan kuadrat `f(x) = 0`.
3. **Langkah 3**: Tempatkan nilai akar-akar tersebut pada garis bilangan secara terurut dari nilai terkecil ke terbesar.
   - Gunakan **bulatan penuh (terisi)** jika tanda pertidaksamaan memuat `≥` atau `≤`.
   - Gunakan **bulatan kosong (terbuka)** jika tanda pertidaksamaan ketat `>` atau `<`.
4. **Langkah 4**: Titik akar tersebut membagi garis bilangan menjadi tiga interval. Lakukan **uji tanda** dengan memasukkan nilai `x` sembarang di setiap interval ke dalam fungsi `f(x)` untuk menentukan daerah positif (`+`) dan daerah negatif (`-`).
5. **Langkah 5**: Pilih daerah interval yang memenuhi tanda pertidaksamaan:
   - Jika `f(x) > 0` atau `f(x) ≥ 0`, arsirlah daerah **POSITIF (+)**.
   - Jika `f(x) < 0` atau `f(x) ≤ 0`, arsirlah daerah **NEGATIF (-)**.
6. **Langkah 6**: Tuliskan Himpunan Penyelesaian (HP) dalam notasi matematis resmi.

---

## 3. Bedah Contoh Kasus 1: Tanda Lebih Besar Sama Dengan (≥)

**Soal**: Tentukan himpunan penyelesaian dari: `x² - 2x - 8 ≥ 0`

### Langkah 1: Ruas kanan sudah nol
`f(x) = x² - 2x - 8 ≥ 0`

### Langkah 2: Cari pembuat nol
```text
x² - 2x - 8 = 0
(x - 4)(x + 2) = 0
x₁ = 4  atau  x₂ = -2
```

### Langkah 3 & 4: Garis Bilangan dan Uji Tanda
Letakkan titik `-2` dan `4` pada garis bilangan (bulatan penuh karena tanda `≥`):
- **Interval I (`x < -2`)**: Ambil titik uji `x = -3`
  `f(-3) = (-3)² - 2(-3) - 8 = 9 + 6 - 8 = +7` (Daerah **POSITIF +**)
- **Interval II (`-2 < x < 4`)**: Ambil titik uji `x = 0`
  `f(0) = 0² - 2(0) - 8 = -8` (Daerah **NEGATIF -**)
- **Interval III (`x > 4`)**: Ambil titik uji `x = 5`
  `f(5) = 5² - 2(5) - 8 = 25 - 10 - 8 = +7` (Daerah **POSITIF +**)

```text
        + + + + +         - - - - - -         + + + + +
    ──────────────●─────────────────────────●──────────────►
                 -2                         4
```

### Langkah 5 & 6: Menentukan HP
Karena pertidaksamaan meminta `≥ 0`, maka pilih daerah **positif (+)**:
- Sisi kiri: `x ≤ -2`
- Sisi kanan: `x ≥ 4`

**Himpunan Penyelesaian:**
```text
HP = {x | x ≤ -2  atau  x ≥ 4, x ∈ ℝ}
Dalam notasi interval: (-∞, -2] ∪ [4, ∞)
```

---

## 4. Bedah Contoh Kasus 2: Tanda Kurang Dari (<)

**Soal**: Selesaikan pertidaksamaan: `x² - 5x + 6 < 0`

1. Cari akar pembuat nol:
   ```text
   x² - 5x + 6 = 0
   (x - 2)(x - 3) = 0
   x₁ = 2  atau  x₂ = 3
   ```
2. Garis bilangan (bulatan kosong karena tanda `<`):
   - Uji `x = 0` (interval kiri) ➔ `0 - 0 + 6 = +6` (Daerah **+**)
   - Uji `x = 2.5` (interval tengah) ➔ `(2.5-2)(2.5-3) = (0.5)(-0.5) = -0.25` (Daerah **-**)
   - Uji `x = 4` (interval kanan) ➔ `(4-2)(4-3) = (2)(1) = +2` (Daerah **+**)
3. Pertidaksamaan meminta daerah **kurang dari nol (< 0)**, yaitu daerah **negatif (-)** di antara 2 dan 3:

```text
HP = {x | 2 < x < 3, x ∈ ℝ}
Dalam notasi interval: (2, 3)
```
