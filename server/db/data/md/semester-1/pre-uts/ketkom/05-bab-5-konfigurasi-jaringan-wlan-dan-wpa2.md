---
id: exp_ketkom_05
subject_slug: ketkom
semester: 1
section: pre-uts
chapter_order: 5
topic_title: "Bab 5: Konfigurasi Jaringan WLAN dan WPA2"
---

# Bab 5: Konfigurasi Jaringan WLAN dan WPA2

> **Sumber materi:** Pertemuan 6 — IT Essentials 8.0 Chapter 6 (Applied Networking) dan Jobsheet Pertemuan 7 — Membangun Jaringan WLAN Dasar.
>
> **Cakupan kisi-kisi UTS:** Kisi 5 — mengonfigurasi wireless router dengan SSID dan keamanan WPA2 serta menghubungkan laptop ke jaringan nirkabel (praktik).

## 1. Konsep WLAN

**WLAN (Wireless Local Area Network)** adalah jaringan lokal yang menggunakan media gelombang radio, bukan kabel. Client berkomunikasi dengan **Access Point (AP)** atau **home router** yang memancarkan sinyal wireless.

Komponen dasar WLAN:

- **Wireless client**: laptop, ponsel, atau perangkat dengan NIC wireless.
- **Access Point/Home Router**: memancarkan SSID dan menghubungkan client ke jaringan.
- **SSID**: nama jaringan wireless.
- **Password/PSK**: kunci akses jaringan.
- **Gateway**: alamat router yang menjadi pintu keluar jaringan.

Topologi praktikum:

    Home Router
       /   |     Laptop0 Laptop1 Laptop2

Semua laptop terhubung secara wireless ke home router.

---

## 2. Istilah Penting dalam WLAN

| Istilah | Penjelasan |
| :--- | :--- |
| SSID | Nama jaringan yang terlihat saat client memindai Wi-Fi |
| BSSID | Identitas AP, biasanya berupa MAC address AP |
| WPA2-Personal/PSK | Keamanan wireless dengan satu password bersama |
| WPA2-Enterprise | Keamanan dengan autentikasi server, bukan PSK |
| Passphrase | Password jaringan wireless |
| Channel | Kanal frekuensi yang dipakai AP |
| DHCP | Pemberian IP otomatis kepada client |
| Static IP | IP yang diisi manual pada client |
| Gateway | Alamat router untuk keluar dari jaringan lokal |

### 2.1 SSID

**SSID** adalah nama jaringan wireless. Saat pengguna membuka daftar Wi-Fi, SSID akan muncul sebagai jaringan yang tersedia.

- SSID bersifat **case-sensitive** pada beberapa konfigurasi. **KETKOM-07** berbeda dengan **ketkom-07**.
- Menyembunyikan SSID bukan pengganti keamanan; client yang mengetahui nama jaringan tetap dapat mencoba terhubung.
- SSID yang sama dapat dipakai oleh beberapa AP untuk membentuk jaringan yang lebih luas, tetapi konfigurasi roaming dan keamanan harus tepat.

### 2.2 Access Point/Home Router

Access point/home router berfungsi:

- memancarkan sinyal wireless;
- mengelola client yang terhubung;
- meneruskan trafik antara client wireless dan jaringan kabel;
- memberikan alamat IP melalui DHCP atau menerima IP statis;
- menjadi gateway ke jaringan lain.

Pada perangkat home router, konfigurasi wireless biasanya tersedia melalui GUI web.

---

## 3. WPA2-PSK

**WPA2-Personal** atau **WPA2-PSK (Pre-Shared Key)** adalah metode keamanan wireless yang menggunakan satu password bersama. Client yang mengetahui passphrase dapat terhubung ke jaringan.

WPA2 menggunakan enkripsi **AES** yang jauh lebih kuat daripada WEP. WEP sudah usang dan mudah dibobol.

| Mode Keamanan | Karakter | Catatan |
| :--- | :--- | :--- |
| Open | Tanpa password | Tidak aman |
| WEP | Kunci statis lama | Mudah dibobol, jangan dipakai |
| WPA | TKIP | Legacy, lebih lemah dari WPA2 |
| WPA2-Personal | AES + PSK | Standar praktikum dan rumah |
| WPA2-Enterprise | AES + server autentikasi | Untuk organisasi |
| WPA3 | Enkripsi modern | Lebih baru, belum selalu tersedia |

**Passphrase** sebaiknya panjang, sulit ditebak, dan tidak memakai kata umum. Untuk praktikum, gunakan nilai yang ditentukan jobsheet.

---

## 4. Konfigurasi WLAN di Cisco Packet Tracer

### 4.1 Menambahkan Perangkat

1. Buka Cisco Packet Tracer.
2. Pilih **Network Devices** dan tambahkan **Home Router**.
3. Pilih **End Devices** dan tambahkan **Laptop0**, **Laptop1**, dan **Laptop2**.
4. Susun laptop di sekitar home router.

### 4.2 Mengubah SSID

1. Klik **Home Router**.
2. Buka tab konfigurasi wireless/GUI.
3. Cari parameter **SSID**.
4. Ubah SSID menjadi **KETKOM-07**.
5. Simpan/terapkan konfigurasi.

Pastikan penulisan SSID sama persis, termasuk huruf besar, angka, dan tanda hubung.

### 4.3 Mengaktifkan WPA2-PSK

1. Pada konfigurasi wireless, cari **Security Mode**.
2. Pilih **WPA2-Personal** atau **WPA2-PSK** sesuai tampilan perangkat.
3. Cari **Passphrase/Pre-Shared Key**.
4. Masukkan **Keterampilan2026**.
5. Simpan konfigurasi.

