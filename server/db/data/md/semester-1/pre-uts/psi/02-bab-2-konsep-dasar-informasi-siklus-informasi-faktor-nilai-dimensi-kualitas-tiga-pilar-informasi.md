---
id: exp_psi_bab2
subject_slug: psi
semester: 1
section: pre-uts
chapter_order: 2
topic_title: "Bab 2: Konsep Dasar Informasi: Siklus Informasi, Faktor Nilai, Dimensi Kualitas, & Tiga Pilar Informasi"
---

# Bab 2: Konsep Dasar Informasi

## 1. Definisi Informasi & Perbedaannya dengan Data

Dalam mata kuliah Pengantar Sistem Informasi:
- **Data**: Kumpulan fakta mentah (*raw facts*), rekaman peristiwa, angka, atau simbol yang belum diolah dan belum memiliki arti bagi penerimanya.
- **Informasi**: **Hasil pengolahan data** yang telah disusun menjadi sebuah bentuk yang memiliki arti (*meaningful*) dan memberikan kegunaan nyata bagi penggunanya dalam pengambilan keputusan.

### Contoh Perbedaan Nyata Data vs Informasi:

| Domain Kasus | Data Mentah (Belum Diolah) | Informasi yang Dihasilkan (Bernilai) |
| :--- | :--- | :--- |
| **Kependudukan** | Biodata penduduk perorangan (nama, NIK, tanggal lahir, alamat, pekerjaan, gaji). | Jumlah total penduduk kota, rasio penduduk miskin penerima bansos, Daftar Pemilih Tetap (DPT) Pemilu. |
| **Akademik Kampus** | Nilai angka kuis mahasiswa (80, 65, 90), presensi kehadiran per pertemuan. | Nilai Indeks Prestasi (IP), IPK kumulatif semester, daftar mahasiswa terancam Drop Out (DO), transkrip ijazah kelulusan. |

---

## 2. Siklus Informasi (*The Information Cycle*)

Data yang diolah menjadi informasi tidak berhenti begitu saja, melainkan berputar dalam sebuah siklus berkesinambungan:

```text
                ┌──────────────────────────────────────────────┐
                │                                              ▼
          [ DATA BARU ]                                    [ DATA ]
                ▲                                              │
                │                                              ▼
        [ HASIL TINDAKAN ]                                [ PROSES / MODEL ]
                ▲                                              │
                │                                              ▼
       [ TINDAKAN / KEPUTUSAN ] ◄──────── [ PENERIMA ] ◄─── [ INFORMASI ]
```

1. **Tahap Input Data**: Fakta mentah ditangkap dari transaksi atau observasi lapangan.
2. **Tahap Proses**: Model pengolahan data (perhitungan, filter, agregasi) dijalankan.
3. **Tahap Output Informasi**: Informasi tersaji kepada pemakai (*user/decision maker*).
4. **Tahap Keputusan & Tindakan**: Penerima menafsirkan informasi dan membuat tindakan nyata.
5. **Tahap Hasil Tindakan**: Tindakan tersebut memicu event atau transaksi baru di dunia nyata, yang kembali ditangkap sebagai **Data Baru**.

---

## 3. Faktor-Faktor Informasi: Fungsi, Nilai, Mutu, dan Biaya

### A. Fungsi Informasi
1. **Menambah Pengetahuan**: Memperkaya wawasan pemakai atas suatu fenomena.
2. **Mengurangi Ketidakpastian**: Menghilangkan keraguan saat manajer harus memilih alternatif solusi.
3. **Mengurangi Risiko Kegagalan**: Membantu memprediksi potensi kendala sebelum terjadi.
4. **Mengurangi Keanekaragaman (*Varian*)**: Menyederhanakan kompleksitas masalah menjadi poin-poin terukur.
5. **Memberikan Standar**: Menetapkan batas, ukuran, dan aturan dalam operasional organisasi.

