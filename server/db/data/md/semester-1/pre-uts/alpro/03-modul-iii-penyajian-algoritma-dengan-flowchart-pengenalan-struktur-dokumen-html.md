---
id: exp_alpro_modul3
subject_slug: alpro
semester: 1
section: pre-uts
chapter_order: 3
topic_title: "Modul III: Penyajian Algoritma dengan Flowchart & Pengenalan Struktur Dokumen HTML"
---

# Modul III: Penyajian Algoritma dengan Flowchart & Pengenalan Struktur Dokumen HTML

## 1. Konsep & Pedoman Pembuatan Flowchart
Flowchart (Diagram Alir) adalah penggambaran grafis visual dari langkah-langkah, keputusan logis, dan urutan prosedur instruksi dalam suatu program komputer.

### Pedoman Baku Pembuatan Flowchart
1. **Arah Penggambaran**: Flowchart wajib digambarkan dari halaman **atas ke bawah** (*top-to-bottom*) dan dari **kiri ke kanan** (*left-to-right*).
2. **Kejelasan Aktivitas**: Aktivitas yang digambarkan harus didefinisikan secara presisi dan menggunakan deskripsi kata kerja operasional (contoh: `MENGHITUNG PAJAK`, `BACA DATA`).
3. **Titik Awal & Akhir Jelas**: Kapan aktivitas dimulai (*Start*) dan berakhir (*End*) harus ditentukan secara eksplisit dengan simbol terminator.
4. **Urutan Logis**: Setiap langkah harus berada pada urutan kronologis yang benar.
5. **Penggunaan Konektor**: Percabangan yang memotong alur atau melompat halaman tidak boleh digambarkan dengan garis silang sembarangan; gunakan simbol **Connector (On-Page)** jika masih satu halaman atau **Off-Page Connector** jika berpindah halaman kerja.
6. **Simbol Standar**: Wajib menggunakan simbol-simbol internasional (ANSI / ISO).

---

## 2. Tabel Simbol Standar Flowchart

| Simbol Visual | Nama Simbol | Fungsi & Aturan Penggunaan |
| :--- | :--- | :--- |
| **Kapsul / Oval** | *Terminator* | Titik awal (*Start/Mulai*) atau akhir (*End/Selesai*) alur program. Tepat satu Start dan minimal satu End. |
| **Persegi Panjang** | *Process* | Operasi komputasi aritmatika, pengolahan data, atau penugasan variabel (misal: `hasil = A + B`). |
| **Jajaran Genjang** | *Input / Output (I/O)* | Menerima masukan dari luar (contoh: `Read(A, B)`) atau mengeluarkan hasil ke layar/kertas (`Write(hasil)`). |
| **Belah Ketupat** | *Decision* | Pengujian kondisi Boolean yang menghasilkan minimal 2 cabang alur alternatif (*Ya/Tidak* atau *True/False*). |
| **Lingkaran Kecil** | *On-Page Connector* | Penghubung alur flowchart yang terputus pada lembar kerja/halaman yang sama. |
| **Segilima Terbalik** | *Off-Page Connector* | Penghubung alur flowchart menuju halaman kerja lain yang terpisah. |
| **Garis Panah** | *Flowline* | Menunjukkan arah aliran jalannya instruksi eksekusi program. |

---

## 3. Pengenalan Bahasa HTML & Struktur Anatomi Dokumen
**HTML** (*HyperText Markup Language*) adalah bahasa markah standar yang menggunakan serangkaian tanda penanda (*tags*) untuk memberitahu web browser bagaimana konten teks, gambar, dan formulir harus ditata dan dirender di layar.

### Struktur Umum Dokumen HTML
```html
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Judul Halaman Web pada Tab Browser</title>
</head>
<body>
    <h1>Ini Heading Utama Halaman</h1>
    <p>Ini adalah paragraf konten di dalam badan dokumen.</p>
</body>
</html>
```

### Bedah Komponen Struktur HTML:
1. **`<!DOCTYPE html>`**: Deklarasi penentu standar dokumen, menginformasikan kepada browser bahwa halaman web ini mematuhi standar modern **HTML5**.
2. **`<html> ... </html>`**: Elemen akar (*root element*) yang membungkus seluruh elemen halaman web dari awal sampai akhir.
3. **`<head> ... </head>`**: Bagian kepala dokumen yang menampung informasi metadata (encoding charset, judul tab browser, tautan file CSS eksternal, skrip JS). Konten di dalam tag head **tidak ditampilkan langsung** di area kanvas halaman web.
4. **`<title> ... </title>`**: Menentukan teks judul yang muncul di tab peramban dan judul bookmark.
5. **`<body> ... </body>`**: Bagian tubuh dokumen yang memuat seluruh konten visual yang dilihat langsung oleh pengunjung web (teks, gambar, form, tabel, link).
