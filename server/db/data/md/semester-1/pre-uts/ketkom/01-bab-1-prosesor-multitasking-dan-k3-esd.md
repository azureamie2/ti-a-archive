---
id: exp_ketkom_01
subject_slug: ketkom
semester: 1
section: pre-uts
chapter_order: 1
topic_title: "Bab 1: Prosesor, Multitasking, dan K3/ESD"
---

# Bab 1: Prosesor, Multitasking, dan K3/ESD

> **Sumber materi:** Pertemuan 2 — IT Essentials 8.0 Chapter 1 (Personal Computer Hardware) dan Pertemuan 3 — Advanced Computer Hardware.
>
> **Cakupan kisi-kisi UTS:** Kisi 1 — menganalisis spesifikasi prosesor untuk multitasking serta prosedur K3 dan pencegahan Electrostatic Discharge.

## 1. Kedudukan CPU dalam Sistem Komputer

**Central Processing Unit (CPU)** adalah unit yang bertanggung jawab menafsirkan dan mengeksekusi instruksi program. CPU menerima instruksi dari memori, melakukan operasi aritmetika dan logika, lalu mengirim hasilnya kembali ke memori atau perangkat lain.

CPU bukan sekadar "otak" komputer. Kinerjanya ditentukan oleh kombinasi:

- jumlah inti dan thread;
- kecepatan clock;
- ukuran dan level cache;
- lebar bus data;
- dukungan instruksi khusus;
- jumlah dan kecepatan RAM;
- kemampuan pendinginan.

### 1.1 Socket CPU: PGA dan LGA

Socket adalah antarmuka fisik antara prosesor dan motherboard. Dua arsitektur yang sering diuji adalah **PGA** dan **LGA**.

| Aspek | PGA (Pin Grid Array) | LGA (Land Grid Array) |
| :--- | :--- | :--- |
| Letak pin | Pin berada di bagian bawah prosesor | Pin berada di socket motherboard |
| Bentuk prosesor | Memiliki banyak pin | Memiliki land/pad datar |
| Risiko kerusakan | Pin prosesor mudah bengkok | Pin socket mudah bengkok |
| Perawatan | Prosesor harus dipasang hati-hati | Socket harus ditutup saat tidak dipakai |
| Contoh | Prosesor AMD generasi lama | Banyak prosesor Intel modern |

**Kalimat kunci untuk ujian:** pada PGA pin ada di prosesor; pada LGA pin ada di socket.

![Perbandingan arsitektur socket PGA dan LGA](/images/ketkom/cpu-architecture-pga-lga.png)

### 1.2 Core, Thread, dan Multitasking

**Core** adalah inti pemrosesan fisik di dalam CPU. Satu CPU dapat memiliki dua atau lebih core (*multicore*). Setiap core mampu menjalankan instruksi secara mandiri.

**Thread** adalah alur instruksi yang lebih kecil di dalam sebuah proses. Sistem operasi membagi program menjadi thread agar beberapa pekerjaan dapat berjalan secara bergantian atau bersamaan.

| Istilah | Makna | Analogi |
| :--- | :--- | :--- |
| Core | Inti fisik pemroses | Jumlah kasir |
| Thread | Alur instruksi yang dijadwalkan | Jumlah antrean yang dilayani |
| Multitasking | Sistem operasi menjalankan banyak tugas dengan pembagian waktu | Satu kasir melayani beberapa antrean bergantian |
| Multithreading | Satu program dipecah menjadi beberapa thread | Satu pekerjaan dibagi ke beberapa antrean |
| Hyper-Threading | Teknologi Intel yang membuat satu core tampak seperti dua logical processor | Satu kasir dengan dua meja layanan |

**Multitasking** adalah kemampuan sistem operasi untuk menangani banyak proses dalam waktu yang tampak bersamaan. CPU dengan banyak core dan thread lebih baik menangani banyak proses berat, tetapi **RAM juga harus cukup**. Jika RAM habis, sistem akan melakukan paging ke disk sehingga terasa lambat walaupun CPU kuat.

**Multithreading** berbeda dari multitasking. Multitasking berfokus pada banyak proses dari sistem operasi; multithreading berfokus pada banyak alur eksekusi, baik di dalam satu proses maupun melalui beberapa core.

### 1.3 Clock Speed, Overclocking, dan Throttling

