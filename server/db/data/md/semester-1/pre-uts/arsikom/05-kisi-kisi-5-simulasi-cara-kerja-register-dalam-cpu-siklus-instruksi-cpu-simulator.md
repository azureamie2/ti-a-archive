---
id: exp_arsikom_kisi5
subject_slug: arsikom
semester: 1
section: pre-uts
chapter_order: 5
topic_title: "Kisi-Kisi 5: Simulasi Cara Kerja Register dalam CPU, Siklus Instruksi, & CPU Simulator"
---

# Kisi-Kisi 5: Simulasi Cara Kerja Register dalam CPU & Siklus Instruksi

![Struktur Siklus Instruksi CPU: Fetch, Decode, Execute, Store](/materials/arsikom/instruction-cycle-diagram.png)

## 1. Hakikat Register & Analogi Kotak Surat (*Mailbox*)

Register adalah unit memori internal berukuran sangat kecil namun memiliki kecepatan akses tertinggi di dalam sebuah komputer digital. Register terletak langsung di dalam chip silikon CPU (bersebelahan dengan ALU dan Control Unit), sehingga tidak mengalami hambatan bus eksternal seperti RAM.

![Analogi Memori Kotak Surat](/materials/arsikom/mailbox-analogy.png)

Dalam slide *P6 - Arsikom Wahyono & Nugraha*, memori dan register diibaratkan seperti **Kotak Surat (*Mailbox*)**:
- Alamat nomor kotak surat (misal Kotak No. 100) bersifat tetap dan tidak pernah berubah (*fixed address*).
- Namun surat atau isi dokumen di dalam kotak tersebut dapat diganti sewaktu-waktu: data lama dapat ditimpa (*overwrite*) oleh data hasil perhitungan baru.

---

## 2. Klasifikasi Taksonomi Register CPU

Berdasarkan fungsi dan arsitektur x86 / mikroprosesor:

### A. Register Komunikasi Eksternal Memori (Bus Interface)
1. **Program Counter (PC)**: Register yang memegang **alamat memori dari instruksi berikutnya** yang akan diambil (*fetch*). Nilai PC bertambah otomatis (+1 atau +panjang instruksi) setiap kali sebuah instruksi diambil.
2. **Memory Address Register (MAR)**: Menampung **alamat memori fisik** yang sedang diakses oleh CPU (baik untuk membaca instruksi/data maupun untuk menulis data). Terhubung langsung ke *Address Bus*.
3. **Memory Data Register (MDR)** / *Memory Buffer Register (MBR)*: Menampung **data atau instruksi aktual** yang baru saja dibaca dari RAM atau data yang siap dituliskan ke RAM. Terhubung langsung ke *Data Bus*.
4. **Instruction Register (IR)**: Menampung kode biner instruksi yang baru saja di-*fetch* dari memori, tempat di mana Control Unit akan membongkar opcode dan operan (*decoding*).

### B. Segment Register (Pembentuk Alamat 16/32-bit)
- **CS (Code Segment)**: Menunjuk ke segmen memori yang memuat kode program yang sedang dieksekusi.
- **DS (Data Segment)**: Menunjuk ke segmen memori tempat variabel dan konstanta program disimpan.
- **SS (Stack Segment)**: Menunjuk ke segmen memori penampung operasi *stack* (PUSH, POP, Call subrutin).
- **ES (Extra Segment)**: Segmen memori cadangan, sering digunakan untuk manipulasi string bersama register CX.

### C. Pointer & Index Register
- **IP (Instruction Pointer)**: Pasangan segmen CS untuk menunjuk offset instruksi berikutnya `CS:IP`
- **SP (Stack Pointer)**: Menunjuk ke offset byte paling atas (*top of stack*) pada Stack Segment `SS:SP`
- **BP (Base Pointer)**: Digunakan untuk membaca parameter dan variabel lokal pada stack frame fungsi.
- **SI (Source Index)**: Menunjuk ke alamat indeks data asal dalam operasi array/string `DS:SI`
- **DI (Destination Index)**: Menunjuk ke alamat indeks tujuan dalam operasi array/string `ES:DI`

### D. Status / Flag Register (Tanda Kondisi Logika CPU)
Register khusus yang terdiri dari bit-bit status individual:
- **C (Carry Flag)**: Bernilai 1 jika operasi aritmatika menghasilkan simpanan (*carry-out*) atau pinjaman (*borrow*).
- **Z (Zero Flag)**: Bernilai 1 jika hasil operasi bernilai **tepat nol** (sangat penting untuk instruksi perulangan dan conditional jump `JZ` / `JNZ`).
- **S (Sign Flag)**: Bernilai 1 jika bit tertinggi hasil operasi bernilai 1 (menandakan bilangan negatif bertanda).
- **O (Overflow Flag)**: Bernilai 1 jika hasil operasi aritmatika melebihi batas kapasitas bit register yang ditentukan.
- **P (Parity Flag)**: Bernilai 1 jika jumlah bit 1 pada byte hasil adalah genap (*even parity*).
- **I (Interrupt Flag)**: 1 berarti CPU menerima interupsi dari luar (*enable*), 0 berarti interupsi diabaikan (*disable*).

