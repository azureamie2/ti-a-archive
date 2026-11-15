---
id: exp_ketkom_04
subject_slug: ketkom
semester: 1
section: pre-uts
chapter_order: 4
topic_title: "Bab 4: Simulasi Jaringan LAN di Cisco Packet Tracer"
---

# Bab 4: Simulasi Jaringan LAN di Cisco Packet Tracer

> **Sumber materi:** Pertemuan 6 — IT Essentials 8.0 Chapter 6 (Applied Networking), bagian IPv4 addressing, static addressing, NIC, ICMP, Packet Tracer, dan troubleshooting.
>
> **Cakupan kisi-kisi UTS:** Kisi 4 — membuat topologi LAN di Cisco Packet Tracer, mengonfigurasi IP statis, dan menguji konektivitas menggunakan Simple PDU (praktik).

## 1. Konsep LAN dan Topologi

**LAN (Local Area Network)** adalah jaringan yang mencakup area terbatas, seperti laboratorium, rumah, atau kantor. Pada praktikum, LAN biasanya dibangun dengan:

- **Switch** sebagai penghubung perangkat dalam satu jaringan lokal.
- **PC/laptop** sebagai host.
- **Router** sebagai gateway ke jaringan lain.
- **Kabel UTP straight-through** untuk menghubungkan PC ke switch dan switch ke router.

Topologi **star** paling umum: semua PC terhubung ke switch, dan switch terhubung ke router.

### 1.1 Peran Perangkat

| Perangkat | Fungsi |
| :--- | :--- |
| PC/laptop | Host yang mengirim dan menerima data |
| NIC | Antarmuka jaringan pada host |
| Switch | Meneruskan frame berdasarkan MAC address di LAN |
| Router | Menghubungkan jaringan berbeda dan menjadi default gateway |
| Access point | Menghubungkan client wireless ke jaringan |
| Modem | Menghubungkan jaringan lokal ke penyedia internet |

![Topologi LAN di Cisco Packet Tracer](/images/ketkom/packet-tracer-lan-configuration.png)

---

## 2. MAC Address dan IPv4 Address

### 2.1 MAC Address

**MAC address** adalah alamat fisik unik pada NIC. MAC address biasanya terdiri atas 48 bit dan ditulis dalam format heksadesimal, misalnya **00:1A:2B:3C:4D:5E**.

- MAC address tetap saat perangkat berpindah jaringan.
- MAC address digunakan pada komunikasi dalam LAN.
- Switch mempelajari MAC address untuk meneruskan frame.

### 2.2 IPv4 Address

IPv4 address terdiri atas 32 bit dan ditulis dalam empat oktet desimal, misalnya **192.168.1.10**. IPv4 address dibagi menjadi bagian **network** dan **host**.

**Subnet mask** menentukan batas network dan host. Contoh **255.255.255.0** berarti 24 bit pertama adalah network dan 8 bit terakhir adalah host.

### 2.3 Static vs Dynamic Addressing

| Aspek | Static | Dynamic (DHCP) |
| :--- | :--- | :--- |
| Pemberian IP | Dikonfigurasi manual | Diberikan DHCP server |
| Kelebihan | Stabil, mudah dilacak | Otomatis, mengurangi konflik |
| Kekurangan | Rawan salah ketik/konflik | Bergantung pada DHCP server |
| Penggunaan | Server, perangkat jaringan, praktikum | Klien umum, jaringan besar |

Informasi yang dibutuhkan untuk komunikasi ke jaringan lain:

- **IP address**;
- **subnet mask**;
- **default gateway**;
- **DNS server** (jika mengakses nama domain).

---

## 3. Skenario Praktikum LAN

Gunakan contoh jaringan berikut:

| Perangkat | IP Address | Subnet Mask | Default Gateway |
| :--- | :--- | :--- | :--- |
| Router | 192.168.1.1 | 255.255.255.0 | - |
| PC1 | 192.168.1.10 | 255.255.255.0 | 192.168.1.1 |
| PC2 | 192.168.1.11 | 255.255.255.0 | 192.168.1.1 |
| Switch | - | - | - |

PC1 dan PC2 berada di jaringan **192.168.1.0/24**. Karena berada di subnet yang sama, keduanya dapat berkomunikasi langsung melalui switch tanpa melewati router. Default gateway tetap diisi agar komunikasi ke jaringan lain dapat dilakukan.

### 3.1 Langkah Membangun Topologi

1. Buka Cisco Packet Tracer.
2. Tambahkan **switch** ke workspace.
3. Tambahkan dua atau lebih **PC**.
4. Hubungkan PC ke switch menggunakan kabel **straight-through**.
5. Hubungkan switch ke router jika akan menguji gateway.
6. Nyalakan perangkat dan tunggu lampu link menyala hijau.
7. Klik PC, buka **Desktop** lalu **IP Configuration**.
8. Isi IP address, subnet mask, dan default gateway.
9. Ulangi untuk PC lain dengan IP berbeda dalam subnet yang sama.
10. Uji konektivitas.

### 3.2 Konfigurasi IP Statis di Packet Tracer

Contoh untuk PC1:

- IP Address: **192.168.1.10**
- Subnet Mask: **255.255.255.0**
- Default Gateway: **192.168.1.1**

Contoh untuk PC2:

- IP Address: **192.168.1.11**
- Subnet Mask: **255.255.255.0**
- Default Gateway: **192.168.1.1**

**Aturan penting:** dua perangkat dalam subnet yang sama tidak boleh memakai IP yang sama. IP harus berada dalam rentang host yang valid dan tidak memakai alamat network atau broadcast.

