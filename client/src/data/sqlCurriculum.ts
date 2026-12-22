export interface SqlSyntaxAnatomyItem {
  clause: string;
  role: string;
  example: string;
}

export interface SqlComparisonRow {
  item: string;
  colA: string;
  colB: string;
}

export interface SqlExampleItem {
  title: string;
  description: string;
  sql: string;
  takeaway: string;
}

export interface SqlPitfallItem {
  trap: string;
  fix: string;
}

export interface SqlOralQaItem {
  question: string;
  answer: string;
}

export interface SqlCurriculumModule {
  id: string;
  order: number;
  badge: string;
  title: string;
  subtitle: string;
  overview: string[];
  keyRules: string[];
  syntaxPattern: string;
  syntaxAnatomy: SqlSyntaxAnatomyItem[];
  comparison?: {
    title: string;
    headers: string[];
    rows: SqlComparisonRow[];
  };
  examples: SqlExampleItem[];
  pitfalls: SqlPitfallItem[];
  oralQAs: SqlOralQaItem[];
}

export interface MariaDbErrorGuideItem {
  code: string;
  name: string;
  cause: string;
  wrongSql: string;
  fixedSql: string;
}

export const SQL_CURRICULUM_MODULES: SqlCurriculumModule[] = [
  {
    id: 'db-dasar',
    order: 1,
    badge: 'Fondasi & Alur Live',
    title: 'Workflow Ujian Live & Peta Skema db_toko',
    subtitle: 'Langkah wajib sebelum mengetik SELECT, urutan eksekusi SQL, dan relasi 4 tabel BCNF db_toko.',
    overview: [
      'Saat ujian live di MariaDB / terminal / phpMyAdmin, kesalahan paling awal yang sering membuat panik adalah langsung mengetik SELECT sebelum memilih database aktif (muncul error #1046 No database selected). Karena itu, biasakan selalu mulai dengan SHOW DATABASES; lalu USE db_toko;.',
      'Database db_toko sudah dinormalisasi hingga BCNF menjadi 4 tabel: kasir (master kasir), barang (master barang), nota (header transaksi), dan detail_nota (rincian item per nota sekaligus tabel perantara M:N antara nota dan barang).',
      'Penting untuk diingat di data db_toko: kasir KS06 (Arul) belum pernah melayani transaksi, dan barang BR006 (Chitato) belum pernah terjual. Dua baris inilah yang dipakai untuk membuktikan perbedaan INNER JOIN, LEFT JOIN, RIGHT JOIN, NOT IN, dan NOT EXISTS.'
    ],
    keyRules: [
      'Urutan PENULISAN query: SELECT -> FROM -> JOIN ... ON -> WHERE -> GROUP BY -> HAVING -> ORDER BY -> LIMIT.',
      'Urutan EKSEKUSI mesin SQL: FROM & JOIN -> WHERE -> GROUP BY -> HAVING -> SELECT (alias baru lahir di sini) -> ORDER BY -> LIMIT.',
      'Karena WHERE dieksekusi sebelum SELECT, alias kolom dari SELECT tidak boleh dipakai di WHERE. Untuk menyaring hasil SUM/COUNT/AVG, gunakan HAVING setelah GROUP BY.',
      'Di db_toko: nota punya 10 transaksi (2 di antaranya punya diskon: 00024573 dan 00024575), dan detail_nota punya 26 baris item (harga BR001 Aqua dan BR002 Indomie sempat naik).'
    ],
    syntaxPattern: `SHOW DATABASES;
USE db_toko;
SHOW TABLES;
DESC nota;`,
    syntaxAnatomy: [
      {
        clause: 'SHOW DATABASES;',
        role: 'Melihat semua database yang tersedia di server (10 database praktikum).',
        example: 'SHOW DATABASES;'
      },
      {
        clause: 'USE nama_db;',
        role: 'Mengaktifkan database target agar query berikutnya langsung merujuk ke tabel di dalamnya.',
        example: 'USE db_toko;'
      },
      {
        clause: 'SHOW TABLES;',
        role: 'Menampilkan daftar tabel dan VIEW di dalam database aktif.',
        example: 'SHOW TABLES;'
      },
      {
        clause: 'DESC nama_tabel;',
        role: 'Melihat nama kolom, tipe data, status NULL, dan kunci (PRI = Primary Key, MUL = Foreign Key).',
        example: 'DESC detail_nota;'
      }
    ],
    comparison: {
      title: 'Peta Relasi 4 Tabel db_toko (BCNF)',
      headers: ['Tabel', 'Kunci Utama (PK) & Asing (FK)', 'Catatan Data Nyata di db_toko'],
      rows: [
        {
          item: 'kasir (6 baris)',
          colA: 'PK: id_kasir',
          colB: 'KS01..KS05 masing-masing punya 2 nota; KS06 Arul punya 0 nota.'
        },
        {
          item: 'barang (6 baris)',
          colA: 'PK: kode_barang',
          colB: 'BR001..BR005 terjual; BR006 Chitato belum pernah terjual.'
        },
        {
          item: 'nota (10 baris)',
          colA: 'PK: no_nota | FK: id_kasir',
          colB: 'Total semua belanja = 405000 (rata-rata = 40500). Diskon ada di 00024573 & 00024575.'
        },
        {
          item: 'detail_nota (26 baris)',
          colA: 'PK Komposit: (no_nota, kode_barang)',
          colB: 'Tabel perantara M:N; menyimpan qty & harga historis transaksi.'
        }
      ]
    },
    examples: [
      {
        title: 'Ritual Awal Ujian Live',
        description: 'Aktifkan db_toko lalu inspeksi seluruh tabel dan struktur kolom nota.',
        sql: `USE db_toko;
SHOW FULL TABLES;
DESC nota;`,
        takeaway: 'Biasakan mengecek nama kolom lewat DESC sebelum menulis JOIN agar tidak typo (#1054 Unknown column).'
      },
      {
        title: 'Cek Semua Database yang Tersedia',
        description: 'Melihat 10 database praktikum (db_toko, akademik, restoran, hotel, dan lainnya).',
        sql: 'SHOW DATABASES;',
        takeaway: 'Kamu bisa berpindah kapan saja dengan USE akademik; atau USE restoran; lalu kembali lewat USE db_toko;.'
      }
    ],
    pitfalls: [
      {
        trap: 'Langsung menulis SELECT * FROM nota; saat baru masuk sandbox atau terminal MariaDB.',
        fix: 'Selalu jalankan USE db_toko; terlebih dahulu agar bebas error #1046 No database selected.'
      },
      {
        trap: 'Memakai tanda kutip ganda ("Siti") untuk string teks.',
        fix: "Gunakan tanda kutip tunggal ('Siti') untuk semua literal teks dan tanggal ('2025-11-06') agar standar di MariaDB maupun SQLite."
      }
    ],
    oralQAs: [
      {
        question: 'Kenapa harga barang ditaruh di detail_nota, bukan cuma di tabel barang?',
        answer: 'Karena harga barang bisa berubah dari waktu ke waktu (contoh: BR001 Aqua pernah 3000 lalu 4000). Jika harga hanya di tabel barang, nota lama akan ikut berubah nilainya saat harga barang naik.'
      },
      {
        question: 'Kenapa subtotal dan kembalian tidak disimpan sebagai kolom di tabel fisik?',
        answer: 'Karena keduanya adalah atribut turunan (derived attribute) yang bisa dihitung langsung dari qty * harga atau tunai - (total_belanja - diskon). Menyimpannya secara fisik berisiko tidak sinkron jika data diubah.'
      }
    ]
  },
  {
    id: 'inner-join',
    order: 2,
    badge: 'Jobsheet 11 & Pertemuan 12',
    title: 'INNER JOIN (2, 3, dan 4 Tabel + Tabel Perantara)',
    subtitle: 'Menggabungkan tabel berdasarkan pasangan kunci PK = FK yang cocok di kedua sisi.',
    overview: [
      'INNER JOIN mengambil irisan (intersection) dari dua tabel: sebuah baris hanya tampil di hasil jika nilai kolom kunci di tabel kiri menemukan pasangan yang persis sama di tabel kanan.',
      'Pada db_toko, tabel nota tidak terhubung langsung ke tabel barang sehingga kita tidak bisa melompat langsung dari nota ke barang. Kita wajib melewati tabel perantara (bridge table) detail_nota: nota -> detail_nota -> barang.',
      'Rumus cepat ujian live: untuk menggabungkan N tabel, kamu butuh tepat N - 1 klausa JOIN ... ON. Jadi 2 tabel butuh 1 JOIN, 3 tabel butuh 2 JOIN, dan 4 tabel butuh 3 JOIN.'
    ],
    keyRules: [
      'Selalu beri alias pendek satu huruf untuk tiap tabel: nota n, kasir k, detail_nota d, barang b.',
      'Selalu tulis prefix alias di depan kolom yang muncul di lebih dari satu tabel (misalnya n.no_nota, k.id_kasir, b.kode_barang) untuk mencegah error #1052 ambiguous column.',
      'Jangan pernah menulis JOIN tanpa klausa ON. Tanpa ON akan terjadi Cartesian Product (perkalian semua baris, misal 10 nota x 6 kasir = 60 baris).',
      'Hati-hati Inflasi SUM: jika kamu menggabungkan nota dengan detail_nota, satu baris nota akan berulang sebanyak jumlah itemnya. Gunakan COUNT(DISTINCT n.no_nota) untuk menghitung nota dan SUM(d.qty * d.harga) untuk omzet.'
    ],
    syntaxPattern: `SELECT
  n.no_nota,
  n.tanggal,
  k.nama_kasir,
  b.nama_barang,
  d.qty,
  d.harga,
  (d.qty * d.harga) AS subtotal
FROM nota n
INNER JOIN kasir k ON n.id_kasir = k.id_kasir
INNER JOIN detail_nota d ON n.no_nota = d.no_nota
INNER JOIN barang b ON d.kode_barang = b.kode_barang
WHERE ...
ORDER BY ...;`,
    syntaxAnatomy: [
      {
        clause: 'FROM nota n',
        role: 'Tabel awal tempat relasi dimulai, diberi alias n.',
        example: 'FROM nota n'
      },
      {
        clause: 'INNER JOIN kasir k',
        role: 'Menambahkan tabel kedua; hanya baris yang cocok yang lolos.',
        example: 'INNER JOIN kasir k'
      },
      {
        clause: 'ON n.id_kasir = k.id_kasir',
        role: 'Kunci penghubung (FK tabel anak = PK tabel induk).',
        example: 'ON n.id_kasir = k.id_kasir'
      },
      {
        clause: '(d.qty * d.harga) AS subtotal',
        role: 'Kolom hitung turunan yang diberi nama alias rapi.',
        example: '(d.qty * d.harga) AS subtotal'
      },
      {
        clause: 'COUNT(DISTINCT n.no_nota)',
        role: 'Menghitung jumlah nota unik setelah JOIN 1-ke-banyak agar tidak dobel.',
        example: 'COUNT(DISTINCT n.no_nota)'
      }
    ],
    examples: [
      {
        title: 'INNER JOIN 2 Tabel: Nota + Nama Kasir',
        description: 'Menampilkan 10 transaksi nota beserta nama kasirnya (KS06 Arul tidak tampil karena tidak punya nota).',
        sql: `USE db_toko;

SELECT
  n.no_nota,
  n.tanggal,
  k.nama_kasir,
  n.total_belanja
FROM nota n
INNER JOIN kasir k ON n.id_kasir = k.id_kasir
ORDER BY n.no_nota ASC;`,
        takeaway: 'Hasil tepat 10 baris sesuai jumlah nota. Baris kasir tanpa nota otomatis tersaring.'
      },
      {
        title: 'INNER JOIN 4 Tabel Lengkap (Struk Nota 00024567)',
        description: 'Menyusun kembali struk belanja lengkap dari 4 tabel yang sudah dinormalisasi.',
        sql: `USE db_toko;

SELECT
  n.no_nota,
  n.tanggal,
  k.nama_kasir,
  b.nama_barang,
  d.qty,
  d.harga,
  (d.qty * d.harga) AS subtotal
FROM nota n
INNER JOIN kasir k ON n.id_kasir = k.id_kasir
INNER JOIN detail_nota d ON n.no_nota = d.no_nota
INNER JOIN barang b ON d.kode_barang = b.kode_barang
WHERE n.no_nota = '00024567'
ORDER BY b.nama_barang ASC;`,
        takeaway: '3 kali INNER JOIN menghubungkan keempat tabel dengan 3 kunci: id_kasir, no_nota, dan kode_barang.'
      }
    ],
    pitfalls: [
      {
        trap: 'Menulis SELECT no_nota FROM nota n INNER JOIN detail_nota d ... tanpa prefix n. atau d.',
        fix: 'Tambahkan alias di depan kolom kembar (n.no_nota) agar tidak terkena #1052 Column is ambiguous.'
      },
      {
        trap: 'Menghitung omzet kasir memakai SUM(n.total_belanja) setelah JOIN ke detail_nota.',
        fix: 'Karena 1 nota berulang per item, SUM(n.total_belanja) akan menggelembung. Hitung dari SUM(d.qty * d.harga) atau jangan JOIN ke detail_nota jika hanya butuh total_belanja.'
      }
    ],
    oralQAs: [
      {
        question: 'Apa bedanya menulis JOIN saja dengan INNER JOIN?',
        answer: 'Di SQL standar maupun MariaDB, JOIN tanpa kata kunci di depannya secara default adalah INNER JOIN. Namun menulis INNER JOIN secara eksplisit lebih jelas dan rapi saat ujian.'
      },
      {
        question: 'Kenapa tidak bisa langsung JOIN tabel nota dengan tabel barang?',
        answer: 'Karena nota dan barang berelasi Many-to-Many (1 nota berisi banyak barang, 1 barang bisa ada di banyak nota). Tidak ada kolom kunci bersama di antara keduanya, sehingga wajib melewati tabel perantara detail_nota.'
      }
    ]
  },
  {
    id: 'left-right-join',
    order: 3,
    badge: 'Pertemuan 12 (Outer Join)',
    title: 'LEFT JOIN, RIGHT JOIN, Pola IS NULL & COALESCE',
    subtitle: 'Mempertahankan data yang belum punya pasangan, mencari data kosong (anti-join), dan agregasi aman.',
    overview: [
      'Jika INNER JOIN hanya mengambil yang berpasangan, maka LEFT JOIN mempertahankan 100% baris tabel KIRI (setelah FROM) walaupun tidak punya pasangan di tabel kanan. Kolom dari tabel kanan yang kosong otomatis diisi NULL.',
      'RIGHT JOIN adalah cerminan persis dari LEFT JOIN: mempertahankan 100% baris tabel KANAN (setelah RIGHT JOIN), sedangkan kolom tabel kiri yang tidak cocok diisi NULL. Rumus ekuivalen: A LEFT JOIN B selalu sama hasilnya dengan B RIGHT JOIN A.',
      'Salah satu pertanyaan paling sering muncul saat ujian live adalah: "Tampilkan kasir yang belum pernah transaksi" atau "Tampilkan barang yang belum pernah terjual". Jawabannya memakai pola Anti-Join: LEFT JOIN + WHERE tabel_kanan.kunci IS NULL (atau RIGHT JOIN + WHERE tabel_kiri.kunci IS NULL).'
    ],
    keyRules: [
      'Aturan Emas 1 (IS NULL): Untuk mengecek nilai kosong di SQL, wajib pakai IS NULL atau IS NOT NULL. Menulis = NULL selalu menghasilkan 0 baris.',
      'Aturan Emas 2 (COUNT di Outer Join): Wajib pakai COUNT(n.no_nota), BUKAN COUNT(*). COUNT(*) ikut menghitung baris yang kolom kanannya NULL sebagai 1, padahal transaksinya 0.',
      'Aturan Emas 3 (COALESCE): SUM() pada baris yang seluruhnya NULL menghasilkan NULL, bukan 0. Bungkus selalu dengan COALESCE(SUM(n.total_belanja), 0).',
      'Aturan Emas 4 (Filter Tabel Kanan): Jika memakai LEFT JOIN, jangan memfilter kolom tabel kanan di WHERE (misal WHERE n.tanggal = \'2025-11-03\') karena baris NULL akan terbuang sehingga LEFT JOIN berubah jadi INNER JOIN. Pindahkan filter tabel kanan ke klausa ON.'
    ],
    syntaxPattern: `-- Pola 1: Cari data master yang belum ada di transaksi (Anti-Join)
SELECT k.id_kasir, k.nama_kasir
FROM kasir k
LEFT JOIN nota n ON k.id_kasir = n.id_kasir
WHERE n.no_nota IS NULL;

-- Pola 2: Rekap agregat semua master (0 bukan NULL)
SELECT
  k.id_kasir,
  k.nama_kasir,
  COUNT(n.no_nota) AS jumlah_nota,
  COALESCE(SUM(n.total_belanja), 0) AS total_omzet
FROM nota n
RIGHT JOIN kasir k ON n.id_kasir = k.id_kasir
GROUP BY k.id_kasir, k.nama_kasir;`,
    syntaxAnatomy: [
      {
        clause: 'FROM kasir k LEFT JOIN nota n',
        role: 'Semua 6 baris kasir (kiri) dipertahankan; KS06 Arul muncul dengan kolom nota = NULL.',
        example: 'FROM kasir k LEFT JOIN nota n'
      },
      {
        clause: 'FROM nota n RIGHT JOIN kasir k',
        role: 'Cerminan LEFT JOIN: semua 6 baris kasir (kanan) dipertahankan.',
        example: 'FROM nota n RIGHT JOIN kasir k'
      },
      {
        clause: 'WHERE n.no_nota IS NULL',
        role: 'Menyaring tepat baris yang tidak punya pasangan di tabel transaksi.',
        example: 'WHERE n.no_nota IS NULL'
      },
      {
        clause: 'COUNT(n.no_nota)',
        role: 'Hanya menghitung nilai non-NULL sehingga kasir tanpa transaksi bernilai 0.',
        example: 'COUNT(n.no_nota) AS jumlah_nota'
      },
      {
        clause: 'COALESCE(SUM(...), 0)',
        role: 'Mengganti hasil NULL dari SUM menjadi angka 0.',
        example: 'COALESCE(SUM(n.total_belanja), 0)'
      }
    ],
    comparison: {
      title: 'Perbandingan INNER vs LEFT vs RIGHT JOIN (kasir & nota di db_toko)',
      headers: ['Jenis JOIN', 'Baris yang Dipertahankan', 'Jumlah Baris di db_toko'],
      rows: [
        {
          item: 'kasir INNER JOIN nota',
          colA: 'Hanya kasir yang punya nota (irisan)',
          colB: '10 baris (KS06 Arul hilang)'
        },
        {
          item: 'kasir LEFT JOIN nota',
          colA: 'Semua kasir (kiri) + nota cocok',
          colB: '11 baris (KS06 Arul tampil dengan NULL)'
        },
        {
          item: 'nota RIGHT JOIN kasir',
          colA: 'Semua kasir (kanan) + nota cocok',
          colB: '11 baris (identik dengan kasir LEFT JOIN nota)'
        },
        {
          item: 'kasir LEFT JOIN nota + IS NULL',
          colA: 'Hanya kasir tanpa nota sama sekali',
          colB: '1 baris (KS06 Arul)'
        }
      ]
    },
    examples: [
      {
        title: 'LEFT JOIN + IS NULL: Kasir Belum Pernah Melayani Transaksi',
        description: 'Mencari kasir yang tidak memiliki catatan di tabel nota.',
        sql: `USE db_toko;

SELECT
  k.id_kasir,
  k.nama_kasir
FROM kasir k
LEFT JOIN nota n ON k.id_kasir = n.id_kasir
WHERE n.no_nota IS NULL;`,
        takeaway: 'Hasil tepat 1 baris: KS06 Arul.'
      },
      {
        title: 'RIGHT JOIN + GROUP BY + COALESCE: Rekap Semua Kasir',
        description: 'Tabel nota di kiri, RIGHT JOIN ke kasir di kanan agar KS06 Arul tetap tampil dengan 0 nota dan 0 omzet.',
        sql: `USE db_toko;

SELECT
  k.id_kasir,
  k.nama_kasir,
  COUNT(n.no_nota) AS jumlah_nota,
  COALESCE(SUM(n.total_belanja), 0) AS total_omzet
FROM nota n
RIGHT JOIN kasir k ON n.id_kasir = k.id_kasir
GROUP BY k.id_kasir, k.nama_kasir
ORDER BY total_omzet DESC, k.id_kasir ASC;`,
        takeaway: 'KS06 Arul tampil di paling bawah dengan jumlah_nota = 0 dan total_omzet = 0 (bukan 1 dan bukan NULL).'
      }
    ],
    pitfalls: [
      {
        trap: 'Memakai COUNT(*) pada kasir LEFT JOIN nota.',
        fix: 'KS06 Arul punya 1 baris hasil LEFT JOIN (dengan n.no_nota = NULL), jadi COUNT(*) salah melaporkannya sebagai 1 transaksi. Pakai COUNT(n.no_nota).'
      },
      {
        trap: "Menulis LEFT JOIN nota n ON ... WHERE n.tanggal = '2025-11-03'.",
        fix: "Filter WHERE pada kolom tabel kanan akan membuang baris NULL. Pindahkan syarat tanggal ke ON: LEFT JOIN nota n ON k.id_kasir = n.id_kasir AND n.tanggal = '2025-11-03'."
      }
    ],
    oralQAs: [
      {
        question: 'Kapan kita perlu memakai RIGHT JOIN kalau LEFT JOIN sudah bisa melakukan hal yang sama?',
        answer: 'Secara logika B RIGHT JOIN A ekuivalen dengan A LEFT JOIN B. RIGHT JOIN berguna saat query sudah terlanjur menulis tabel transaksi di FROM (atau rantai beberapa JOIN) dan kita ingin mempertahankan semua baris dari tabel master yang baru ditambahkan di akhir.'
      },
      {
        question: 'Kenapa baris kasir tanpa transaksi hilang waktu saya tambah WHERE n.diskon = 0 di LEFT JOIN?',
        answer: 'Karena pada baris tanpa pasangan, nilai n.diskon adalah NULL. Perbandingan NULL = 0 bernilai UNKNOWN (tidak lolos WHERE), sehingga LEFT JOIN secara tidak langsung berubah menjadi INNER JOIN.'
      }
    ]
  },
  {
    id: 'view',
    order: 4,
    badge: 'Jobsheet 13 (Bagian 1)',
    title: 'VIEW (Tabel Virtual, Atribut Turunan, Bersusun & Updatable)',
    subtitle: 'Menyimpan definisi query kompleks sebagai tabel virtual yang selalu live dan aman.',
    overview: [
      'VIEW adalah tabel virtual yang dibuat dari hasil pernyataan SELECT. VIEW tidak menyimpan salinan data fisik di disk, melainkan hanya menyimpan definisi query-nya saja. Setiap kali kamu menjalankan SELECT * FROM nama_view, database mengeksekusi query di balik VIEW tersebut terhadap data terbaru.',
      'Tiga manfaat utama VIEW yang sering ditanyakan dosen: (1) Menyederhanakan query JOIN 4 tabel yang panjang agar cukup dipanggil 1 baris; (2) Menyembunyikan kolom sensitif seperti diskon/tunai untuk keamanan akses; (3) Menyediakan atribut turunan konsisten seperti grand_total dan kembalian.',
      'VIEW bisa disusun di atas VIEW lain (nested VIEW, misalnya v_kasir_aktif_atas membaca FROM v_penjualan_kasir), tetapi hanya VIEW sederhana dari 1 tabel tanpa JOIN/GROUP BY/agregat yang bisa di-UPDATE (Updatable VIEW).'
    ],
    keyRules: [
      'Biasakan memakai CREATE OR REPLACE VIEW daripada CREATE VIEW biasa agar tidak terkena error #1050 (Table already exists) saat merevisi definisi VIEW.',
      'Semua kolom di dalam VIEW wajib punya nama unik (bebas #1060 duplicate column) dan semua ekspresi hitung wajib diberi alias AS yang jelas.',
      "Cek daftar VIEW dengan SHOW FULL TABLES WHERE Table_type = 'VIEW'; dan lihat definisi SQL aslinya dengan SHOW CREATE VIEW nama_view;.",
      'VIEW yang menggunakan JOIN, GROUP BY, HAVING, DISTINCT, UNION, atau fungsi agregat (SUM/COUNT/AVG) bersifat READ-ONLY. Jika dipaksa UPDATE akan muncul error #1288 (not updatable).'
    ],
    syntaxPattern: `-- Membuat atau memperbarui VIEW
CREATE OR REPLACE VIEW v_ringkas_nota AS
SELECT
  n.no_nota,
  n.tanggal,
  k.nama_kasir,
  n.total_belanja,
  n.diskon,
  (n.total_belanja - n.diskon) AS grand_total,
  n.tunai,
  (n.tunai - (n.total_belanja - n.diskon)) AS kembalian
FROM nota n
INNER JOIN kasir k ON n.id_kasir = k.id_kasir;

-- Memakai, memeriksa, dan menghapus VIEW
SELECT * FROM v_ringkas_nota WHERE diskon > 0;
SHOW FULL TABLES WHERE Table_type = 'VIEW';
SHOW CREATE VIEW v_ringkas_nota;
DROP VIEW IF EXISTS v_ringkas_nota;`,
    syntaxAnatomy: [
      {
        clause: 'CREATE OR REPLACE VIEW nama AS',
        role: 'Membuat VIEW baru atau langsung mengganti definisi VIEW lama dengan nama yang sama.',
        example: 'CREATE OR REPLACE VIEW v_ringkas_nota AS'
      },
      {
        clause: "SHOW FULL TABLES WHERE Table_type = 'VIEW'",
        role: 'Membedakan mana tabel fisik (BASE TABLE) dan mana tabel virtual (VIEW).',
        example: "SHOW FULL TABLES WHERE Table_type = 'VIEW';"
      },
      {
        clause: 'SHOW CREATE VIEW nama',
        role: 'Menampilkan kembali perintah SELECT yang tersimpan di dalam VIEW.',
        example: 'SHOW CREATE VIEW v_ringkas_nota;'
      },
      {
        clause: 'ALTER VIEW nama AS ...',
        role: 'Mengubah definisi VIEW yang sudah ada sebelumnya.',
        example: 'ALTER VIEW v_nota_publik AS ...'
      },
      {
        clause: 'DROP VIEW IF EXISTS nama',
        role: 'Menghapus definisi VIEW tanpa menghapus data di tabel dasar.',
        example: 'DROP VIEW IF EXISTS v_ringkas_nota;'
      }
    ],
    comparison: {
      title: 'Updatable VIEW vs Read-Only VIEW (Jobsheet 13)',
      headers: ['Jenis VIEW', 'Syarat Struktur', 'Perilaku saat UPDATE'],
      rows: [
        {
          item: 'Updatable VIEW (contoh: v_barang)',
          colA: '1 tabel dasar saja, tanpa JOIN, GROUP BY, DISTINCT, agregat, atau ekspresi hitung.',
          colB: 'Berhasil. Perubahan langsung tersimpan ke tabel dasar (barang).'
        },
        {
          item: 'Read-Only VIEW (contoh: v_penjualan_kasir)',
          colA: 'Memakai JOIN, GROUP BY, SUM/COUNT/AVG, DISTINCT, atau kolom turunan.',
          colB: 'Ditolak MariaDB dengan error #1288 (not updatable).'
        }
      ]
    },
    examples: [
      {
        title: 'Buat v_ringkas_nota lalu Query Langsung',
        description: 'Membuat VIEW dengan kolom grand_total & kembalian lalu menampilkan nota berdiskon.',
        sql: `USE db_toko;

CREATE OR REPLACE VIEW v_ringkas_nota AS
SELECT
  n.no_nota,
  n.tanggal,
  k.nama_kasir,
  n.total_belanja,
  n.diskon,
  (n.total_belanja - n.diskon) AS grand_total,
  n.tunai,
  (n.tunai - (n.total_belanja - n.diskon)) AS kembalian
FROM nota n
INNER JOIN kasir k ON n.id_kasir = k.id_kasir;

SELECT * FROM v_ringkas_nota WHERE diskon > 0;`,
        takeaway: 'Perhatikan nota 00024573 (grand_total 66000, kembalian 4000) dan 00024575 (grand_total 50000, kembalian 0).'
      },
      {
        title: 'Uji Coba Updatable vs Non-Updatable VIEW',
        description: 'Buat v_barang (1 tabel), cek di SHOW FULL TABLES, lalu lihat definisinya.',
        sql: `USE db_toko;

CREATE OR REPLACE VIEW v_barang AS
SELECT kode_barang, nama_barang FROM barang;

SHOW FULL TABLES WHERE Table_type = 'VIEW';
SHOW CREATE VIEW v_barang;`,
        takeaway: "Coba jalankan UPDATE v_barang SET nama_barang = 'Aqua Botol' WHERE kode_barang = 'BR001'; lalu cek SELECT * FROM barang; (jangan lupa Reset DB setelah eksperimen)."
      }
    ],
    pitfalls: [
      {
        trap: 'Memakai alias grand_total di dalam rumus kembalian pada SELECT yang sama.',
        fix: 'SQL tidak mengizinkan merujuk alias kolom di level SELECT yang sama. Tulis ulang rumusnya: (n.tunai - (n.total_belanja - n.diskon)) AS kembalian.'
      },
      {
        trap: 'Menghapus tabel dasar atau VIEW induk sementara masih ada VIEW anak yang bergantung padanya.',
        fix: 'VIEW bersusun bergantung pada VIEW dasarnya. Jika v_penjualan_kasir dihapus, v_kasir_aktif_atas akan error saat diakses.'
      }
    ],
    oralQAs: [
      {
        question: 'Kalau data di tabel nota berubah (INSERT/UPDATE), apakah kita perlu membuat ulang VIEW?',
        answer: 'Tidak perlu. VIEW tidak menyimpan salinan data, melainkan hanya menyimpan definisi SELECT. Begitu tabel dasar berubah, hasil SELECT dari VIEW langsung menampilkan data terbaru secara otomatis.'
      },
      {
        question: 'Apakah DROP VIEW akan menghapus data di tabel nota atau barang?',
        answer: 'Tidak. DROP VIEW hanya menghapus definisi query virtualnya saja; data asli pada tabel fisik tetap utuh 100%.'
      }
    ]
  },
  {
    id: 'subquery',
    order: 5,
    badge: 'Jobsheet 13 (Bagian 2)',
    title: 'SUBQUERY (WHERE, IN/NOT IN, EXISTS, Berkorelasi, FROM, SELECT)',
    subtitle: 'Query di dalam query untuk perbandingan agregat, uji keanggotaan, derived table, dan kalkulasi dinamis.',
    overview: [
      'SUBQUERY (nested query) adalah pernyataan SELECT yang disisipkan di dalam tanda kurung (...) pada pernyataan SQL lain. Subquery dapat diletakkan di tiga lokasi utama: klausa WHERE/HAVING, klausa FROM (disebut Derived Table), dan klausa SELECT.',
      'Pada subquery non-korelasi (contoh: WHERE total_belanja > (SELECT AVG(total_belanja) FROM nota)), subquery dalam dijalankan SEKALI lebih dulu, lalu nilainya dipakai oleh query luar. Pada subquery berkorelasi (contoh: EXISTS / NOT EXISTS atau nota tertinggi per kasir), subquery dalam merujuk alias tabel luar sehingga dievaluasi untuk tiap baris luar.',
      'Memahami kapan memilih JOIN, SUBQUERY, atau VIEW adalah kunci mendapatkan nilai sempurna pada sesi tanya-jawab ujian live.'
    ],
    keyRules: [
      'Subquery Skalar (=, >, <, >=, <=): WAJIB menghasilkan tepat 1 kolom dan maksimal 1 baris. Jika > 1 baris error #1242; jika > 1 kolom error #1241.',
      'Subquery Multi-Baris (IN / NOT IN): Boleh menghasilkan banyak baris, tetapi tetap wajib 1 kolom. Hati-hati jebakan NULL pada NOT IN (selalu tambah WHERE kolom IS NOT NULL atau pindah ke NOT EXISTS).',
      'EXISTS / NOT EXISTS: Hanya mengecek keberadaan baris (TRUE/FALSE), kebal terhadap NULL, dan WAJIB punya kondisi penghubung (korelasi) antara tabel dalam dan luar (WHERE n.id_kasir = k.id_kasir).',
      'Derived Table di FROM: Di MariaDB/MySQL WAJIB diberi alias tepat setelah tutup kurung ) seperti FROM (SELECT ...) AS t, jika lupa akan langsung kena error #1248.'
    ],
    syntaxPattern: `-- 1. Skalar di WHERE (> AVG / = MAX)
SELECT no_nota, total_belanja FROM nota
WHERE total_belanja > (SELECT AVG(total_belanja) FROM nota);

-- 2. Multi-baris IN / NOT IN
SELECT id_kasir, nama_kasir FROM kasir
WHERE id_kasir IN (SELECT id_kasir FROM nota WHERE diskon > 0);

-- 3. Correlated NOT EXISTS (kebal NULL)
SELECT k.id_kasir, k.nama_kasir FROM kasir k
WHERE NOT EXISTS (SELECT 1 FROM nota n WHERE n.id_kasir = k.id_kasir);

-- 4. Derived Table di FROM (wajib AS alias)
SELECT t.nama_kasir, t.total_omzet
FROM (
  SELECT k.nama_kasir, SUM(n.total_belanja) AS total_omzet
  FROM kasir k INNER JOIN nota n ON k.id_kasir = n.id_kasir
  GROUP BY k.id_kasir, k.nama_kasir
) AS t
WHERE t.total_omzet < 75000;`,
    syntaxAnatomy: [
      {
        clause: 'WHERE col > (SELECT AVG(...) ...)',
        role: 'Subquery skalar: membandingkan kolom terhadap 1 hasil agregat global.',
        example: 'WHERE total_belanja > (SELECT AVG(total_belanja) FROM nota)'
      },
      {
        clause: 'WHERE col IN (SELECT ...)',
        role: 'Menguji apakah nilai cocok dengan salah satu anggota daftar 1 kolom.',
        example: 'WHERE id_kasir IN (SELECT id_kasir FROM nota WHERE diskon > 0)'
      },
      {
        clause: 'WHERE NOT EXISTS (SELECT 1 ...)',
        role: 'Mengembalikan baris luar yang tidak menemukan 1 pun pasangan di subquery.',
        example: 'WHERE NOT EXISTS (SELECT 1 FROM nota n WHERE n.id_kasir = k.id_kasir)'
      },
      {
        clause: 'FROM (SELECT ...) AS t',
        role: 'Derived table: tabel sementara hasil query dalam yang wajib diberi alias.',
        example: 'FROM (SELECT ... GROUP BY ...) AS t'
      },
      {
        clause: 'SELECT ..., (SELECT COUNT(*) ...)',
        role: 'Scalar subquery di SELECT: menghitung 1 angka turunan untuk setiap baris luar.',
        example: '(SELECT COUNT(*) FROM nota n WHERE n.id_kasir = k.id_kasir)'
      }
    ],
    comparison: {
      title: 'Kapan Pakai JOIN vs SUBQUERY vs VIEW?',
      headers: ['Kebutuhan Soal', 'Pilihan Terbaik', 'Alasan Teknis untuk Ujian Lisan'],
      rows: [
        {
          item: 'Menampilkan kolom dari 2-4 tabel sekaligus',
          colA: 'INNER / LEFT / RIGHT JOIN',
          colB: 'Subquery di WHERE tidak bisa menampilkan kolom tabel dalam.'
        },
        {
          item: 'Membandingkan baris dengan AVG / MAX global',
          colA: 'Subquery Skalar di WHERE',
          colB: 'Fungsi agregat tidak boleh dipakai langsung di WHERE.'
        },
        {
          item: 'Mencari data master tanpa transaksi',
          colA: 'LEFT JOIN + IS NULL atau NOT EXISTS',
          colB: 'Keduanya aman terhadap nilai NULL (lebih aman dari NOT IN).'
        },
        {
          item: 'Agregat bertingkat seperti AVG(SUM(...))',
          colA: 'Subquery di FROM (Derived Table)',
          colB: 'SQL melarang agregat bersarang langsung di 1 level SELECT.'
        },
        {
          item: 'Query laporan panjang yang dipakai berulang',
          colA: 'CREATE OR REPLACE VIEW',
          colB: 'Definisi disimpan permanen di database agar query berikutnya singkat.'
        }
      ]
    },
    examples: [
      {
        title: 'Correlated Subquery: Nota Tertinggi Masing-Masing Kasir',
        description: 'Menemukan transaksi terbesar untuk setiap kasir aktif menggunakan alias nota n dan n2.',
        sql: `USE db_toko;

SELECT
  k.nama_kasir,
  n.no_nota,
  n.tanggal,
  n.total_belanja
FROM nota n
INNER JOIN kasir k ON n.id_kasir = k.id_kasir
WHERE n.total_belanja = (
  SELECT MAX(n2.total_belanja)
  FROM nota n2
  WHERE n2.id_kasir = n.id_kasir
)
ORDER BY n.total_belanja DESC;`,
        takeaway: 'Subquery dalam menghitung MAX khusus milik n.id_kasir pada baris yang sedang dicek.'
      },
      {
        title: 'Nested Derived Table: Kasir di Atas Rata-Rata Omzet Kasir',
        description: 'Menghitung rata-rata dari total omzet per kasir (81000) tanpa melanggar larangan AVG(SUM(...)).',
        sql: `USE db_toko;

SELECT
  k.id_kasir,
  k.nama_kasir,
  SUM(n.total_belanja) AS total_omzet
FROM kasir k
INNER JOIN nota n ON k.id_kasir = n.id_kasir
GROUP BY k.id_kasir, k.nama_kasir
HAVING SUM(n.total_belanja) > (
  SELECT AVG(t.omzet)
  FROM (
    SELECT SUM(total_belanja) AS omzet
    FROM nota
    GROUP BY id_kasir
  ) AS t
)
ORDER BY total_omzet DESC;`,
        takeaway: 'Tiga kasir melampaui rata-rata 81000: Jarwo (90500), Siti (89000), dan Rina (87500).'
      }
    ],
    pitfalls: [
      {
        trap: 'Memakai operator = pada subquery yang mengembalikan banyak baris (contoh: WHERE id_kasir = (SELECT id_kasir FROM nota)).',
        fix: 'Muncul error #1242 Subquery returns more than 1 row. Ganti = dengan IN, atau gunakan agregat seperti MAX()/AVG().'
      },
      {
        trap: 'Lupa syarat korelasi di dalam NOT EXISTS (SELECT 1 FROM nota).',
        fix: 'Tanpa WHERE n.id_kasir = k.id_kasir, EXISTS selalu TRUE karena tabel nota tidak kosong, sehingga NOT EXISTS mengembalikan 0 baris.'
      },
      {
        trap: 'Lupa alias pada derived table: SELECT * FROM (SELECT ... FROM nota).',
        fix: 'Tambahkan alias tepat setelah kurung tutup: FROM (SELECT ... FROM nota) AS t agar lolos MariaDB (#1248).'
      }
    ],
    oralQAs: [
      {
        question: 'Apa beda NOT IN dan NOT EXISTS saat mencari kasir yang belum transaksi?',
        answer: 'Jika kolom subquery bisa mengandung NULL, NOT IN akan gagal dan mengembalikan 0 baris karena perbandingan x != NULL menghasilkan UNKNOWN. NOT EXISTS hanya mengecek ada/tidaknya baris yang cocok sehingga 100% kebal terhadap NULL.'
      },
      {
        question: 'Kenapa kita tidak boleh langsung menulis SELECT AVG(SUM(total_belanja)) FROM nota GROUP BY id_kasir?',
        answer: 'SQL melarang fungsi agregat bersarang langsung dalam satu level query. Solusinya hitung SUM(total_belanja) per kasir dulu di dalam derived table FROM (...) AS t, lalu hitung AVG(t.omzet) di query luar.'
      }
    ]
  },
  {
    id: 'troubleshooting',
    order: 6,
    badge: 'Cheat Sheet Ujian Live',
    title: 'Kamus Error MariaDB & Pertahanan Tanya-Jawab Dosen',
    subtitle: 'Daftar lengkap kode error paling sering muncul saat praktikum dan cara memperbaikinya dalam 10 detik.',
    overview: [
      'Saat ujian live coding, error di terminal bukan akhir dunia asalkan kamu langsung mengenali arti kode error-nya. Di bawah ini adalah 9 kode error MariaDB/MySQL yang paling sering muncul di Jobsheet 11, Pertemuan 12, dan Jobsheet 13.',
      'Sandbox ini sudah diprogram untuk menampilkan kode error MariaDB yang sesuai (#1046, #1052, #1050, #1060, #1288, #1242, #1241, dan peringatan #1248) agar kamu terbiasa membaca dan memperbaikinya sebelum hari ujian.'
    ],
    keyRules: [
      'Baca pesan error dari belakang ke depan: biasanya MariaDB langsung menyebutkan nama kolom atau tabel yang bermasalah.',
      'Jika hasil query 0 baris padahal tidak error: curigai 3 hal (1) pakai = NULL bukan IS NULL, (2) filter teks typo atau beda huruf besar/kecil, (3) NOT IN terkena nilai NULL atau lupa korelasi di NOT EXISTS.',
      'Jika jumlah baris membengkak terlalu banyak: curigai 2 hal (1) lupa klausa ON pada JOIN, (2) JOIN 1-ke-banyak ke detail_nota tanpa COUNT(DISTINCT).'
    ],
    syntaxPattern: `-- Checklist 5 Detik Sebelum Tekan Enter Saat Ujian Live:
-- 1. Sudah jalankan USE db_toko; ?
-- 2. Kolom kembar (no_nota, id_kasir, kode_barang) pakai alias?
-- 3. Setiap JOIN sudah memiliki klausa ON (PK = FK)?
-- 4. Semua kolom non-agregat di SELECT masuk GROUP BY?
-- 5. Setiap derived table FROM (SELECT ...) sudah diberi AS alias?`,
    syntaxAnatomy: [
      {
        clause: '#1046',
        role: 'Belum memilih database aktif -> jalankan USE db_toko;',
        example: 'USE db_toko;'
      },
      {
        clause: '#1052',
        role: 'Kolom ambigu muncul di >= 2 tabel -> tambah alias tabel.',
        example: 'n.no_nota'
      },
      {
        clause: '#1055',
        role: 'Kolom SELECT tidak ada di GROUP BY -> masukkan ke GROUP BY.',
        example: 'GROUP BY k.id_kasir, k.nama_kasir'
      },
      {
        clause: '#1288',
        role: 'VIEW read-only dicoba UPDATE -> hanya VIEW 1 tabel polos yang bisa di-UPDATE.',
        example: 'UPDATE tabel_asli SET ...'
      },
      {
        clause: '#1242 / #1248',
        role: 'Subquery > 1 baris pakai = (ganti IN) / Derived table lupa AS alias.',
        example: 'FROM (SELECT ...) AS t'
      }
    ],
    examples: [
      {
        title: 'Demo Sengaja Picu Error #1052 (Ambiguous Column)',
        description: 'Coba jalankan query ini untuk melihat pesan error #1052, lalu perbaiki dengan menambah n.no_nota.',
        sql: `USE db_toko;

SELECT no_nota, qty
FROM nota n
INNER JOIN detail_nota d ON n.no_nota = d.no_nota;`,
        takeaway: 'Setelah muncul #1052, ubah SELECT no_nota menjadi SELECT n.no_nota lalu jalankan ulang.'
      },
      {
        title: 'Demo Sengaja Picu Error #1242 (Subquery > 1 Baris)',
        description: 'Operator = tidak menerima subquery multi-baris. Ubah = menjadi IN untuk memperbaikinya.',
        sql: `USE db_toko;

SELECT id_kasir, nama_kasir
FROM kasir
WHERE id_kasir = (SELECT id_kasir FROM nota WHERE diskon > 0);`,
        takeaway: 'Ubah tanda = menjadi IN agar langsung menampilkan KS02 Jarwo dan KS04 Rina.'
      }
    ],
    pitfalls: [
      {
        trap: 'Panik saat muncul error di depan dosen lalu menghapus seluruh query.',
        fix: 'Jangan hapus query. Cukup baca kode error-nya, perbaiki tepat di klausa yang ditunjuk (alias, GROUP BY, IN, atau AS t), lalu jalankan ulang.'
      }
    ],
    oralQAs: [
      {
        question: 'Kalau dosen bilang: "Coba ubah query INNER JOIN ini supaya kasir yang belum pernah melayani tetap muncul dengan angka 0", bagian mana saja yang diubah?',
        answer: 'Tiga bagian tepat: (1) Ganti INNER JOIN menjadi LEFT JOIN (pastikan kasir di sisi kiri), (2) Pastikan COUNT memakai COUNT(n.no_nota) bukan COUNT(*), dan (3) Bungkus SUM dengan COALESCE(SUM(n.total_belanja), 0).'
      },
      {
        question: 'Kalau dosen bilang: "Simpan query ini supaya besok tinggal panggil SELECT * FROM ... tanpa nulis JOIN lagi", apa perintahnya?',
        answer: "Tambahkan CREATE OR REPLACE VIEW nama_view AS tepat di atas pernyataan SELECT tersebut, lalu uji dengan SELECT * FROM nama_view; dan cek dengan SHOW FULL TABLES WHERE Table_type = 'VIEW';."
      }
    ]
  }
];

