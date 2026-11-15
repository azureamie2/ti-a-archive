---
id: exp_ketkom_02
subject_slug: ketkom
semester: 1
section: pre-uts
chapter_order: 2
topic_title: "Bab 2: Perakitan PC, POST, BIOS/UEFI, dan Boot Priority"
---

# Bab 2: Perakitan PC, POST, BIOS/UEFI, dan Boot Priority

> **Sumber materi:** Pertemuan 3 — IT Essentials 8.0 Chapter 3 (Advanced Computer Hardware), bagian 3.1 Boot the Computer dan BIOS/UEFI Configuration.
>
> **Cakupan kisi-kisi UTS:** Kisi 2 — menganalisis penyebab kegagalan POST serta memahami fungsi BIOS/UEFI dan Boot Priority.

## 1. Urutan Booting Komputer

Booting adalah rangkaian proses menyalakan komputer hingga sistem operasi siap digunakan. Urutan sederhananya:

1. **Daya masuk** dan power supply mengubah AC menjadi DC.
2. **CPU mulai bekerja** dan menjalankan firmware dari motherboard.
3. **POST (Power-On Self-Test)** memeriksa perangkat keras dasar.
4. **BIOS/UEFI membaca konfigurasi** dari CMOS atau penyimpanan firmware.
5. **Boot priority** menentukan perangkat mana yang dicari sistem operasinya.
6. **Bootloader** dari perangkat boot dijalankan.
7. **Sistem operasi** dimuat ke RAM.

Jika salah satu tahap gagal, komputer dapat menampilkan pesan error, mengeluarkan beep code, atau tidak menampilkan apa pun.

---

## 2. POST (Power-On Self-Test)

**POST** adalah pemeriksaan awal yang dilakukan firmware saat komputer dinyalakan. POST memeriksa komponen penting seperti CPU, RAM, keyboard, GPU, dan perangkat penyimpanan.

Tujuan POST:

- memastikan perangkat keras dasar dapat berkomunikasi;
- mendeteksi kerusakan atau komponen yang tidak terpasang;
- memberikan kode error bila ada masalah;
- menentukan apakah komputer siap melanjutkan proses boot.

### 2.1 Gejala Kegagalan POST

| Gejala | Kemungkinan Penyebab | Langkah Analisis |
| :--- | :--- | :--- |
| Tidak ada tampilan, fan berputar | RAM tidak terpasang, GPU bermasalah, kabel display lepas | Cek RAM, reseat GPU, cek kabel monitor |
| Beep code berulang | RAM, GPU, atau motherboard bermasalah | Cocokkan pola beep dengan dokumentasi motherboard |
| Layar mati total tanpa beep | Power supply, CPU, atau motherboard | Cek daya, kabel 24-pin, kabel CPU 4/8-pin |
| POST lama lalu mati | Memori atau pendinginan bermasalah | Cek RAM satu per satu, cek suhu |
| Muncul pesan "No bootable device" | Boot priority salah atau storage tidak terdeteksi | Cek kabel SATA/NVMe dan boot order |
| Waktu dan tanggal terus kembali salah | Baterai CMOS lemah | Ganti baterai CMOS |

### 2.2 Beep Code

Beep code adalah pola bunyi yang dihasilkan motherboard saat POST menemukan masalah. **Pola beep berbeda antarprodusen dan antarversi BIOS.** Karena itu:

- jangan menghafal satu pola untuk semua motherboard;
- baca dokumentasi motherboard atau situs produsen;
- catat jumlah beep panjang dan pendek;
- cek komponen yang sesuai dengan kode tersebut.

Contoh umum yang sering dipakai sebagai ilustrasi:

- satu beep pendek: POST normal pada banyak BIOS;
- beep berulang: masalah RAM atau GPU;
- tidak ada beep dan tidak ada tampilan: masalah daya atau motherboard.

Anggap contoh tersebut sebagai ilustrasi, bukan aturan universal.

### 2.3 Uji POST dengan Melepas RAM

Salah satu tips instalasi: lepaskan semua modul RAM lalu nyalakan komputer. Jika POST bekerja, motherboard biasanya mengeluarkan beep code khusus untuk kondisi tanpa RAM. Prosedur ini tidak merusak komputer dan membantu memastikan bahwa speaker atau mekanisme beep berfungsi.