### 4.4 Menghubungkan Laptop ke WLAN

1. Klik **Laptop0**.
2. Buka tab **Desktop**.
3. Jalankan aplikasi **PC Wireless**.
4. Pindai jaringan yang tersedia.
5. Pilih SSID **KETKOM-07**.
6. Klik **Connect**.
7. Masukkan password **Keterampilan2026** jika diminta.
8. Ulangi untuk Laptop1 dan Laptop2.

Status yang diharapkan:

- Laptop0: Connected
- Laptop1: Connected
- Laptop2: Connected

### 4.5 Konfigurasi IP Client

Setelah terhubung, buka **Desktop** lalu **IP Configuration** pada setiap laptop.

| Perangkat | IP Address | Subnet Mask | Default Gateway |
| :--- | :--- | :--- | :--- |
| Laptop0 | 192.168.30.10 | 255.255.255.0 | 192.168.30.1 |
| Laptop1 | 192.168.30.11 | 255.255.255.0 | 192.168.30.1 |
| Laptop2 | 192.168.30.12 | 255.255.255.0 | 192.168.30.1 |

Gateway **192.168.30.1** adalah alamat home router pada skenario praktikum.

### 4.6 Menguji Koneksi

Dari Laptop0:

1. Buka **Desktop** lalu **Command Prompt**.
2. Ping Laptop1:

    ping 192.168.30.11

3. Ping Laptop2:

    ping 192.168.30.12

4. Ping gateway:

    ping 192.168.30.1

5. Gunakan **Simple PDU** dari Laptop0 ke Laptop1 dan dari Laptop0 ke gateway.

Jika ping berhasil, client dapat berkomunikasi melalui WLAN dan mencapai gateway.

![Konfigurasi wireless router dan WLAN](/images/ketkom/wireless-router-wlan-setup.png)

---

## 5. Troubleshooting WLAN

| Gejala | Kemungkinan Penyebab | Solusi |
| :--- | :--- | :--- |
| SSID tidak muncul | AP mati, SSID disembunyikan, di luar jangkauan | Nyalakan AP, tampilkan SSID, dekatkan client |
| Gagal connect | Password salah | Masukkan passphrase yang benar |
| SSID tidak ditemukan | Salah ketik SSID, case-sensitive | Samakan nama persis |
| Connect tetapi tidak ada IP | DHCP gagal atau IP statis salah | Isi IP statis atau periksa DHCP |
| Ping gateway gagal | Gateway salah atau client beda subnet | Perbaiki gateway/subnet |
| Ping antar-client gagal | IP beda subnet atau client terisolasi | Samakan subnet dan cek AP isolation |
| Koneksi lambat | Interferensi channel, jarak jauh | Ganti channel, dekatkan client |
| Tidak bisa internet | Gateway/DNS/WAN bermasalah | Cek gateway, DNS, dan koneksi router |

### 5.1 Percobaan Troubleshooting Jobsheet

**Percobaan 1 — Salah SSID:** ubah SSID Laptop1 menjadi **KETKOM-08** lalu coba hubungkan. Client tidak akan menemukan/menghubungkan ke SSID yang benar karena nama jaringan berbeda.

**Percobaan 2 — Salah password:** gunakan **Keterampilan123** saat SSID benar. Proses autentikasi gagal karena passphrase tidak cocok.

**Percobaan 3 — Kembalikan konfigurasi:** gunakan SSID **KETKOM-07** dan password **Keterampilan2026**, lalu pastikan Laptop1 dapat terhubung kembali.

### 5.2 Penguatan Keamanan

- Ganti username/password admin router dari nilai default.
- Gunakan WPA2-PSK dengan passphrase kuat, atau WPA3 jika tersedia.
- Jangan memakai WEP.
- Matikan WPS jika tidak diperlukan.
- Perbarui firmware router.
- Gunakan MAC filtering sebagai lapisan tambahan, bukan pengganti enkripsi.
- Nonaktifkan remote management jika tidak dipakai.

---

## 6. Template Jawaban Praktik Kisi 5

Saat diminta menuliskan hasil konfigurasi WLAN, gunakan format berikut:

1. **Tujuan:** membangun WLAN dengan SSID dan WPA2-PSK.
2. **Topologi:** home router dan tiga laptop wireless.
3. **Konfigurasi router:** SSID, security mode, passphrase.
4. **Konfigurasi client:** SSID yang dipilih, status connected.
5. **Pengalamatan:** tabel IP, subnet mask, gateway.
6. **Pengujian:** ping gateway dan ping antar-client, hasil Simple PDU.
7. **Analisis:** jelaskan mengapa koneksi berhasil.
8. **Kesimpulan:** WLAN berfungsi karena SSID, password, IP, dan gateway sesuai.

---

## 7. Ringkasan Cepat Kisi 5

| Pertanyaan Ujian | Jawaban Kunci |
| :--- | :--- |
| Apa itu SSID? | Nama jaringan wireless |
| Fungsi home router/AP? | Memancarkan WLAN dan menghubungkan client |
| Keamanan dengan password bersama? | WPA2-PSK/WPA2-Personal |
| Enkripsi WPA2? | AES |
| Akibat password salah? | Autentikasi gagal, client tidak terhubung |
| Akibat SSID salah? | Jaringan tidak ditemukan/tidak cocok |
| Fungsi IP address client? | Identitas host di jaringan |
| Fungsi gateway? | Pintu keluar ke jaringan lain |
| Alat uji konektivitas? | Ping dan Simple PDU |

> **Kunci analisis:** urutan troubleshooting WLAN adalah: sinyal/SSID, autentikasi/password, IP/subnet, gateway, lalu koneksi ke jaringan luar. Perbaiki satu lapisan pada satu waktu.
