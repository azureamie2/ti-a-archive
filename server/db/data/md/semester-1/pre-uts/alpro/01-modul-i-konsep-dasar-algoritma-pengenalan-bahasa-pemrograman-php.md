---
id: exp_alpro_modul1
subject_slug: alpro
semester: 1
section: pre-uts
chapter_order: 1
topic_title: "Modul I: Konsep Dasar Algoritma & Pengenalan Bahasa Pemrograman PHP"
---

# Modul I: Konsep Dasar Algoritma & Pengenalan Bahasa Pemrograman PHP

## 1. Definisi & Hakikat Algoritma Komputasi
Algoritma adalah urutan langkah-langkah logis dan sistematis yang disusun secara terstruktur untuk menyelesaikan suatu permasalahan komputasi. Kata algoritma berasal dari nama ilmuwan Muslim terkemuka, **Muhammad ibn Musa al-Khwarizmi**.

### Karakteristik Pokok Algoritma (Donald E. Knuth)
Agar suatu prosedur dapat dikategorikan sebagai algoritma yang baik, prosedur tersebut wajib memenuhi 5 ciri esensial:

| Ciri Algoritma | Istilah Asing | Penjelasan Teoritis & Syarat Mutlak |
| :--- | :--- | :--- |
| **Keterbatasan** | *Finiteness* | Algoritma harus berhenti (*terminate*) setelah memproses sejumlah langkah terbatas. Algoritma tidak boleh mengalami *infinite loop*. |
| **Kepastian** | *Definiteness* | Setiap langkah instruksi harus didefinisikan secara presisi, jelas, tegas, dan tidak menimbulkan interpretasi ganda (*unambiguous*). |
| **Masukan** | *Input* | Memiliki nol atau lebih besaran nilai masukan yang diberikan dari luar sebelum algoritma mulai dijalankan. |
| **Keluaran** | *Output* | Memiliki satu atau lebih besaran keluaran yang merupakan solusi nyata atas masalah yang dipecahkan. |
| **Efektivitas** | *Effectiveness* | Setiap instruksi harus cukup sederhana sehingga dapat dikerjakan oleh mesin atau manusia dalam waktu yang wajar dan realistis. |

---

## 2. Pengenalan Bahasa Pemrograman PHP
**PHP** (*Hypertext Preprocessor*) adalah bahasa pemrograman *scripting* yang berjalan di sisi server (*server-side*).

### Karakteristik Utama PHP
1. **Server-Side Execution**: Kode PHP diproses dan dieksekusi di server web (Apache/Nginx dengan PHP-FPM). Hasil keluaran yang dikirim ke browser klien hanyalah dokumen murni HTML/CSS/JS.
2. **Syntax Heritage**: Sintaks dasar PHP banyak mengadopsi aturan bahasa pemrograman C, C++, Java, dan Perl.
3. **Loosely / Dynamically Typed**: Variabel tidak perlu dideklarasikan tipe datanya secara eksplisit di awal; PHP secara dinamis mendeteksi tipe data saat nilai diisikan (*type juggling*).
4. **Open Source & Cross-Platform**: Dapat berjalan di atas berbagai sistem operasi (Linux, Windows, macOS).

---

## 3. Sintaks Dasar & Aturan Penulisan PHP

Setiap skrip PHP harus diawali dengan tag pembuka `<?php` dan diakhiri dengan tag penutup `?>`

```php
<?php
// Komentar satu baris menggunakan tanda garis miring ganda
# Komentar satu baris menggunakan tanda pagar (Unix style)
/*
   Komentar multi-baris (blok komentar)
   Sangat berguna untuk dokumentasi fungsi atau penjelasan logika panjang.
*/

echo "<h3>Selamat Datang di Praktikum Algoritma dan Pemrograman!</h3>";
print "<p>Teknik Informatika Politeknik Negeri Cilacap</p>";
?>
```

### Aturan Penamaan Variabel & Identifier
- Variabel selalu diawali dengan simbol dollar `$` contoh `$nim` atau `$nama_mahasiswa`
- Karakter pertama setelah tanda `$` harus berupa huruf `a-z` `A-Z` atau garis bawah underscore `_`
- **Nama variabel TIDAK BOLEH diawali dengan angka** contoh `$2semester` tidak valid dan memicu Parse Error
- Nama variabel bersifat **Case-Sensitive**: variabel `$nilai`, `$Nilai`, dan `$NILAI` dianggap sebagai variabel berbeda
- Setiap baris pernyataan instruksi wajib diakhiri tanda titik koma `;`

---

## 4. Perbedaan Output: `echo` vs `print` vs `print_r()`

| Fungsi Output | Nilai Kembalian (*Return*) | Jumlah Argumen | Penggunaan Utama |
| :--- | :--- | :--- | :--- |
| **`echo`** | Tidak mengembalikan nilai (`void`) | Dapat menerima beberapa parameter string sekaligus | Menampilkan teks atau kode HTML ke peramban dengan performa paling cepat. |
| **`print`** | Mengembalikan nilai integer `1` | Hanya menerima satu parameter string | Menampilkan teks tunggal; dapat digunakan di dalam ekspresi perbandingan. |
| **`print_r()`** | Mengembalikan boolean atau string jika di-return | Menerima variabel koleksi | Menampilkan struktur internal tipe data bentukan (array atau object) untuk debugging. |