Setelah pengujian, pasang kembali RAM dengan benar hingga klip pengunci berbunyi.

![Ilustrasi diagnostik POST dan beep code](/images/ketkom/post-diagnostics-beep-codes.png)

---

## 3. BIOS, CMOS, dan UEFI

### 3.1 BIOS

**BIOS (Basic Input/Output System)** adalah firmware pada motherboard yang menjadi jembatan komunikasi antara sistem operasi dan perangkat keras. BIOS membantu:

- menjalankan POST;
- mengidentifikasi drive yang tersedia dan yang bootable;
- mengatur konfigurasi memori;
- mengatur PCIe/PCI dan port SATA/USB;
- mengatur manajemen daya;
- menyediakan pengaturan dasar sebelum OS dimuat.

BIOS modern disimpan pada chip **EEPROM** yang dapat diperbarui tanpa mengganti chip secara fisik. Proses pembaruan disebut **flashing the BIOS**.

### 3.2 CMOS

**CMOS** adalah memori kecil yang menyimpan pengaturan BIOS, seperti waktu, tanggal, urutan boot, dan konfigurasi hardware. CMOS dijaga oleh baterai kecil di motherboard.

Jika baterai CMOS lemah atau habis:

- waktu dan tanggal komputer salah setelah dimatikan;
- pengaturan BIOS kembali ke default;
- boot priority bisa berubah;
- komputer dapat menampilkan pesan kesalahan CMOS.

Mengganti baterai CMOS biasanya menghilangkan pengaturan kustom, sehingga konfigurasi perlu diperiksa ulang.

![Baterai CMOS dan pengaturan BIOS](/images/ketkom/bios-cmos-battery-settings.png)

### 3.3 UEFI

**UEFI (Unified Extensible Firmware Interface)** adalah firmware modern pengganti BIOS legacy. UEFI menawarkan:

- dukungan sistem 32-bit dan 64-bit;
- dukungan drive boot yang lebih besar;
- antarmuka grafis yang lebih lengkap;
- **Secure Boot** untuk memastikan hanya OS tepercaya yang dijalankan;
- fitur keamanan dan diagnostik yang lebih baik.

**Secure Boot** membantu mencegah rootkit dan bootkit mengambil alih proses boot dengan memeriksa tanda tangan digital bootloader.

### 3.4 Perbandingan BIOS Legacy dan UEFI

| Aspek | BIOS Legacy | UEFI |
| :--- | :--- | :--- |
| Dukungan drive besar | Terbatas | Lebih baik |
| Antarmuka | Sederhana | Grafis dan lebih lengkap |
| Secure Boot | Umumnya tidak ada | Tersedia |
| Mode boot | Legacy/CSM | UEFI native |
| Dukungan 64-bit | Terbatas | Penuh |
| Keamanan firmware | Dasar | Lebih lengkap |

![Fitur firmware UEFI](/images/ketkom/uefi-firmware-features.png)

---

## 4. Boot Priority dan Boot Order

**Boot priority** adalah urutan perangkat yang dicari firmware untuk menemukan sistem operasi. Contoh urutan:

1. USB drive
2. SSD/NVMe
3. HDD
4. Network boot (PXE)
5. Optical drive

### 4.1 Mengapa Boot Priority Penting?

- Untuk **instalasi OS dari USB**, USB harus berada di atas drive internal.
- Untuk boot normal, SSD/HDD sistem operasi harus berada di atas USB agar tidak mencoba boot dari flash drive yang tidak bootable.
- Untuk **network boot**, PXE harus diaktifkan dan berada di urutan yang sesuai.
- Jika boot priority salah, komputer dapat menampilkan pesan "No bootable device", "Operating system not found", atau masuk ke jaringan PXE.

### 4.2 Skenario Ujian

**Kasus:** komputer memiliki SSD yang berisi Windows, tetapi setiap kali dinyalakan muncul pesan "No bootable device".

**Analisis:**

