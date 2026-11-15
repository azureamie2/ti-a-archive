---
id: exp_psi_bab1
subject_slug: psi
semester: 1
section: pre-uts
chapter_order: 1
topic_title: "Bab 1: Konsep Dasar Sistem: Karakteristik, Elemen Hirarki, Subsistem, & 10 Klasifikasi Sistem"
---

# Bab 1: Konsep Dasar Sistem

## 1. Definisi & Hakikat Sistem

Dalam konteks keilmuan Pengantar Sistem Informasi (Dosen Pengampu: Riyadi Purwanto, S.T., M.Eng. - Politeknik Negeri Cilacap), **Sistem** didefinisikan sebagai:
> *"Sekumpulan unsur (elemen/kegiatan/prosedur) yang saling terpadu dan bekerjasama satu sama lain, di mana keberadaannya membentuk sebuah fungsi terpadu untuk mencapai suatu tujuan bersama."*

### Contoh Nyata Sistem di Sekitar Kita:
1. **Sistem Komputer**:
   - *Unsur*: Keyboard, CPU, Monitor, Mouse, Printer, Modem, Storage.
   - *Tujuan*: Mengolah data masukan menjadi keluaran informasi yang bermanfaat.
2. **Sistem Tubuh Manusia**:
   - *Unsur*: Organ tubuh (jantung, paru-paru, lambung), syaraf, panca indra.
   - *Tujuan*: Menjaga kelangsungan hidup dan fungsi biologis manusia.
3. **Sistem Pabrik / Manufaktur**:
   - *Unsur*: Tenaga kerja (orang), mesin produksi, bahan baku, order pesanan.
   - *Tujuan*: Menghasilkan barang produksi yang memenuhi standar kualitas dan kuantitas.

---

## 2. Karakteristik Sistem

Suatu entitas dapat dikatakan sebagai sistem jika memenuhi 8 karakteristik pokok:

| Karakteristik | Istilah Teknis | Penjelasan Teoritis |
| :--- | :--- | :--- |
| **Komponen** | *Component* | Sesuatu yang menjadi bagian penyusun sistem; dapat berwujud benda konkret, aturan operasional, maupun manusia. |
| **Batas Sistem** | *Boundary* | Daerah pemisah yang membatasi suatu sistem dengan sistem lainnya atau dengan lingkungan luarnya. |
| **Lingkungan Luar** | *Environment* | Apapun yang berada di luar batas sistem yang dapat mempengaruhi kinerja sistem (baik menguntungkan maupun merugikan). |
| **Penghubung** | *Interface* | Media penghubung atau jembatan antarkomponen yang memungkinkan aliran data, sinyal, atau sumber daya mengalir. |
| **Masukan** | *Input* | Bahan atau energi yang dimasukkan ke dalam sistem untuk diproses lebih lanjut. |
| **Pengolahan** | *Processing* | Aktivitas atau transformasi yang mengolah bahan masukan menjadi hasil keluaran. |
| **Keluaran** | *Output* | Hasil akhir dari proses pengolahan, baik berupa informasi yang berguna maupun sisa pembuangan. |
| **Sasaran & Tujuan** | *Objective / Goal* | Target atau hasil akhir spesifik yang ingin dicapai oleh sistem dalam kurun waktu tertentu. |

---

## 3. Elemen Sistem & Diagram Hirarki Sistem

![Hirarki Elemen Sistem: Input, Proses, Output, Control, Feedback, Goal](/materials/psi/hirarki-elemen-sistem.png)

Sebuah sistem yang dinamis tidak hanya bergerak lurus dari masukan ke keluaran, melainkan memiliki mekanisme kontrol dan evaluasi:

1. **Input (Masukan)**: Semua sumber atau data yang dimasukkan ke dalam sistem sebagai bahan baku pemrosesan.
2. **Proses (Transformasi)**: Operasi atau algoritma yang mentransformasikan input menjadi output. Melibatkan analisis, manipulasi, dan kalkulasi.
3. **Output (Keluaran)**: Luaran informasi atau produk yang dihasilkan sistem, digunakan untuk pengambilan keputusan manajemen.
4. **Tujuan (*Goal & Objective*)**: Pencapaian akhir yang hendak diraih dalam jangka panjang (*goal*) maupun target operasional terukur (*objective*).
5. **Kendali (*Control*)**: Mekanisme yang menjaga agar sistem tetap berjalan sesuai dengan standar operasional dan rencana yang telah ditetapkan.
6. **Umpan Balik (*Feedback*)**: Informasi hasil pengukuran operasional proses yang dikembalikan ke unit kendali untuk mengoreksi kondisi menyimpang agar kembali ke standar normal.

