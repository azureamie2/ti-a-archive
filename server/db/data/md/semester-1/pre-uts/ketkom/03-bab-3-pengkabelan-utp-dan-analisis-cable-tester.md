---
id: exp_ketkom_03
subject_slug: ketkom
semester: 1
section: pre-uts
chapter_order: 3
topic_title: "Bab 3: Pengkabelan UTP dan Analisis Cable Tester"
---

# Bab 3: Pengkabelan UTP dan Analisis Cable Tester

> **Sumber materi:** Pertemuan 5 — IT Essentials 8.0 Chapter 5 (Networking Concepts), bagian twisted-pair cables, wire schemes, network tools, dan cable tester.
>
> **Cakupan kisi-kisi UTS:** Kisi 3 — memahami perbedaan kabel UTP straight-through dan crossover serta menganalisis kerusakan kabel menggunakan Cable Tester.

## 1. Kabel Twisted-Pair

Kabel twisted-pair terdiri atas pasangan kawat tembaga yang dipilin. Pemilinan membantu mengurangi **Electromagnetic Interference (EMI)** dan **Radio Frequency Interference (RFI)**.

Dua jenis utama:

| Jenis | Singkatan | Ciri | Kelebihan | Kekurangan |
| :--- | :--- | :--- | :--- | :--- |
| Unshielded Twisted-Pair | UTP | Tanpa pelindung tambahan | Murah, fleksibel, paling umum | Lebih rentan EMI/RFI |
| Shielded Twisted-Pair | STP | Memiliki shielding | Perlindungan EMI/RFI lebih baik | Lebih mahal dan sulit dipasang |

UTP Ethernet biasanya memiliki **empat pasang kawat** (8 kawat) dengan konektor **RJ-45**.

![Perbandingan kabel UTP dan STP](/images/ketkom/twisted-pair-utp-stp.png)

### 1.1 Kategori Kabel UTP

| Kategori | Kecepatan Umum | Catatan |
| :--- | :--- | :--- |
| Cat 5 | 100 Mbps | Legacy, masih ditemukan di jaringan lama |
| Cat 5e | 1 Gbps | Umum untuk Ethernet rumah/kantor |
| Cat 6 | 1 Gbps hingga 10 Gbps | 10 Gbps pada jarak terbatas |
| Cat 6a | 10 Gbps | Shielding lebih baik, jarak 10 Gbps lebih jauh |
| Cat 7/8 | 10 Gbps+ | Biasanya untuk data center, butuh grounding khusus |

Untuk ujian, fokus pada perbedaan standar pinout dan penggunaan straight-through vs crossover, bukan hanya angka kategori.

---

## 2. Standar Pinout T568A dan T568B

Konektor RJ-45 memiliki 8 pin. Urutan warna kawat ditentukan oleh standar **TIA/EIA T568A** atau **T568B**.

| Pin | T568A | T568B |
| :---: | :--- | :--- |
| 1 | Putih-hijau | Putih-oranye |
| 2 | Hijau | Oranye |
| 3 | Putih-oranye | Putih-hijau |
| 4 | Biru | Biru |
| 5 | Putih-biru | Putih-biru |
| 6 | Oranye | Hijau |
| 7 | Putih-cokelat | Putih-cokelat |
| 8 | Cokelat | Cokelat |

**Cara menghafal:** T568A menukar posisi pasangan hijau dan oranye dibanding T568B. Pasangan biru dan cokelat tetap di posisi yang sama.

![Skema wiring T568A dan T568B](/images/ketkom/t568a-t568b-wiring-schemes.png)

### 2.1 Kesalahan Umum Pinout

- Membalik urutan pin 1 dan 2.
- Menempatkan putih-oranye di pin 3 padahal memakai T568A.
- Tidak mempertahankan pasangan twisted saat memasang kawat.
- Membiarkan kawat terlalu panjang di dalam RJ-45 sehingga tidak terkunci sempurna.
- Menggunakan kabel yang sama sekali berbeda standar di kedua ujung tanpa memahami fungsinya.

---

## 3. Straight-Through vs Crossover

### 3.1 Straight-Through

Kabel **straight-through** memakai standar yang sama di kedua ujung: T568A-T568A atau T568B-T568B.

Pin 1 di satu ujung terhubung ke pin 1 di ujung lain, pin 2 ke pin 2, dan seterusnya.

**Penggunaan umum:**

- PC ke switch;
- PC ke wall jack;
- switch ke patch panel;
- router ke switch (port LAN);
- server ke switch.

### 3.2 Crossover

Kabel **crossover** memakai standar berbeda di kedua ujung: T568A di satu ujung dan T568B di ujung lain.

Pasangan transmit dan receive ditukar:

- pin 1 bertukar dengan pin 3;
- pin 2 bertukar dengan pin 6;
- pin 4, 5, 7, 8 tetap.

**Penggunaan umum (standar lama):**

- PC ke PC langsung;
- switch ke switch;
- hub ke hub;
- router ke router;
- PC ke router pada port tertentu.

Perangkat modern sering mendukung **Auto-MDIX**, sehingga straight-through dapat bekerja pada koneksi yang dulu membutuhkan crossover. Namun untuk ujian, gunakan aturan standar T568A/T568B.

![Perbandingan wiring straight-through dan crossover](/images/ketkom/straight-vs-crossover-wiring.png)