1. Cek apakah SSD terdeteksi di BIOS/UEFI.
2. Jika tidak terdeteksi, periksa kabel SATA/NVMe dan slot.
3. Jika terdeteksi, periksa boot priority: pastikan SSD berada di urutan pertama.
4. Pastikan mode boot sesuai (UEFI atau Legacy/CSM).
5. Jika OS dipasang dalam mode UEFI, jangan boot dalam mode Legacy tanpa konversi.
6. Jika perlu, perbaiki bootloader melalui media instalasi.

---

## 5. Keamanan BIOS/UEFI

Fitur keamanan yang sering tersedia:

| Fitur | Fungsi |
| :--- | :--- |
| BIOS/UEFI password | Membatasi akses ke pengaturan firmware |
| Drive encryption | Mengenkripsi isi drive agar data tidak mudah dibaca |
| LoJack | Membantu pemilik melacak, mengunci, atau menghapus perangkat |
| TPM | Chip penyimpan kunci enkripsi, sertifikat, dan data keamanan |
| Secure Boot | Hanya mengizinkan boot OS/bootloader tepercaya |
| MAC address filtering | Membatasi perangkat yang boleh terhubung ke jaringan |

**TPM (Trusted Platform Module)** bukan pengganti password. TPM menyimpan kunci kriptografi untuk fitur seperti BitLocker dan verifikasi integritas sistem.

![Fitur keamanan BIOS/UEFI dan TPM](/images/ketkom/bios-uefi-security-tpm.png)

---

## 6. Memperbarui Firmware

Pembaruan BIOS/UEFI dapat memperbaiki bug, meningkatkan kompatibilitas, dan menambah dukungan hardware. Prosedur aman:

1. Unduh file firmware hanya dari situs resmi produsen motherboard.
2. Baca catatan rilis dan instruksi produsen.
3. Pastikan model motherboard dan versi firmware sesuai.
4. Gunakan sumber daya listrik yang stabil, idealnya UPS.
5. Jangan mematikan komputer saat proses flashing berlangsung.
6. Setelah pembaruan, periksa versi firmware dan pengaturan boot.

**Risiko:** firmware yang salah atau proses yang terputus dapat membuat motherboard tidak dapat boot.

---

## 7. Alur Diagnosis Kegagalan Booting

Gunakan urutan berikut agar analisis sistematis:

1. **Daya:** apakah fan berputar, ada lampu indikator, dan kabel daya terpasang?
2. **Display:** apakah monitor menyala dan kabel display terhubung ke GPU yang benar?
3. **POST:** apakah ada beep code atau lampu diagnostik?
4. **RAM:** reseat atau uji satu modul pada satu waktu.
5. **GPU:** reseat GPU atau gunakan GPU terintegrasi jika tersedia.
6. **Storage:** apakah drive terdeteksi di BIOS/UEFI?
7. **Boot priority:** apakah drive sistem berada di urutan pertama?
8. **Mode boot:** apakah UEFI/Legacy sesuai dengan instalasi OS?
9. **OS:** apakah bootloader rusak atau perlu repair?

---

## 8. Ringkasan Cepat Kisi 2

| Pertanyaan Ujian | Jawaban Kunci |
| :--- | :--- |
| Apa itu POST? | Pemeriksaan hardware awal saat boot oleh BIOS/UEFI |
| Di mana pengaturan BIOS disimpan? | CMOS, dijaga baterai |
| Firmware modern dengan Secure Boot? | UEFI |
| Gejala baterai CMOS lemah? | Waktu/tanggal reset dan pengaturan hilang |
| Fungsi boot priority? | Menentukan perangkat yang dicari untuk boot |
| Mengapa muncul "No bootable device"? | Drive tidak terdeteksi atau urutan boot salah |
| Cara aman update BIOS? | File resmi produsen, daya stabil, jangan dimatikan saat flashing |
| Apa fungsi TPM? | Menyimpan kunci enkripsi dan mendukung keamanan hardware |

> **Kunci analisis:** bedakan masalah **POST** (hardware dasar), masalah **boot priority** (urutan perangkat), dan masalah **bootloader/OS** (sistem operasi). Gejala yang mirip bisa berasal dari lapisan yang berbeda.