export const MARIADB_ERROR_GUIDE: MariaDbErrorGuideItem[] = [
  {
    code: '#1046',
    name: 'No database selected',
    cause: 'Menjalankan SELECT/CREATE VIEW sebelum memilih database aktif.',
    wrongSql: 'SELECT * FROM nota;',
    fixedSql: 'USE db_toko;\nSELECT * FROM nota;'
  },
  {
    code: '#1052',
    name: 'Column in field list is ambiguous',
    cause: 'Kolom (seperti no_nota, id_kasir, kode_barang) ada di lebih dari 1 tabel yang di-JOIN tanpa prefix alias.',
    wrongSql: 'SELECT no_nota FROM nota n INNER JOIN detail_nota d ON n.no_nota = d.no_nota;',
    fixedSql: 'SELECT n.no_nota FROM nota n INNER JOIN detail_nota d ON n.no_nota = d.no_nota;'
  },
  {
    code: '#1055',
    name: 'Expression not in GROUP BY',
    cause: 'Ada kolom non-agregat di SELECT yang lupa dicantumkan pada klausa GROUP BY (mode ONLY_FULL_GROUP_BY).',
    wrongSql: 'SELECT k.id_kasir, k.nama_kasir, COUNT(n.no_nota) FROM kasir k LEFT JOIN nota n ON k.id_kasir = n.id_kasir GROUP BY k.id_kasir;',
    fixedSql: 'SELECT k.id_kasir, k.nama_kasir, COUNT(n.no_nota) FROM kasir k LEFT JOIN nota n ON k.id_kasir = n.id_kasir GROUP BY k.id_kasir, k.nama_kasir;'
  },
  {
    code: '#1050',
    name: 'Table / View already exists',
    cause: 'Menjalankan CREATE VIEW dengan nama VIEW yang sudah pernah dibuat sebelumnya.',
    wrongSql: 'CREATE VIEW v_ringkas_nota AS SELECT ...;',
    fixedSql: 'CREATE OR REPLACE VIEW v_ringkas_nota AS SELECT ...;'
  },
  {
    code: '#1060',
    name: 'Duplicate column name',
    cause: 'Di dalam CREATE VIEW terdapat dua kolom dengan nama identik (misal n.no_nota dan d.no_nota tanpa alias).',
    wrongSql: 'CREATE VIEW v_tes AS SELECT n.no_nota, d.no_nota FROM nota n JOIN detail_nota d ON n.no_nota = d.no_nota;',
    fixedSql: 'CREATE OR REPLACE VIEW v_tes AS SELECT n.no_nota, d.kode_barang FROM nota n JOIN detail_nota d ON n.no_nota = d.no_nota;'
  },
  {
    code: '#1288',
    name: 'Target table of UPDATE is not updatable',
    cause: 'Mencoba UPDATE/DELETE pada VIEW yang memakai JOIN, GROUP BY, agregat, DISTINCT, atau kolom turunan.',
    wrongSql: "UPDATE v_penjualan_kasir SET total_penjualan = 100000 WHERE id_kasir = 'KS01';",
    fixedSql: "UPDATE nota SET total_belanja = 60000 WHERE no_nota = '00024567'; -- Ubah di tabel dasar"
  },
  {
    code: '#1242',
    name: 'Subquery returns more than 1 row',
    cause: 'Operator perbandingan skalar (=, >, <) menerima subquery yang mengembalikan banyak baris.',
    wrongSql: 'SELECT * FROM kasir WHERE id_kasir = (SELECT id_kasir FROM nota);',
    fixedSql: 'SELECT * FROM kasir WHERE id_kasir IN (SELECT id_kasir FROM nota);'
  },
  {
    code: '#1241',
    name: 'Operand should contain 1 column(s)',
    cause: 'Subquery di dalam WHERE/SELECT mengembalikan lebih dari 1 kolom.',
    wrongSql: 'SELECT * FROM kasir WHERE id_kasir IN (SELECT id_kasir, no_nota FROM nota);',
    fixedSql: 'SELECT * FROM kasir WHERE id_kasir IN (SELECT id_kasir FROM nota);'
  },
  {
    code: '#1248',
    name: 'Every derived table must have its own alias',
    cause: 'Subquery di klausa FROM (...) tidak diberi nama alias (AS t) setelah tanda tutup kurung.',
    wrongSql: 'SELECT * FROM (SELECT id_kasir, SUM(total_belanja) AS omzet FROM nota GROUP BY id_kasir);',
    fixedSql: 'SELECT * FROM (SELECT id_kasir, SUM(total_belanja) AS omzet FROM nota GROUP BY id_kasir) AS t;'
  }
];