### 3.3 Tabel Keputusan Cepat

| Koneksi | Kabel Standar |
| :--- | :--- |
| PC ke switch | Straight-through |
| PC ke wall jack | Straight-through |
| Switch ke patch panel | Straight-through |
| PC ke PC | Crossover |
| Switch ke switch | Crossover |
| Router ke router | Crossover |
| Router LAN ke switch | Straight-through |

---

## 4. Alat Jaringan dan Cara Crimping

Alat yang sering digunakan:

- **Crimper:** menjepit RJ-45 agar kawat terkunci.
- **Wire stripper:** mengupas jaket luar kabel.
- **Wire cutter:** memotong kabel.
- **Punch down tool:** menanam kawat ke termination block/patch panel.
- **Cable tester:** menguji kontinuitas dan urutan pin.
- **Tone generator:** melacak kabel dalam bundel.
- **Loopback adapter:** menguji port.
- **Wi-Fi analyzer:** menganalisis sinyal wireless.

### 4.1 Prosedur Membuat Kabel UTP

1. Kupas jaket luar sekitar 2–3 cm tanpa melukai kawat.
2. Buka pilinan dan susun kawat sesuai T568A atau T568B.
3. Rapikan urutan dan potong ujung kawat rata.
4. Masukkan kawat ke RJ-45 sampai ujung terlihat di depan konektor.
5. Pastikan jaket luar masuk ke dalam konektor.
6. Jepit dengan crimper.
7. Lakukan hal yang sama di ujung lain.
8. Uji dengan cable tester.

---

## 5. Cable Tester dan Analisis Kerusakan

Cable tester sederhana terdiri atas **main unit** dan **remote terminator**. Kedua ujung kabel dihubungkan ke tester, lalu tester menampilkan LED untuk pin 1 sampai 8.

### 5.1 Cara Menggunakan

1. Pastikan kabel tidak terhubung ke perangkat aktif.
2. Pasang satu ujung ke main unit dan ujung lain ke remote.
3. Nyalakan tester.
4. Amati urutan LED dari pin 1 hingga 8.
5. Bandingkan dengan standar yang dipakai.
6. Catat pin yang mati, menyala bersamaan, atau urutannya salah.

### 5.2 Interpretasi Hasil

| Hasil Tester | Makna | Kemungkinan Penyebab |
| :--- | :--- | :--- |
| LED 1–8 menyala berurutan di kedua unit | Kabel lulus | Urutan dan kontinuitas benar |
| Satu atau lebih LED tidak menyala | Open | Kawat putus, pin tidak terkoneksi, RJ-45 tidak terjepit |
| Dua LED menyala bersamaan | Short | Dua kawat saling bersentuhan |
| Urutan LED tidak sesuai | Miswire | Kawat tertukar saat crimping |
| Pasangan kawat tertukar tetapi kontinuitas tampak benar | Split pair | Pasangan twisted tidak sesuai; perlu tester kualitas baik |
| Urutan terbalik dari 8 ke 1 | Reversed | Kabel dipasang terbalik |
| Pin transmit/receive tertukar | Crossed | Kemungkinan kabel crossover, bukan straight-through |

**Catatan:** tester murah kadang hanya memeriksa kontinuitas, bukan kualitas pasangan. Untuk **split pair**, kontinuitas pin bisa benar tetapi kinerja kabel buruk karena pasangan tidak twisted dengan benar. Tester kabel berkualitas atau pengujian performa diperlukan.

![Cable tester dan alat jaringan](/images/ketkom/network-tools-cable-tester.png)

### 5.3 Diagnosis Skenario

**Kasus:** kabel straight-through baru tidak dapat menghubungkan PC ke switch. Tester menunjukkan LED pin 1, 2, 3, 4, 6, 7, 8 menyala, tetapi pin 5 mati.

**Analisis:**

1. Pin 5 open, kemungkinan kawat putih-biru putus atau tidak masuk ke RJ-45.
2. Periksa ujung konektor di kedua sisi.
3. Potong ujung yang bermasalah dan pasang ulang RJ-45.
4. Uji kembali dengan tester.

**Kasus:** semua LED menyala, tetapi urutan pin 3 dan 6 tertukar.

**Analisis:** kabel kemungkinan dibuat dengan standar campuran atau kawat tertukar. Untuk straight-through, kedua ujung harus memakai standar yang sama dan urutan pin harus konsisten.

---

## 6. Ringkasan Cepat Kisi 3

| Pertanyaan Ujian | Jawaban Kunci |
| :--- | :--- |
| Standar pin 1 putih-hijau? | T568A |
| Standar pin 1 putih-oranye? | T568B |
| Kabel PC ke switch? | Straight-through |
| Kabel PC ke PC? | Crossover |
| Crossover menukar pin? | 1-3 dan 2-6 |
| LED tester tidak menyala? | Open |
| Dua LED menyala bersamaan? | Short |
| Urutan LED salah? | Miswire |
| Pasangan twisted salah? | Split pair |
| Fungsi crimper? | Menjepit RJ-45 |

> **Kunci analisis:** tentukan dulu standar kabel, lalu bandingkan urutan pin. Jangan menyimpulkan "kabel rusak" hanya dari tidak adanya koneksi; periksa LED tester, pinout, dan jenis kabel yang dibutuhkan.