---

## 4. Subsistem & Antarmuka Subsistem (*Subsystem Interface*)

![Sub Sistem dan Antarmuka Sub Sistem](/materials/psi/subsistem-antarmuka.png)

Suatu sistem yang besar terdiri dari sekumpulan **subsistem** yang saling berinteraksi:
- Setiap subsistem memiliki fungsi, tugas, dan batasannya sendiri dalam konteks sistem yang lebih besar.
- **Contoh**: Dalam *Sistem Komputer*, terdapat subsistem CPU, subsistem Masukan (Input), subsistem Keluaran (Output), dan subsistem Penyimpanan (Storage).

> **Pentingnya Antarmuka Subsistem (*Subsystem Interface*):**
> Antarmuka subsistem adalah area titik temu tempat pertukaran informasi, data, atau sumber daya terjadi antarsubsistem. **Tanpa adanya antarmuka subsistem, suatu sistem hanyalah kumpulan subsistem yang berdiri sendiri-sendiri, terisolasi, dan tidak saling berkaitan.**

---

## 5. Sepuluh (10) Klasifikasi Sistem dalam Ilmu PSI

Sistem dapat dikelompokkan ke dalam 10 klasifikasi berdasarkan sudut pandang operasionalnya:

1. **Sistem Tertutup (*Closed System*)**:
   - Sistem yang bekerja secara independen tanpa terpengaruh oleh lingkungan luarnya dan tidak menerima input eksternal secara bebas.
2. **Sistem Terbuka (*Open System*)**:
   - Sistem yang selalu berhubungan dan berinteraksi dengan lingkungan luarnya untuk menerima masukan dan menghasilkan keluaran. Sistem ini adaptif dan fleksibel terhadap perubahan lingkungan.
3. **Sistem Alamiah (*Natural System*)**:
   - Sistem yang terbentuk secara alami tanpa campur tangan manusia berdasarkan hukum alam (contoh: sistem tata surya, sistem peredaran darah, siklus air).
4. **Sistem Buatan Manusia (*Human Made System*)**:
   - Sistem yang dirancang, dibangun, dan dioperasikan oleh manusia menggunakan teknologi untuk mencapai tujuan tertentu (contoh: sistem komputer, sistem mobil, sistem pabrik).
5. **Sistem Konseptual / Abstrak (*Abstract System*)**:
   - Sistem yang tersusun atas konsep, teori, atau ide-ide yang tidak tampak wujud fisiknya secara kasat mata (contoh: sistem operasi, algoritma program, teologi filsafat).
6. **Sistem Fisik (*Physical System*)**:
   - Sistem yang memiliki keberadaan nyata secara fisik dan dapat dijamah oleh panca indra (contoh: perangkat keras server, mesin cetak, gedung kampus).
7. **Sistem Deterministik (*Deterministic System*)**:
   - Sistem yang perilakunya dapat diprediksi dan dideteksi secara pasti karena operasinya berjalan mengikuti aturan tetap (contoh: program komputer penghitung faktorial, mesin kasir).
8. **Sistem Probabilistik (*Probabilistic System*)**:
   - Sistem yang perilakunya mengandung unsur ketidakpastian atau kemungkinan; keluarannya diprediksi menggunakan distribusi statistik probabilitas (contoh: sistem prakiraan cuaca, sistem fluktuasi pasar saham).
9. **Sistem Artifisial (*Artificial System*)**:
   - Sistem buatan manusia yang melibatkan teknologi kecerdasan buatan (*Artificial Intelligence*) atau robotika untuk mengambil keputusan secara otomatis.
10. **Sistem Penjelasan Tingkah Laku (*Manned System*)**:
    - Sistem yang operasionalnya sangat bergantung pada intervensi, kehadiran, dan kontrol langsung dari manusia (*human-in-the-loop*).