**Clock speed** adalah jumlah siklus per detik, diukur dalam **MHz** atau **GHz**. Clock yang lebih tinggi dapat meningkatkan kecepatan, tetapi tidak otomatis membuat CPU lebih cepat untuk semua beban kerja. Arsitektur, cache, jumlah core, dan efisiensi instruksi juga menentukan.

- **Overclocking:** menjalankan CPU di atas spesifikasi resmi. Risikonya panas berlebih, ketidakstabilan, dan kerusakan.
- **CPU throttling:** menurunkan kecepatan CPU untuk menghemat daya atau mengurangi panas.
- **Virtualization:** dukungan hardware agar satu CPU dapat menjalankan beberapa sistem operasi virtual secara paralel.

### 1.4 Cache: Memori Tercepat di Dekat CPU

Cache adalah memori SRAM berkecepatan tinggi yang menyimpan data dan instruksi yang baru atau sering dipakai CPU. Cache mengurangi waktu tunggu CPU saat mengambil data dari RAM.

| Level | Posisi | Ukuran relatif | Kecepatan | Fungsi |
| :--- | :--- | :--- | :--- | :--- |
| L1 | Di dalam core CPU | Paling kecil | Paling cepat | Data dan instruksi yang paling sering dipakai |
| L2 | Di dalam CPU/package | Lebih besar dari L1 | Lebih lambat dari L1 | Cache per core atau per package |
| L3 | Di dalam CPU, sering dipakai bersama | Paling besar | Lebih lambat dari L2 | Cache bersama antar-core pada CPU kelas atas |

**Urutan kecepatan memori dari cepat ke lambat:** register CPU, L1, L2, L3, RAM, SSD, HDD.

**Kesalahan umum:** menganggap cache adalah RAM. Cache adalah memori internal CPU yang sangat cepat dan kecil; RAM adalah memori kerja utama yang lebih besar tetapi lebih lambat.

![Hierarki cache CPU](/images/ketkom/cpu-cache-hierarchy.png)

### 1.5 RISC, CISC, dan GPU Terintegrasi

- **RISC (Reduced Instruction Set Computer):** set instruksi lebih kecil dan sederhana, dirancang dieksekusi cepat.
- **CISC (Complex Instruction Set Computer):** set instruksi lebih banyak dan kompleks, sering membutuhkan langkah lebih sedikit per operasi.
- **Integrated GPU:** GPU yang menyatu dengan CPU dan memakai RAM sistem; hemat biaya dan panas, tetapi kurang cocok untuk beban grafis berat.
- **Dedicated GPU:** chip grafis terpisah dengan VRAM sendiri; lebih kuat untuk rendering, gaming, dan komputasi grafis berat.

### 1.6 Memilih Prosesor untuk Multitasking

Untuk beban multitasking seperti membuka banyak tab browser, virtual machine, editing, dan aplikasi Office secara bersamaan, prioritas spesifikasi adalah:

1. **Jumlah core dan thread** yang memadai.
2. **RAM** yang cukup, misalnya 16 GB atau lebih untuk beban berat.
3. **Cache L3** yang lebih besar.
4. **Clock speed** yang seimbang dengan jumlah core.
5. **Pendinginan** yang memadai agar tidak throttling.
6. **Dukungan virtualisasi** jika memakai VM.

CPU dengan 8 core/16 thread umumnya lebih baik untuk multitasking berat daripada CPU 4 core/4 thread pada kelas yang sama. Namun CPU 4 core dengan arsitektur baru dan cache besar bisa mengalahkan CPU lama 8 core pada beban tertentu. Karena itu, analisis harus melihat kombinasi spesifikasi, bukan hanya angka core.

---

## 2. K3 dan Pencegahan ESD

### 2.1 Mengapa K3 Penting?

K3 (Keselamatan dan Kesehatan Kerja) dalam perakitan komputer mencakup keselamatan diri, perangkat, dan lingkungan kerja. Risiko utama:

- sengatan listrik dari power supply atau perangkat bervoltase tinggi;
- kerusakan komponen akibat **Electrostatic Discharge (ESD)**;
- luka akibat ujung logam, obeng, atau kabel;
- kebakaran akibat korsleting atau power supply berkualitas buruk;
- kerusakan data akibat prosedur mematikan daya yang salah.

### 2.2 Electrostatic Discharge (ESD)

**ESD** terjadi ketika muatan listrik statis berpindah antara dua permukaan yang berbeda muatan. Pada manusia, ESD baru terasa di kulit sekitar **3.000 volt**. Namun komponen elektronik dapat rusak pada tegangan yang jauh lebih rendah daripada ambang sensasi manusia.

