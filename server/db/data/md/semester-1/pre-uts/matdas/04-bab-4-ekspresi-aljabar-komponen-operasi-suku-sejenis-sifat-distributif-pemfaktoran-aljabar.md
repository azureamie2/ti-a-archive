---
id: exp_matdas_bab3
subject_slug: matdas
semester: 1
section: pre-uts
chapter_order: 4
topic_title: "Bab 4: Ekspresi Aljabar: Komponen, Operasi Suku Sejenis, Sifat Distributif, & Pemfaktoran Aljabar"
---

# Bab 4: Ekspresi Aljabar & Operasi Polinomial

## 1. Anatomi & Komponen Ekspresi Aljabar

Ekspresi aljabar adalah kombinasi matematis yang memuat bilangan, variabel (huruf), dan simbol operasi hitung, tanpa menyertakan tanda relasi sama dengan (`=`).

Contoh ekspresi: `3x² - 5x + 7`
- **Variabel (Peubah)**: Lambang (misal `x`) yang nilainya dapat berubah-ubah.
- **Koefisien**: Faktor numerik yang melekat dan mengalikan suatu variabel (koefisien `x²` adalah `3`; koefisien `x` adalah `-5`).
- **Konstanta**: Suku berupa bilangan tunggal yang tidak memiliki variabel (yaitu `7`).
- **Suku (*Term*)**: Bagian-bagian ekspresi aljabar yang dipisahkan oleh tanda tambah (`+`) atau kurang (`-`). Pada contoh di atas terdapat 3 suku (trinomial): `3x²`, `-5x`, dan `7`.

---

## 2. Konsep Suku Sejenis (*Like Terms*)

Dua suku dikatakan sejenis jika dan hanya jika memiliki **variabel yang sama persis DAN pangkat yang sama persis**:

| Pasangan Suku | Status | Alasan Penjelasan |
| :--- | :---: | :--- |
| `3x` dan `-8x` | **Sejenis** | Variabelnya sama-sama `x` berpangkat 1. |
| `5x²` dan `2x²` | **Sejenis** | Variabelnya sama-sama `x` berpangkat 2. |
| `4xy` dan `-xy` | **Sejenis** | Kombinasi variabelnya sama-sama `xy`. |
| `3x` dan `3x²` | **TIDAK Sejenis** | Pangkat variabel berbeda (`1` vs `2`). |
| `5a` dan `5b` | **TIDAK Sejenis** | Variabel berbeda (`a` vs `b`). |
| `2xy` dan `2x` | **TIDAK Sejenis** | Suku pertama memuat variabel `y`, suku kedua tidak. |

> **Aturan Operasi:**
> Hanya suku-suku yang **sejenis** yang dapat dijumlahkan atau dikurangkan koefisiennya!

### Contoh Penyederhanaan Suku Sejenis:
Sederhanakan: `(4x² - 3x + 5) + (2x² + 7x - 9)`
1. Kumpulkan suku-suku sejenis:
   `(4x² + 2x²) + (-3x + 7x) + (5 - 9)`
2. Jumlahkan koefisiennya:
   `= 6x² + 4x - 4`.

---

## 3. Sifat Distributif & Perkalian Dua Binomial (Metode FOIL)

Ketika mengalikan dua bentuk binomial, setiap suku pada kurung pertama harus dikalikan ke setiap suku pada kurung kedua:
```text
(a + b)(c + d) = ac + ad + bc + bd
```

**Mnemonik FOIL:**
- **F** - *First* (Suku Pertama dikalikan: `a × c`)
- **O** - *Outer* (Suku Luar dikalikan: `a × d`)
- **I** - *Inner* (Suku Dalam dikalikan: `b × c`)
- **L** - *Last* (Suku Terakhir dikalikan: `b × d`)

### Contoh Perhitungan:
Kalikan: `(2x - 3)(x + 5)`
1. First: `2x × x = 2x²`
2. Outer: `2x × 5 = 10x`
3. Inner: `-3 × x = -3x`
4. Last: `-3 × 5 = -15`
5. Gabungkan suku tengah: `2x² + (10x - 3x) - 15 = 2x² + 7x - 15`.

---

## 4. Teknik Pemfaktoran Aljabar Dasar

Memfaktorkan adalah membalik proses perkalian menjadi bentuk faktor-faktor pengali:

### A. Menarik Faktor Persekutuan Terbesar (FPB / GCF)
```text
6x³ + 9x² = 3x²(2x + 3)
12ab² - 8a²b = 4ab(3b - 2a)
```

### B. Bentuk Khusus Selisih Dua Kuadrat (*Difference of Two Squares*)
Bentuk kuadrat murni tanpa suku tengah dapat difaktorkan seketika menggunakan rumus:
```text
a² - b² = (a - b)(a + b)
```
- `x² - 16 = x² - 4² = (x - 4)(x + 4)`
- `4x² - 25 = (2x)² - 5² = (2x - 5)(2x + 5)`
- `9x² - 49y² = (3x - 7y)(3x + 7y)`
