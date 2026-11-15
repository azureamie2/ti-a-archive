---
id: exp_arsikom_kisi1
subject_slug: arsikom
semester: 1
section: pre-uts
chapter_order: 1
topic_title: "Kisi-Kisi 1: Perbedaan Arsitektur Komputer vs Organisasi Komputer & Studi Kasus Desain"
---

# Kisi-Kisi 1: Perbedaan Arsitektur Komputer vs Organisasi Komputer

![Kisi-Kisi Resmi UTS Arsitektur Komputer](/materials/arsikom/kisi-kisi.png)

## 1. Definisi Fundamental & Esensi Filosofis

Dalam dunia komputasi, dua istilah yang sering tertukar namun memiliki batasan ranah (*scope*) yang sangat tegas adalah **Arsitektur Komputer** (*Computer Architecture*) dan **Organisasi Komputer** (*Computer Organization*).

> **Kunci Pemahaman Pak Bagas:**
> - **Arsitektur Komputer** menjawab pertanyaan: *"APA yang bisa dilakukan oleh sistem komputer?"* (*What the system does - Functional specification*).
> - **Organisasi Komputer** menjawab pertanyaan: *"BAGAIMANA sistem mengimplementasikan fungsi tersebut secara fisik?"* (*How the system does it - Physical implementation*).

---

## 2. Analogi Perancangan Mobil (Pedal Gas vs Mesin Fisik)

Buku acuan (*Nugraha, Anggara T. 2025. Organisasi dan Arsitektur Komputer*) dan bahan ajar perkuliahan menguraikan analogi mobil secara gamblang:

| Parameter Komparasi | Arsitektur Komputer (Sudut Pandang Pengemudi/Programmer) | Organisasi Komputer (Sudut Pandang Teknisi/Insinyur Pabrik) |
| :--- | :--- | :--- |
| **Konsep Desain** | Rancangan abstrak dan fungsionalitas tanpa peduli detail fisik internal. | Rancangan fisik, struktur mekanikal, dan interkoneksi komponen nyata. |
| **Analogi Kemudi Mobil** | Adanya pedal gas, pedal rem, setir kemudi, dan tuas persneling yang bertindak sebagai antarmuka (*interface*). Pengemudi tahu jika pedal gas ditekan, mobil bergerak maju. | Bagaimana kabel pedal gas menarik throttle valve, injektor menyemprotkan bensin, rasio kompresi silinder, dan bagaimana transmisi girbox berputar. |
| **Pilihan Mesin** | Kapasitas daya kuda (*horsepower*) dan volume tangki yang tersedia bagi pengguna. | Apakah mobil memakai mesin bensin 4-silinder hemat bahan bakar, mesin V8 twin-turbo balap, atau motor listrik baterai. Fungsionalitas menyetir tetap sama, namun performa, efisiensi termal, dan biaya produksinya berbeda drastis. |
| **Konfigurasi Fisik** | Spesifikasi kursi, bagasi, dan tata letak dashboard. | Penempatan radiator, filter udara, sirkulasi pendingin, dan kabel harness di balik kap mesin. |

---

## 3. Matriks Perbandingan Komprehensif

| Karakteristik | Arsitektur Komputer (*Architecture*) | Organisasi Komputer (*Organization*) |
| :--- | :--- | :--- |
| **Fokus Pertanyaan** | *What to do?* (Atribut yang berdampak langsung pada eksekusi logis program). | *How to do it?* (Realisasi operasional perangkat keras dan sinyal interkoneksi). |
| **Visibilitas bagi Programmer** | **Terlihat langsung (*visible*)** oleh pembuat program bahasa mesin / assembly / compiler. | **Transparan / Tersembunyi (*invisible*)** bagi programmer aplikasi umum. |
| **Atribut & Komponen Kunci** | 1. Set Instruksi (*Instruction Set Architecture / ISA*)<br>2. Format data dan ukuran representasi bilangan<br>3. Mode pengalamatan memori (*Addressing Modes*)<br>4. Jumlah dan register yang dapat diakses programmer (*General Purpose Registers*)<br>5. Mekanisme I/O logis | 1. Teknologi perangkat keras (Semikonduktor, transistor, CMOS)<br>2. Sinyal kontrol (*Control signals*) dan clocking timing<br>3. Antarmuka perangkat (*Interface hardware*) dan lebar bus fisik<br>4. Hirarki memori fisik (SRAM untuk Cache L1/L2/L3, DRAM untuk RAM)<br>5. Teknik pipelining eksekusi (3-stage, 5-stage, out-of-order execution) |
| **Stabilitas & Siklus Perubahan** | **Sangat stabil dan bertahan lama.** Contoh: Arsitektur x86 telah bertahan puluhan tahun agar kompatibel mundur (*backward compatible*). | **Sangat cepat berevolusi.** Generasi CPU baru (Intel Generasi 12, 13, 14 atau AMD Zen 3, Zen 4) mengubah susunan cache, litografi transistor (7nm ke 4nm), dan jumlah core tanpa mengubah ISA x86 dasarnya. |

---

## 4. Bedah Studi Kasus Nyata Perkuliahan

Dalam ujian UTS, mahasiswa diuji kemampuannya mengelompokkan spesifikasi perangkat ke dalam kotak **Arsitektur** atau **Organisasi**:

### Studi Kasus A: Sistem Kasir Minimarket (Point-of-Sale / POS)
- **Tuntutan Kebutuhan**: Memproses transaksi cepat, terhubung barcode scanner & printer thermal struk, hemat daya listrik, pendinginan pasif, dan ruang ringkas.
- **Tinjauan Arsitektur**:
  - Pemilihan prosesor berbasis **ARM Cortex-A** (karena arsitektur hemat daya).
  - Mengadopsi set instruksi **RISC (Reduced Instruction Set Computer)** yang sederhana dan efisien untuk instruksi dasar kasir.
  - Dukungan memori hingga 4 GB RAM dan mode operasi multitasking (aplikasi POS kasir + sinkronisasi database stok).
- **Tinjauan Organisasi**:
  - Penerapan clock speed 1.8 GHz dengan pipeline instruksi 5 tahap.
  - Implementasi 16 register fisik internal CPU.
  - Cache memori L1 32 KB dan L2 256 KB untuk mempercepat akses perhitungan kasir.
  - Buffer I/O khusus pada port USB/Serial agar pembacaan barcode scanner tidak terputus (*no delay*).
  - Manajemen daya dengan sleep mode otomatis saat kasir tidak melayani pelanggan.

### Studi Kasus B: Workstation Desain Grafis & Rendering 3D
- **Tuntutan Kebutuhan**: Menjalankan Adobe Photoshop, Blender, rendering video 4K, dan grafis multi-layer tanpa lag.
- **Tinjauan Arsitektur**:
  - Arsitektur prosesor **x86_64 multicore** (Intel Core i9 atau AMD Ryzen 9).
  - Set instruksi wajib mendukung ekstensi multimedia vektor: **SIMD, AVX (Advanced Vector Extensions), dan FMA** untuk percepatan kalkulasi matriks 3D.
  - Dukungan memori addressing 64-bit hingga 128 GB RAM dan dukungan kartu grafis diskrit (GPU).
- **Tinjauan Organisasi**:
  - Desain 12 core / 24 thread dengan clock dinamis 4.2 GHz.
  - Cache L3 besar sebesar 32 MB untuk menampung tekstur gambar yang sedang aktif.
  - Interkoneksi bus data berkecepatan tinggi **PCIe 4.0 x16** untuk slot GPU dan NVMe SSD.
  - Arsitektur memori Quad-channel DDR5 untuk bandwidth transfer data masif.
