---
id: exp_matdas_bab5
subject_slug: matdas
semester: 1
section: pre-uts
chapter_order: 6
topic_title: "Bab 6: Sistem Persamaan Linear Tiga Variabel (SPLTV) - Eliminasi Gauss & Pemodelan Soal Cerita"
---

# Bab 6: Sistem Persamaan Linear Tiga Variabel (SPLTV)

## 1. Konsep & Bentuk Umum SPLTV

**SPLTV** adalah sistem yang terdiri dari tiga persamaan linear dengan tiga variabel (peubah), biasanya dilambangkan dengan `x, y, z`.

### Bentuk Umum:
```text
a₁x + b₁y + c₁z = d₁   ... (Persamaan 1)
a₂x + b₂y + c₂z = d₂   ... (Persamaan 2)
a₃x + b₃y + c₃z = d₃   ... (Persamaan 3)
```
- `aᵢ, bᵢ, cᵢ` adalah koefisien variabel; `dᵢ` adalah suku konstanta.
- Seluruh variabel berderajat satu (linear).
- Solusi sistem dinyatakan dalam **tripel terurut `(x, y, z)`**.

---

## 2. Prosedur Baku Penyelesaian Metode Gabungan (Eliminasi - Substitusi)

Penyelesaian SPLTV dilakukan dengan mereduksi sistem tiga variabel menjadi sistem dua variabel (SPLDV):

```text
SPLTV (3 Variabel: x, y, z)
          │
          ▼  Eliminasi variabel yang sama (misal z) dari 2 pasang persamaan
SPLDV (2 Variabel: x, y)
          │
          ▼  Selesaikan SPLDV (dapat nilai x dan y)
Substitusi Balik ke Persamaan Awal
          │
          ▼
Solusi Lengkap Tripel Terurut (x, y, z)
```

---

## 3. Bedah Kasus Riil Slide Perkuliahan (Model Panen Komoditas)

Dalam slide *SPLTV_TI_2026_F2.pdf*, disajikan studi kasus nyata koperasi pertanian yang mengelola komoditas beras, jagung, dan kedelai:

### Deskripsi Masalah:
- **Penimbangan I**: 2 karung beras + 1 karung jagung + 1 karung kedelai = **54 kg**.
- **Penimbangan II**: 1 karung beras + 2 karung jagung + 1 karung kedelai = **48 kg**.
- **Penimbangan III**: 1 karung beras + 1 karung jagung + 2 karung kedelai = **42 kg**.

Berapakah berat masing-masing satu karung beras (`x`), jagung (`y`), dan kedelai (`z`)?

### Langkah 1: Model Matematika
```text
2x +  y +  z = 54   ... (1)
 x + 2y +  z = 48   ... (2)
 x +  y + 2z = 42   ... (3)
```

### Langkah 2: Eliminasi Variabel `z`
**Pasangan 1: Kurangkan persamaan (1) dengan persamaan (2)**
```text
2x +  y + z = 54
 x + 2y + z = 48
---------------- -
 x -  y     = 6     ... (4)
```

**Pasangan 2: Eliminasi `z` dari persamaan (2) dan (3)**
- Kalikan persamaan (2) dengan 2: `2x + 4y + 2z = 96`
- Tuliskan persamaan (3): `x + y + 2z = 42`
- Kurangkan:
```text
2x + 4y + 2z = 96
 x +  y + 2z = 42
----------------- -
 x + 3y      = 54   ... (5)
```

### Langkah 3: Selesaikan SPLDV Persamaan (4) dan (5)
Kurangkan persamaan (5) dengan persamaan (4):
```text
x + 3y = 54
x -  y =  6
----------- -
    4y = 48
     y = 12  (Berat 1 karung jagung = 12 kg)
```

Substitusikan `y = 12` ke persamaan (4):
```text
x - 12 = 6  ➔  x = 18  (Berat 1 karung beras = 18 kg)
```

### Langkah 4: Substitusi Balik untuk Menemukan `z`
Substitusikan `x = 18` dan `y = 12` ke persamaan (1):
```text
2(18) + 12 + z = 54
    36 + 12 + z = 54
         48 + z = 54
              z = 6   (Berat 1 karung kedelai = 6 kg)
```

### Kesimpulan & Uji Solusi:
Himpunan Penyelesaian: **(x, y, z) = (18, 12, 6)**.
- Uji ke Persamaan 1: `2(18) + 12 + 6 = 36 + 18 = 54` (BENAR).
- Uji ke Persamaan 2: `18 + 2(12) + 6 = 18 + 24 + 6 = 48` (BENAR).
- Uji ke Persamaan 3: `18 + 12 + 2(6) = 30 + 12 = 42` (BENAR).