Untuk 192.168.1.0/24:

- network: 192.168.1.0;
- host valid: 192.168.1.1 sampai 192.168.1.254;
- broadcast: 192.168.1.255.

---

## 4. Menguji Konektivitas

### 4.1 Ping dan ICMP

**ICMP (Internet Control Message Protocol)** digunakan untuk mengirim pesan kontrol dan error, serta menguji konektivitas. Perintah **ping** memakai ICMP Echo Request dan Echo Reply.

Langkah uji dari PC1:

1. Buka **Desktop** lalu **Command Prompt**.
2. Jalankan **ipconfig** untuk memeriksa konfigurasi IP.
3. Ping PC2:

    ping 192.168.1.11

4. Ping gateway:

    ping 192.168.1.1

5. Amati balasan. Balasan berhasil menunjukkan konektivitas pada lapisan IP.

### 4.2 Simple PDU

**Simple PDU** di Packet Tracer mengirim paket uji dari source ke destination. Langkahnya:

1. Pastikan mode **Realtime** aktif.
2. Klik ikon **Add Simple PDU** (amplop).
3. Klik perangkat sumber.
4. Klik perangkat tujuan.
5. Lihat hasil di panel PDU List atau jendela simulasi.
6. Status **Successful** berarti paket berhasil mencapai tujuan.
7. Jika gagal, periksa lampu link, IP, subnet, gateway, dan perangkat yang dituju.

**Simple PDU bukan pengganti analisis.** Status gagal hanya memberi tahu bahwa paket tidak sampai; kita tetap harus mencari penyebabnya.

### 4.3 Perbedaan Ping dan PDU

| Aspek | Ping | Simple PDU |
| :--- | :--- | :--- |
| Lokasi | Command Prompt host | Toolbar Packet Tracer |
| Protokol | ICMP | ICMP untuk PDU sederhana |
| Fungsi | Menguji konektivitas dari host | Memvisualisasikan jalur paket di simulasi |
| Hasil | Reply/timeout | Successful/Failed dan detail jalur |

---

## 5. Troubleshooting LAN

| Gejala | Kemungkinan Penyebab | Solusi |
| :--- | :--- | :--- |
| Lampu link tidak menyala | Kabel salah, port mati, perangkat belum menyala | Cek kabel straight-through, ganti port, nyalakan perangkat |
| Ping gagal ke PC lain | IP berbeda subnet, IP konflik, NIC mati | Periksa IP, subnet mask, dan status NIC |
| Ping gateway gagal | Gateway salah atau router mati | Perbaiki default gateway dan cek router |
| PDU gagal padahal ping berhasil | PDU diarahkan ke perangkat yang salah atau mode simulasi | Periksa source/destination dan jalankan ulang |
| IP konflik | Dua host memakai IP sama | Berikan IP unik |
| Tidak bisa ping nama domain | DNS belum dikonfigurasi | Isi DNS server atau gunakan IP |
| Koneksi ke jaringan lain gagal | Gateway/routing salah | Cek gateway, interface router, dan routing |

### 5.1 Analisis Skenario

**Kasus:** PC1 192.168.1.10/24 dan PC2 192.168.2.11/24 dihubungkan ke switch yang sama, tetapi ping gagal.

**Analisis:** keduanya berada di subnet berbeda. Switch tidak merutekan trafik antar-subnet. Diperlukan router dengan dua interface atau konfigurasi gateway yang benar. Jika tetap ingin satu subnet, ubah IP PC2 menjadi 192.168.1.11/24.

**Kasus:** PC1 dan PC2 berada di subnet yang sama dan ping berhasil, tetapi ping ke 8.8.8.8 gagal.

**Analisis:** konektivitas lokal baik, tetapi gateway atau jalur internet bermasalah. Periksa default gateway, interface router, dan koneksi WAN.

---

## 6. Template Jawaban Praktik Kisi 4

Saat diminta membuat topologi LAN dan menuliskan hasil, gunakan sistematika berikut:

1. **Tujuan:** membuat LAN dengan switch dan dua host.
2. **Topologi:** PC1 dan PC2 terhubung ke switch; switch ke router.
3. **Pengalamatan:** tuliskan tabel IP, subnet mask, dan gateway.
4. **Langkah konfigurasi:** jelaskan menu IP Configuration dan nilai yang diisi.
5. **Pengujian:** tampilkan hasil ping dan Simple PDU.
6. **Analisis:** jelaskan mengapa berhasil atau gagal.
7. **Kesimpulan:** LAN berfungsi jika IP dalam subnet yang sama, kabel benar, dan gateway sesuai.

---

## 7. Ringkasan Cepat Kisi 4

| Pertanyaan Ujian | Jawaban Kunci |
| :--- | :--- |
| Fungsi switch di LAN? | Menghubungkan host dan meneruskan frame berdasarkan MAC |
| Fungsi default gateway? | Pintu keluar ke jaringan lain |
| Fungsi subnet mask? | Menentukan network dan host |
| Alat uji konektivitas di Packet Tracer? | Simple PDU |
| Perintah cek IP di Windows? | ipconfig |
| Protokol ping? | ICMP |
| Kabel PC ke switch? | Straight-through |
| Penyebab ping gagal dalam satu switch? | Beda subnet, IP konflik, atau kabel/port bermasalah |

> **Kunci analisis:** periksa dari lapisan bawah ke atas: kabel/link, NIC, IP/subnet, gateway, lalu routing. Jangan langsung menyalahkan Packet Tracer sebelum memeriksa konfigurasi.