---

## 3. Empat Tahap Siklus Instruksi (Fetch - Decode - Execute - Store)

Sebagaimana dipaparkan dalam video YouTube perkuliahan (*What Is Instruction Cycle? Learn Computer Science*):

![Siklus 4 Tahap CPU](/materials/arsikom/instruction-cycle-steps.png)

1. **Tahap 1: Fetch (Pengambilan)**
   - Nilai alamat pada **Program Counter (PC)** disalin ke **Memory Address Register (MAR)** via internal bus.
   - Control Unit mengirimkan sinyal kendali baca (*Memory Read Signal*) melalui Control Bus.
   - Memori RAM meletakkan instruksi pada Data Bus, lalu disalin ke **Memory Data Register (MDR)**.
   - Instruksi dipindahkan dari MDR ke **Instruction Register (IR)**.
   - Nilai PC diperbarui secara otomatis: `PC = PC + 1` (atau +4 byte) agar siap menunjuk instruksi selanjutnya.

2. **Tahap 2: Decode (Penerjemahan)**
   - Control Unit (CU) mengurai kode biner pada IR menjadi dua komponen:
     - **OPCODE (Operation Code)**: Menentukan jenis perintah yang akan dijalankan (misal: `ADD`, `SUB`, `MOV`, `LOAD`, `STORE`, `HLT`).
     - **OPERAND / Addressing Mode**: Menentukan lokasi data (apakah konstanta langsung, register tujuan, atau alamat memori).
   - Control Unit membangkitkan micro-operations dan sinyal kontrol untuk mengaktifkan sirkuit ALU atau register terkait.

3. **Tahap 3: Execute (Eksekusi)**
   - Komponen fungsional (misal ALU) melakukan komputasi aritmatika atau transfer data antar register sesuai arahan sinyal CU.
   - Contoh: ALU menjumlahkan isi Register `R1` dan `R2`.

4. **Tahap 4: Store / Write-back (Penyimpanan)**
   - Hasil perhitungan dari output register ALU disimpan kembali ke register tujuan (*destination register*) atau dituliskan kembali ke RAM via MAR & MDR.

---

## 4. Simulasi Eksekusi Mesin Konseptual & CPU Simulator

![Antarmuka CPU Simulator YASMIN](/materials/arsikom/cpu-simulator-gui.png)

Dalam perkuliahan Arsitektur Komputer (*P6 - Arsikom Rahmawan Bagus Trianto*), mahasiswa mempelajari software **CPU Simulator (CPU-OS Simulator v7.5.50 oleh Besim Mustafa, Edge Hill University)**:

![Simulasi Penjumlahan 5 + 8 pada CPU Simulator](/materials/arsikom/cpu-simulator-tambah.png)

### Skenario Program "Tambah" (Menghitung 5 + 8 pada Base Address 100)
Tujuan: Menghitung `5 + 8` menggunakan register `R01` dan `R02` pada memori awal `0100`.

1. **Daftar Kode Instruksi Assembly**:
   ```assembly
   PAdd   LAdd   Instruction      Penjelasan Operasional
   0100   0000   MOV #5, R01      ; Masukkan nilai konstan 5 ke Register R01
   0106   0006   MOV #8, R02      ; Masukkan nilai konstan 8 ke Register R02
   0112   0012   ADD R01, R02     ; Jumlahkan isi R01 ke R02 (R02 = 8 + 5 = 13)
   0117   0017   HLT              ; Hentikan eksekusi CPU (Halt)
   ```

2. **Tracing Perubahan Register Saat Step-by-Step**:
   - **Kondisi Awal**: `PC = 0100`, `R01 = 0`, `R02 = 0`, `IR = null`.
   - **Langkah 1**:
     - Fetch `0100` ➔ MAR = 0100, IR = `MOV #5, R01`. PC berubah menjadi `0106`.
     - Execute ➔ Nilai 5 diisikan ke **R01**. Sekarang `R01 = 5`.
   - **Langkah 2**:
     - Fetch `0106` ➔ MAR = 0106, IR = `MOV #8, R02`. PC berubah menjadi `0112`.
     - Execute ➔ Nilai 8 diisikan ke **R02**. Sekarang `R02 = 8`.
   - **Langkah 3**:
     - Fetch `0112` ➔ MAR = 0112, IR = `ADD R01, R02`. PC berubah menjadi `0117`.
     - Execute ➔ ALU mengambil isi `R01` (5) dan `R02` (8), melakukan penjumlahan `5 + 8 = 13`, dan menyimpan hasilnya ke register kedua (`R02`). Sekarang **R02 bernilai 13** (desimal) atau `D` (heksadesimal).
   - **Langkah 4**:
     - Fetch `0117` ➔ IR = `HLT`. CPU menghentikan siklus clock dan program selesai.
