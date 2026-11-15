---
id: exp_arsikom_kisi4
subject_slug: arsikom
semester: 1
section: pre-uts
chapter_order: 4
topic_title: "Kisi-Kisi 4: Operasi Logika dan Aritmatika Biner (AND, OR, NOT & Evaluasi Majemuk)"
---

# Kisi-Kisi 4: Operasi Logika & Aljabar Boolean Biner

Operasi logika biner memproses variabel Boolean (hanya bernilai `0` untuk Salah / False, dan `1` untuk Benar / True). Di dalam ALU CPU, operasi ini dikerjakan oleh gerbang logika digital (*logic gates*) untuk keperluan penyaringan bit, masking, pengaturan status bendera (*flags*), dan evaluasi percabangan program.

---

## 1. Tiga Operator Logika Dasar

### A. Operator AND (& / Konjungsi)
- **Aturan**: Menghasilkan keluaran `1` **HANYA JIKA SEMUA MASUKANNYA 1**. Jika ada satu saja masukan 0, keluarannya pasti 0.
- **Tabel Kebenaran AND**:
  | Masukan A | Masukan B | Keluaran (A AND B) |
  | :---: | :---: | :---: |
  | 0 | 0 | **0** |
  | 0 | 1 | **0** |
  | 1 | 0 | **0** |
  | 1 | 1 | **1** |

### B. Operator OR (| / Disjungsi)
- **Aturan**: Menghasilkan keluaran `1` **JIKA SETIDAKNYA SALAH SATU MASUKAN BERILAI 1**. Hanya menghasilkan 0 jika seluruh masukan bernilai 0.
- **Tabel Kebenaran OR**:
  | Masukan A | Masukan B | Keluaran (A OR B) |
  | :---: | :---: | :---: |
  | 0 | 0 | **0** |
  | 0 | 1 | **1** |
  | 1 | 0 | **1** |
  | 1 | 1 | **1** |

### C. Operator NOT (~ / Inversi / Negasi)
- **Aturan**: Merupakan operator unary (satu masukan) yang membalikkan nilai bit. Bit `0` diubah menjadi `1`, dan bit `1` diubah menjadi `0`.
- **Tabel Kebenaran NOT**:
  | Masukan A | Keluaran NOT(A) |
  | :---: | :---: |
  | 0 | **1** |
  | 1 | **0** |

---

## 2. Cara Kerja Operasi Bitwise pada String Biner

Operasi bitwise dijalankan dengan membandingkan bit demi bit pada posisi yang bersesuaian:

### Contoh Operasi AND Bitwise: `1011₂ AND 1101₂`
```text
  1 0 1 1
  1 1 0 1
  ------- AND
  1 0 0 1₂
```
- Kolom 3 (paling kiri): 1 AND 1 = 1
- Kolom 2: 0 AND 1 = 0
- Kolom 1: 1 AND 0 = 0
- Kolom 0 (paling kanan): 1 AND 1 = 1
➔ Hasil: **1001₂**.

### Contoh Operasi OR Bitwise: `1010₂ OR 0111₂`
```text
  1 0 1 0
  0 1 1 1
  ------- OR
  1 1 1 1₂
```
➔ Hasil: **1111₂**.

### Contoh Operasi NOT Bitwise: `NOT (1101₂)`
```text
  NOT(1) = 0
  NOT(1) = 0
  NOT(0) = 1
  NOT(1) = 0
```
➔ Hasil: **0010₂**.

---

## 3. Pembahasan Latihan Soal UTS Dosen (Pak Bagas)

Soal ujian UTS sering mengombinasikan operasi bitwise dengan tanda kurung precedence:

### Soal 1: `(1011 AND 0110) OR 1001`
1. Selesaikan operasi di dalam tanda kurung terlebih dahulu:
   ```text
     1011
     0110
     ---- AND
     0010
   ```
2. Operasikan hasil tersebut dengan OR `1001`:
   ```text
     0010
     1001
     ---- OR
     1011 (Catatan slide: jika bit 1 di OR kan bit 1 maka bit 1 ➔ 1011)
   ```
   *Jawab*: **1011₂** (atau 1001₂ jika bit ke-2 adalah 0000).

### Soal 2: `NOT (1010 OR 0101)`
1. Hitung operasi di dalam kurung:
   ```text
     1010
     0101
     ---- OR
     1111
   ```
2. Balikkan seluruh bit menggunakan NOT:
   ```text
     NOT(1111) = 0000₂
   ```
   *Jawab*: **0000₂** (semua bit nol).

### Soal 3: `(NOT 1001) AND 0110`
1. Inversikan `1001` ➔ `0110`.
2. Lakukan AND terhadap `0110`:
   ```text
     0110
     0110
     ---- AND
     0110₂
   ```
   *Jawab*: **0110₂**.