ESD dapat menyebabkan:

- kerusakan langsung sehingga komponen mati total;
- kerusakan laten yang baru muncul setelah beberapa waktu;
- error intermiten yang sulit didiagnosis;
- kerusakan pada chip, RAM, GPU, atau motherboard.

**Sumber ESD di ruang praktik:** karpet sintetis, pakaian wol, sepatu karet, kursi plastik, kemasan styrofoam, dan gesekan saat membuka kemasan.

![Prosedur keselamatan listrik dan ESD](/images/ketkom/k3-esd-safety-procedures.png)

### 2.3 Prosedur Pencegahan ESD

Gunakan prosedur berikut sebelum dan saat menyentuh komponen:

1. **Matikan komputer dan cabut kabel daya** sebelum membuka casing.
2. Simpan komponen di **antistatic bag** sampai siap dipasang.
3. Pakai **antistatic wrist strap** yang terhubung ke grounding yang benar.
4. Gunakan **grounded mat** di meja kerja dan **grounded floor mat** jika tersedia.
5. Sentuh bagian logam casing yang tidak dicat untuk menyeimbangkan muatan sebelum menyentuh komponen.
6. Pegang kartu atau RAM pada tepi, jangan menyentuh chip, pin, atau sirkuit.
7. Hindari bekerja di atas karpet, sofa, atau permukaan yang menghasilkan listrik statis.
8. Jangan memasang atau melepas komponen saat komputer masih tersambung ke listrik.
9. Jangan memakai gelang logam, jam tangan, atau perhiasan yang dapat menghubungkan arus.
10. Pastikan tangan kering dan area kerja berventilasi baik.

**Catatan penting:** antistatic wrist strap harus memiliki resistansi pengaman dan terhubung ke grounding yang benar. Gelang yang hanya diikat tanpa grounding tidak memberi perlindungan maksimal.

### 2.4 Keselamatan Listrik

- Power supply mengubah AC menjadi DC dengan tegangan 3,3 V, 5 V, dan 12 V untuk komponen internal.
- Bagian dalam power supply dan beberapa printer dapat menyimpan tegangan tinggi walaupun perangkat sudah dimatikan.
- Jangan membuka power supply tanpa pelatihan dan alat yang sesuai.
- Gunakan kabel daya yang sesuai spesifikasi; jangan menukar adaptor AC laptop sembarangan.
- Hindari menyalakan perangkat jika ada bau terbakar, kabel terkelupas, atau percikan.
- Gunakan pemutus arus, stabilizer, atau UPS sesuai kebutuhan.
- Jangan menutup ventilasi casing dan pastikan aliran udara baik.

### 2.5 Alur Kerja Aman Saat Merakit

1. Siapkan meja bersih dan area kerja yang cukup.
2. Pakai gelang antistatik dan grounded mat.
3. Cabut daya dan tekan tombol power beberapa detik untuk mengosongkan sisa daya.
4. Buka casing sesuai prosedur.
5. Pasang komponen satu per satu: CPU, heatsink, RAM, storage, kartu ekspansi, lalu kabel.
6. Periksa kembali pemasangan sebelum menyalakan.
7. Nyalakan tanpa casing terlebih dahulu jika aman, lalu cek POST dan suhu.
8. Matikan dan cabut daya sebelum memasang atau melepas komponen lagi.

---

## 3. Ringkasan Cepat Kisi 1

| Pertanyaan Ujian | Jawaban Kunci |
| :--- | :--- |
| Socket dengan pin di prosesor? | PGA |
| Socket dengan pin di motherboard? | LGA |
| Teknologi satu core tampak dua processor? | Hyper-Threading |
| Memori tercepat dekat CPU? | Cache L1 |
| Banyak core untuk multitasking? | Multicore processor |
| Ambang ESD yang terasa di manusia? | Sekitar 3.000 volt |
| Alat pencegah ESD saat memegang komponen? | Antistatic wrist strap dan antistatic bag |
| Perbedaan core dan thread? | Core adalah inti fisik; thread adalah alur instruksi yang dijadwalkan |

> **Kunci analisis:** untuk soal multitasking, jangan hanya memilih angka clock tertinggi. Pilih prosesor dengan core/thread memadai, cache besar, RAM cukup, dan pendinginan yang baik. Untuk soal K3, prioritaskan tindakan yang memutus daya dan menetralkan listrik statis sebelum menyentuh komponen.
