---
id: exp_arsikom_kisi2
subject_slug: arsikom
semester: 1
section: pre-uts
chapter_order: 2
topic_title: "Kisi-Kisi 2: Konversi Sistem Bilangan (Desimal, Biner, Oktal, Heksadesimal)"
---

# Kisi-Kisi 2: Konversi Sistem Bilangan Komputer

## 1. Landasan Sistem Bilangan Komputer

Semua data di dalam komputer digital disimpan, diproses, dan ditransmisikan dalam representasi bilangan biner. Hal ini disebabkan oleh sifat fisik komponen elektronik digital (transistor) yang hanya mengenal dua status stabil:
- **Tegangan tinggi / Arus mengalir (ON)** = Logika 1.
- **Tegangan rendah / Arus terputus (OFF)** = Logika 0.

Jumlah digit simbol yang digunakan dalam suatu sistem penomoran disebut **Radix** atau **Basis**:

| Sistem Bilangan | Radix / Basis | Simbol Angka yang Sah | Representasi Nilai Bit |
| :--- | :--- | :--- | :--- |
| **Biner** | 2 | `0, 1` | 1 bit per digit |
| **Oktal** | 8 | `0, 1, 2, 3, 4, 5, 6, 7` | 1 digit oktal = tepat 3 bit biner (`2³ = 8`) |
| **Desimal** | 10 | `0, 1, 2, 3, 4, 5, 6, 7, 8, 9` | Sistem hitung standar manusia |
| **Heksadesimal** | 16 | `0, 1, 2, 3, 4, 5, 6, 7, 8, 9, A, B, C, D, E, F` | 1 digit heksa = tepat 4 bit biner (`2⁴ = 16`) |

> **PENTING (Nilai Huruf Heksadesimal):**
> `A = 10`, `B = 11`, `C = 12`, `D = 13`, `E = 14`, `F = 15`.

---

## 2. Tabel Pemetaan Cepat Bit (Pocket Cheat-Sheet)

### Tabel Oktal ke 3-Bit Biner
| Oktal | Biner (3-bit) | Oktal | Biner (3-bit) |
| :---: | :---: | :---: | :---: |
| `0₈` | `000₂` | `4₈` | `100₂` |
| `1₈` | `001₂` | `5₈` | `101₂` |
| `2₈` | `010₂` | `6₈` | `110₂` |
| `3₈` | `011₂` | `7₈` | `111₂` |

### Tabel Heksadesimal ke 4-Bit Biner
| Heksa | Desimal | Biner (4-bit) | Heksa | Desimal | Biner (4-bit) |
| :---: | :---: | :---: | :---: | :---: | :---: |
| `0` | 0 | `0000` | `8` | 8 | `1000` |
| `1` | 1 | `0001` | `9` | 9 | `1001` |
| `2` | 2 | `0010` | `A` | 10 | `1010` |
| `3` | 3 | `0011` | `B` | 11 | `1011` |
| `4` | 4 | `0100` | `C` | 12 | `1100` |
| `5` | 5 | `0101` | `D` | 13 | `1101` |
| `6` | 6 | `0110` | `E` | 14 | `1110` |
| `7` | 7 | `0111` | `F` | 15 | `1111` |

---

## 3. Algoritma & Prosedur Konversi

### A. Desimal ke Basis Lain (Metode Pembagian Beruntun / Suksesif)
Bagi bilangan desimal dengan basis tujuan (2, 8, atau 16) sampai hasil baginya 0. **Sisa pembagian dibaca dari bawah ke atas (sisa terakhir adalah Most Significant Digit / MSD)**.

#### Contoh 1: Konversi Desimal 87₁₀ ke Biner
```text
87 / 2 = 43  sisa 1  ▲ (Digit terakhir / LSB)
43 / 2 = 21  sisa 1  │
21 / 2 = 10  sisa 1  │
10 / 2 = 5   sisa 0  │
 5 / 2 = 2   sisa 1  │
 2 / 2 = 1   sisa 0  │
 1 / 2 = 0   sisa 1  │ (Digit pertama / MSB)
Hasil dibaca dari bawah ke atas: 1010111₂
```

#### Contoh 2: Konversi Desimal 87₁₀ ke Oktal
```text
87 / 8 = 10  sisa 7  ▲
10 / 8 = 1   sisa 2  │
 1 / 8 = 0   sisa 1  │
Hasil dibaca dari bawah: 127₈
```

#### Contoh 3: Konversi Desimal 179₁₀ ke Heksadesimal
```text
179 / 16 = 11  sisa 3  ▲
 11 / 16 = 0   sisa 11 (diwakili karakter B)
Hasil dibaca dari bawah: B3₁₆
```

---

### B. Konversi Antara Biner, Oktal, dan Heksadesimal (Metode Pengelompokan Bit)

Ini adalah teknik tercepat yang paling sering keluar pada lembar ujian UTS:

1. **Biner ke Oktal**:
   - Kelompokkan bit biner **setiap 3 bit mulai dari sisi paling kanan (LSB)**.
   - Tambahkan angka 0 di depan jika kelompok paling kiri kurang dari 3 bit.
   - Ubah tiap kelompok 3 bit menjadi nilai oktalnya (0–7).
   - *Contoh*: `1010111₂` dipisah menjadi `001 | 010 | 111` = `1 | 2 | 7` ➔ **127₈**.

2. **Biner ke Heksadesimal**:
   - Kelompokkan bit biner **setiap 4 bit mulai dari sisi paling kanan**.
   - Tambahkan 0 di depan jika kelompok paling kiri kurang dari 4 bit.
   - Ubah tiap kelompok 4 bit menjadi digit heksa (0–9, A–F).
   - *Contoh*: `10110011₂` dipisah menjadi `1011 | 0011` = `11 | 3` = **B3₁₆**.

3. **Oktal ke Heksadesimal** (Lewat Jembatan Biner):
   - Ubah tiap digit oktal ke 3 bit biner.
   - Satukan string biner tersebut.
   - Pecah kembali string biner setiap 4 bit dari kanan, lalu terjemahkan ke heksadesimal.
   - *Contoh*: Konversi `127₈` ke Heksadesimal:
     - 1 = `001`, 2 = `010`, 7 = `111` ➔ Biner: `001010111₂`.
     - Kelompokkan 4 bit dari kanan: `0 | 0101 | 0111` ➔ `0101` (5) dan `0111` (7) = **57₁₆**.