### B. Nilai Informasi (*Value of Information*)
Nilai suatu informasi ditentukan oleh:
- Kemudahan dalam memperolehnya.
- Kelengkapan dan cakupan isi.
- Ketelitian (*accuracy*).
- Kecocokan dengan kebutuhan pemakai (*relevance*).
- Ketepatan waktu penyampaian (*timeliness*).
- Kejelasan (*clarity*) dan keluwesan (*flexibility*).
- Dapat dibuktikan kebenarannya (faktual, bukan prasangka atau takhayul).

### C. Komponen Biaya Informasi (*Information Cost*)
Mendapatkan informasi memerlukan investasi sumber daya:
1. **Biaya Perangkat Keras (*Hardware Cost*)**: Pembelian server, komputer, router, dan media storage.
2. **Biaya Analisis & Desain Sistem**: Honor analis sistem, programmer, dan biaya lisensi perangkat lunak.
3. **Biaya Tempat & Lingkungan**: Ruang server berpendingin khusus (AC), UPS, dan genset darurat.
4. **Biaya Perubahan (*Change Cost*)**: Pelatihan ulang staf dan adaptasi metode kerja baru.
5. **Biaya Operasional (*Operational Cost*)**: Listrik, langganan internet, kertas struk, dan pemeliharaan berkala.

---

## 4. Tiga Dimensi Kualitas Informasi

Informasi yang berkualitas harus memenuhi tiga dimensi standar:

### 1. Dimensi Waktu (*Time Dimension*)
- **Ketepatan Waktu (*Timeliness*)**: Informasi harus tersedia persis saat pengambil keputusan membutuhkannya.
- **Kekinian (*Currency*)**: Informasi harus selalu diperbarui dan merefleksikan kondisi paling mutakhir.
- **Frekuensi (*Frequency*)**: Informasi disediakan sesering yang dibutuhkan oleh unit bisnis.
- **Periode Waktu (*Time Period*)**: Informasi dapat menyajikan data historis masa lalu, kondisi riil saat ini, maupun proyeksi masa depan.

### 2. Dimensi Isi (*Content Dimension*)
- **Keakuratan (*Accuracy*)**: Informasi harus bebas dari kesalahan pengetikan, kesalahan hitung, dan bebas dari bias.
- **Relevansi (*Relevance*)**: Informasi harus memiliki kaitan langsung dengan masalah atau tugas yang dihadapi pemakai.
- **Kelengkapan (*Completeness*)**: Seluruh variabel data yang dibutuhkan disajikan secara utuh tanpa ada yang disembunyikan.
- **Cakupan (*Scope*)**: Informasi dapat disesuaikan untuk kebutuhan sempit (fokus internal departemen) atau kebutuhan luas (lingkungan eksternal industri).

### 3. Dimensi Bentuk (*Form Dimension*)
- **Kejelasan (*Clarity*)**: Informasi disajikan dalam tata letak yang mudah dipahami dan tidak membingungkan.
- **Kerincian (*Detail*)**: Informasi dapat ditampilkan dalam bentuk rekap ringkasan (*summary*) untuk direktur eksekutif, atau rincian mendalam (*detail*) untuk staf operasional.
- **Penyajian (*Presentation*)**: Disajikan dalam bentuk narasi teks, visual grafik, tabel numerik, atau audio/video.

---

## 5. Tiga Pilar Utama Informasi (Pilar Informasi)

> **Tiga Pilar Kualitas Informasi yang Wajib Ada:**
> 1. **Akurat**: Informasi harus mencerminkan keadaan yang sebenarnya tanpa bias atau kekeliruan.
> 2. **Tepat Waktu**: Informasi yang datang ke tangan penerima tidak boleh terlambat (informasi yang kadaluarsa tidak memiliki nilai keputusan).
> 3. **Relevan**: Informasi yang disajikan memiliki kegunaan dan manfaat langsung bagi pihak yang menerimanya.
