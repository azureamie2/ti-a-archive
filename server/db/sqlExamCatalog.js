/**
 * 30 Progressive Live-Exam SQL Questions for db_toko (Jobsheet 11, Pertemuan 12, Jobsheet 13).
 * Ordered from basic 2-table INNER JOIN (#1) up to combined VIEW + LEFT JOIN + Subquery (#30).
 */

const SQL_EXAM_QUESTIONS = [
  {
    id: 1,
    title: 'INNER JOIN 2 Tabel: Nota dan Nama Kasir',
    difficulty: 'Dasar',
    topic: 'INNER JOIN',
    targetDb: 'db_toko',
    verifyType: 'select',
    orderSensitive: true,
    requiredPattern: '\\bJOIN\\b',
    requiredPatternMessage: 'Gunakan INNER JOIN untuk menggabungkan tabel nota dan kasir.',
    prompt:
      'Tampilkan semua transaksi nota beserta nama kasir yang melayaninya. Kolom yang diminta: no_nota, tanggal, nama_kasir, dan total_belanja. Urutkan berdasarkan no_nota dari terkecil ke terbesar (ASC).',
    requiredColumns: ['no_nota', 'tanggal', 'nama_kasir', 'total_belanja'],
    hint: 'Hubungkan tabel nota (alias n) dengan tabel kasir (alias k) memakai INNER JOIN ON n.id_kasir = k.id_kasir.',
    solutionSql: `SELECT
  n.no_nota,
  n.tanggal,
  k.nama_kasir,
  n.total_belanja
FROM nota n
INNER JOIN kasir k ON n.id_kasir = k.id_kasir
ORDER BY n.no_nota ASC;`,
    syntaxBreakdown: [
      { clause: 'FROM nota n', explanation: 'Menetapkan tabel nota sebagai tabel utama dengan alias pendek n.' },
      { clause: 'INNER JOIN kasir k', explanation: 'Menggabungkan tabel kasir (alias k) dan hanya mengambil baris yang punya pasangan cocok.' },
      { clause: 'ON n.id_kasir = k.id_kasir', explanation: 'Syarat pencocokan Foreign Key id_kasir di nota dengan Primary Key id_kasir di kasir.' },
      { clause: 'ORDER BY n.no_nota ASC', explanation: 'Mengurutkan hasil berdasarkan nomor nota secara menaik.' }
    ],
    oralDefense:
      'Kenapa pakai INNER JOIN? Karena kita hanya menampilkan nota yang punya kasir valid, dan relasi dihubungkan lewat kolom kunci id_kasir (FK di nota = PK di kasir). Kasir KS06 Arul tidak muncul karena belum punya nota.'
  },
  {
    id: 2,
    title: 'INNER JOIN 2 Tabel + Filter Kasir Tertentu',
    difficulty: 'Dasar',
    topic: 'INNER JOIN',
    targetDb: 'db_toko',
    verifyType: 'select',
    orderSensitive: true,
    requiredPattern: '\\bJOIN\\b',
    requiredPatternMessage: 'Gunakan JOIN antara tabel nota dan kasir, lalu saring nama kasir di WHERE.',
    prompt:
      "Tampilkan no_nota, tanggal, nama_kasir, dan total_belanja khusus untuk transaksi yang dilayani oleh kasir bernama 'Siti'. Urutkan berdasarkan no_nota ASC.",
    requiredColumns: ['no_nota', 'tanggal', 'nama_kasir', 'total_belanja'],
    hint: "Gabungkan nota dan kasir seperti soal 1, lalu tambahkan WHERE k.nama_kasir = 'Siti' sebelum ORDER BY.",
    solutionSql: `SELECT
  n.no_nota,
  n.tanggal,
  k.nama_kasir,
  n.total_belanja
FROM nota n
INNER JOIN kasir k ON n.id_kasir = k.id_kasir
WHERE k.nama_kasir = 'Siti'
ORDER BY n.no_nota ASC;`,
    syntaxBreakdown: [
      { clause: 'INNER JOIN kasir k ON n.id_kasir = k.id_kasir', explanation: 'Mengambil nama_kasir dari tabel kasir karena tabel nota hanya menyimpan id_kasir.' },
      { clause: "WHERE k.nama_kasir = 'Siti'", explanation: 'Menyaring hasil gabungan agar hanya transaksi milik kasir Siti yang tampil.' },
      { clause: 'ORDER BY n.no_nota ASC', explanation: 'Mengurutkan nomor nota secara menaik (selalu ditulis setelah WHERE).' }
    ],
    oralDefense:
      'Urutan klausa SQL wajib diingat saat ujian live: SELECT -> FROM -> JOIN ... ON -> WHERE -> ORDER BY. Filter teks string selalu memakai tanda kutip tunggal.'
  },
  {
    id: 3,
    title: 'INNER JOIN 2 Tabel + Kolom Hitung Subtotal',
    difficulty: 'Dasar',
    topic: 'INNER JOIN',
    targetDb: 'db_toko',
    verifyType: 'select',
    orderSensitive: true,
    requiredPattern: '\\bJOIN\\b',
    requiredPatternMessage: 'Gunakan JOIN antara detail_nota dan barang.',
    prompt:
      "Tampilkan rincian item belanja khusus untuk no_nota = '00024567' dengan kolom: no_nota, nama_barang, qty, harga, dan subtotal (hasil qty * harga). Urutkan berdasarkan nama_barang secara alfabetis (ASC).",
    requiredColumns: ['no_nota', 'nama_barang', 'qty', 'harga', 'subtotal'],
    hint: 'Gabungkan detail_nota (d) dengan barang (b) lewat kode_barang, lalu buat kolom hitung (d.qty * d.harga) AS subtotal.',
    solutionSql: `SELECT
  d.no_nota,
  b.nama_barang,
  d.qty,
  d.harga,
  (d.qty * d.harga) AS subtotal
FROM detail_nota d
INNER JOIN barang b ON d.kode_barang = b.kode_barang
WHERE d.no_nota = '00024567'
ORDER BY b.nama_barang ASC;`,
    syntaxBreakdown: [
      { clause: 'FROM detail_nota d INNER JOIN barang b', explanation: 'detail_nota menyimpan kode_barang, qty, dan harga; barang menyediakan nama_barang.' },
      { clause: '(d.qty * d.harga) AS subtotal', explanation: 'Derived attribute (kolom turunan) yang dihitung langsung saat query dijalankan dan diberi alias subtotal.' },
      { clause: "WHERE d.no_nota = '00024567'", explanation: 'Menyaring hanya baris rincian milik nota 00024567.' }
    ],
    oralDefense:
      'Kenapa subtotal tidak disimpan di tabel detail_nota? Karena skema db_toko sudah dinormalisasi (BCNF): subtotal adalah atribut turunan dari qty * harga sehingga cukup dihitung di SELECT agar tidak menimbulkan anomali data.'
  },
  {
    id: 4,
    title: 'INNER JOIN 3 Tabel: Riwayat Pembelian Indomie Goreng',
    difficulty: 'Dasar',
    topic: 'INNER JOIN',
    targetDb: 'db_toko',
    verifyType: 'select',
    orderSensitive: true,
    requiredPattern: '\\bJOIN\\b[\\s\\S]*\\bJOIN\\b',
    requiredPatternMessage: 'Soal ini membutuhkan minimal 2 klausa JOIN (3 tabel: nota, detail_nota, barang).',
    prompt:
      "Tampilkan seluruh transaksi pembelian barang 'Indomie Goreng' dengan kolom: no_nota, tanggal, nama_barang, qty, harga, dan subtotal (qty * harga). Urutkan berdasarkan no_nota ASC.",
    requiredColumns: ['no_nota', 'tanggal', 'nama_barang', 'qty', 'harga', 'subtotal'],
    hint: 'Tabel nota dan barang tidak terhubung langsung! Lewati tabel perantara detail_nota: nota -> detail_nota -> barang.',
    solutionSql: `SELECT
  n.no_nota,
  n.tanggal,
  b.nama_barang,
  d.qty,
  d.harga,
  (d.qty * d.harga) AS subtotal
FROM nota n
INNER JOIN detail_nota d ON n.no_nota = d.no_nota
INNER JOIN barang b ON d.kode_barang = b.kode_barang
WHERE b.nama_barang = 'Indomie Goreng'
ORDER BY n.no_nota ASC;`,
    syntaxBreakdown: [
      { clause: 'INNER JOIN detail_nota d ON n.no_nota = d.no_nota', explanation: 'detail_nota menjadi jembatan (bridge table) karena nota tidak punya kode_barang.' },
      { clause: 'INNER JOIN barang b ON d.kode_barang = b.kode_barang', explanation: 'Dari detail_nota baru bisa melompat ke tabel barang untuk mengambil nama_barang.' },
      { clause: 'n.no_nota (pakai prefix alias)', explanation: 'Wajib memakai alias n.no_nota atau d.no_nota agar tidak terkena error #1052 ambiguous column.' }
    ],
    oralDefense:
      'Kenapa harus melibatkan detail_nota padahal yang diminta cuma tanggal dari nota dan nama_barang dari barang? Karena relasi nota dan barang adalah Many-to-Many (M:N), sehingga wajib melewati tabel perantara detail_nota.'
  },
  {
    id: 5,
    title: 'INNER JOIN 3 Tabel + Filter Tanggal Transaksi',
    difficulty: 'Dasar',
    topic: 'INNER JOIN',
    targetDb: 'db_toko',
    verifyType: 'select',
    orderSensitive: true,
    requiredPattern: '\\bJOIN\\b[\\s\\S]*\\bJOIN\\b',
    requiredPatternMessage: 'Gabungkan 3 tabel (nota, kasir, detail_nota) dengan dua JOIN.',
    prompt:
      "Tampilkan no_nota, tanggal, nama_kasir, kode_barang, qty, dan harga untuk semua item yang terjual pada tanggal '2025-11-06'. Urutkan berdasarkan no_nota ASC lalu kode_barang ASC.",
    requiredColumns: ['no_nota', 'tanggal', 'nama_kasir', 'kode_barang', 'qty', 'harga'],
    hint: "Gabungkan nota -> kasir dan nota -> detail_nota, lalu filter WHERE n.tanggal = '2025-11-06'.",
    solutionSql: `SELECT
  n.no_nota,
  n.tanggal,
  k.nama_kasir,
  d.kode_barang,
  d.qty,
  d.harga
FROM nota n
INNER JOIN kasir k ON n.id_kasir = k.id_kasir
INNER JOIN detail_nota d ON n.no_nota = d.no_nota
WHERE n.tanggal = '2025-11-06'
ORDER BY n.no_nota ASC, d.kode_barang ASC;`,
    syntaxBreakdown: [
      { clause: 'INNER JOIN kasir k ON n.id_kasir = k.id_kasir', explanation: 'Menarik nama_kasir yang melayani nota pada tanggal tersebut.' },
      { clause: 'INNER JOIN detail_nota d ON n.no_nota = d.no_nota', explanation: 'Menarik rincian kode_barang, qty, dan harga untuk tiap nota.' },
      { clause: 'ORDER BY n.no_nota ASC, d.kode_barang ASC', explanation: 'Pengurutan dua tingkat: urut nomor nota dulu, lalu kode barang di dalam nota yang sama.' }
    ],
    oralDefense:
      'Satu baris nota akan berpasangan dengan beberapa baris detail_nota, sehingga tanggal 2025-11-06 yang punya 2 nota (00024573 dan 00024574) menghasilkan 5 baris item detail.'
  },
  {
    id: 6,
    title: 'INNER JOIN 4 Tabel Lengkap: Struk Nota Berdiskon',
    difficulty: 'Menengah',
    topic: 'INNER JOIN',
    targetDb: 'db_toko',
    verifyType: 'select',
    orderSensitive: true,
    requiredPattern: '\\bJOIN\\b[\\s\\S]*\\bJOIN\\b[\\s\\S]*\\bJOIN\\b',
    requiredPatternMessage: 'Gabungkan keempat tabel (nota, kasir, detail_nota, barang) dengan 3 klausa JOIN.',
    prompt:
      'Gabungkan keempat tabel (nota, kasir, detail_nota, barang) untuk menampilkan struk lengkap khusus nota yang memiliki diskon (n.diskon > 0). Kolom: no_nota, tanggal, nama_kasir, nama_barang, qty, harga, subtotal. Urutkan no_nota ASC lalu nama_barang ASC.',
    requiredColumns: ['no_nota', 'tanggal', 'nama_kasir', 'nama_barang', 'qty', 'harga', 'subtotal'],
    hint: 'Rantai JOIN 4 tabel: FROM nota n -> JOIN kasir k -> JOIN detail_nota d -> JOIN barang b, lalu WHERE n.diskon > 0.',
    solutionSql: `SELECT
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
WHERE n.diskon > 0
ORDER BY n.no_nota ASC, b.nama_barang ASC;`,
    syntaxBreakdown: [
      { clause: 'nota -> kasir (id_kasir)', explanation: 'JOIN pertama mengambil nama kasir dari master kasir.' },
      { clause: 'nota -> detail_nota (no_nota)', explanation: 'JOIN kedua memecah nota menjadi daftar item yang dibeli.' },
      { clause: 'detail_nota -> barang (kode_barang)', explanation: 'JOIN ketiga menerjemahkan kode_barang menjadi nama_barang.' },
      { clause: 'WHERE n.diskon > 0', explanation: 'Menyaring hanya transaksi yang mendapatkan potongan diskon (nota 00024573 dan 00024575).' }
    ],
    oralDefense:
      'Untuk menggabungkan N tabel diperlukan N-1 kondisi JOIN ON. Jadi 4 tabel di db_toko butuh tepat 3 kali INNER JOIN dengan 3 pasang kunci relasi yang jelas.'
  },
  {
    id: 7,
    title: 'LEFT JOIN: Semua Kasir Beserta Transaksinya',
    difficulty: 'Menengah',
    topic: 'LEFT JOIN',
    targetDb: 'db_toko',
    verifyType: 'select',
    orderSensitive: true,
    requiredPattern: '\\bLEFT\\s+(?:OUTER\\s+)?JOIN\\b',
    requiredPatternMessage: 'Gunakan LEFT JOIN dengan tabel kasir di sisi kiri.',
    prompt:
      'Tampilkan SELURUH kasir beserta nomor nota dan tanggal transaksinya. Kasir yang belum pernah melayani transaksi tetap harus muncul (dengan NULL pada no_nota dan tanggal). Kolom: id_kasir, nama_kasir, no_nota, tanggal. Urutkan id_kasir ASC lalu no_nota ASC.',
    requiredColumns: ['id_kasir', 'nama_kasir', 'no_nota', 'tanggal'],
    hint: 'Letakkan tabel kasir di kiri (FROM kasir k) lalu LEFT JOIN nota n ON k.id_kasir = n.id_kasir.',
    solutionSql: `SELECT
  k.id_kasir,
  k.nama_kasir,
  n.no_nota,
  n.tanggal
FROM kasir k
LEFT JOIN nota n ON k.id_kasir = n.id_kasir
ORDER BY k.id_kasir ASC, n.no_nota ASC;`,
    syntaxBreakdown: [
      { clause: 'FROM kasir k', explanation: 'Tabel kasir diletakkan di kiri karena kita ingin mempertahankan 100% baris kasir.' },
      { clause: 'LEFT JOIN nota n ON k.id_kasir = n.id_kasir', explanation: 'Baris kasir yang tidak punya pasangan di nota (KS06 Arul) tetap tampil dengan kolom nota berisi NULL.' },
      { clause: 'Total 11 baris', explanation: '10 baris transaksi cocok + 1 baris kasir KS06 Arul yang kolom no_nota dan tanggal-nya NULL.' }
    ],
    oralDefense:
      'Beda INNER JOIN vs LEFT JOIN: INNER JOIN membuang KS06 Arul karena tidak ada pasangannya di nota (hasil 10 baris). LEFT JOIN mempertahankan seluruh baris tabel kiri (kasir) dan mengisi kolom kanan yang kosong dengan NULL (hasil 11 baris).'
  },
  {
    id: 8,
    title: 'LEFT JOIN + IS NULL: Kasir Belum Pernah Melayani Transaksi',
    difficulty: 'Menengah',
    topic: 'LEFT JOIN',
    targetDb: 'db_toko',
    verifyType: 'select',
    orderSensitive: false,
    requiredPattern: '\\bLEFT\\s+(?:OUTER\\s+)?JOIN\\b[\\s\\S]*\\bIS\\s+NULL\\b',
    requiredPatternMessage: 'Gunakan pola LEFT JOIN diikuti WHERE ... IS NULL.',
    prompt:
      'Gunakan pola LEFT JOIN + IS NULL untuk menemukan kasir yang sama sekali belum pernah melayani transaksi nota. Tampilkan kolom: id_kasir dan nama_kasir.',
    requiredColumns: ['id_kasir', 'nama_kasir'],
    hint: 'LEFT JOIN kasir ke nota, lalu saring WHERE n.no_nota IS NULL (jangan pakai = NULL!).',
    solutionSql: `SELECT
  k.id_kasir,
  k.nama_kasir
FROM kasir k
LEFT JOIN nota n ON k.id_kasir = n.id_kasir
WHERE n.no_nota IS NULL;`,
    syntaxBreakdown: [
      { clause: 'LEFT JOIN nota n', explanation: 'Mempertahankan semua kasir; kasir tanpa nota akan memiliki n.no_nota = NULL.' },
      { clause: 'WHERE n.no_nota IS NULL', explanation: 'Anti-join pattern: menyaring khusus baris kiri yang tidak menemukan pasangan di tabel kanan.' },
      { clause: 'IS NULL (bukan = NULL)', explanation: 'Di SQL, perbandingan = NULL selalu bernilai UNKNOWN/false; cek nilai kosong wajib pakai IS NULL.' }
    ],
    oralDefense:
      'Pola LEFT JOIN + WHERE tabel_kanan.PK IS NULL adalah teknik paling klasik untuk mencari data master yang belum dipakai di tabel transaksi. Hasilnya KS06 Arul.'
  },
  {
    id: 9,
    title: 'LEFT JOIN + IS NULL: Barang Belum Pernah Terjual',
    difficulty: 'Menengah',
    topic: 'LEFT JOIN',
    targetDb: 'db_toko',
    verifyType: 'select',
    orderSensitive: false,
    requiredPattern: '\\bLEFT\\s+(?:OUTER\\s+)?JOIN\\b[\\s\\S]*\\bIS\\s+NULL\\b',
    requiredPatternMessage: 'Gunakan LEFT JOIN dari barang ke detail_nota dengan WHERE ... IS NULL.',
    prompt:
      'Gunakan LEFT JOIN dan IS NULL untuk mencari barang yang belum pernah terjual satu kali pun di tabel detail_nota. Tampilkan kolom: kode_barang dan nama_barang.',
    requiredColumns: ['kode_barang', 'nama_barang'],
    hint: 'FROM barang b LEFT JOIN detail_nota d ON b.kode_barang = d.kode_barang WHERE d.kode_barang IS NULL.',
    solutionSql: `SELECT
  b.kode_barang,
  b.nama_barang
FROM barang b
LEFT JOIN detail_nota d ON b.kode_barang = d.kode_barang
WHERE d.kode_barang IS NULL;`,
    syntaxBreakdown: [
      { clause: 'FROM barang b LEFT JOIN detail_nota d', explanation: 'Semua 6 barang dipertahankan di sisi kiri; barang tanpa penjualan akan menghasilkan NULL di sisi kanan.' },
      { clause: 'WHERE d.kode_barang IS NULL', explanation: 'Mengambil tepat barang yang tidak punya catatan di detail_nota (BR006 Chitato).' }
    ],
    oralDefense:
      'Tabel master (barang) ditaruh di kiri karena kita mencari master yang belum ada di tabel transaksi (detail_nota). Jika kolom kunci kanan NULL, artinya barang tersebut belum pernah masuk nota mana pun.'
  },
  {
    id: 10,
    title: 'RIGHT JOIN + IS NULL: Barang Belum Terjual (Detail di Kiri)',
    difficulty: 'Menengah',
    topic: 'RIGHT JOIN',
    targetDb: 'db_toko',
    verifyType: 'select',
    orderSensitive: false,
    requiredPattern: '\\bRIGHT\\s+(?:OUTER\\s+)?JOIN\\b',
    requiredPatternMessage: 'Soal ini mewajibkan penggunaan RIGHT JOIN dengan detail_nota di sisi kiri.',
    prompt:
      'Letakkan tabel detail_nota di sisi kiri (FROM detail_nota d) lalu gunakan RIGHT JOIN barang b untuk menemukan barang yang belum pernah terjual. Tampilkan kolom: kode_barang dan nama_barang.',
    requiredColumns: ['kode_barang', 'nama_barang'],
    hint: 'RIGHT JOIN mempertahankan semua baris tabel kanan (barang). Saring WHERE d.no_nota IS NULL.',
    solutionSql: `SELECT
  b.kode_barang,
  b.nama_barang
FROM detail_nota d
RIGHT JOIN barang b ON d.kode_barang = b.kode_barang
WHERE d.no_nota IS NULL;`,
    syntaxBreakdown: [
      { clause: 'FROM detail_nota d RIGHT JOIN barang b', explanation: 'RIGHT JOIN adalah cerminan dari LEFT JOIN: seluruh baris tabel KANAN (barang) dipertahankan.' },
      { clause: 'WHERE d.no_nota IS NULL', explanation: 'Karena detail_nota berada di sisi kiri, kolom yang bernilai NULL saat tidak cocok adalah kolom milik d.' }
    ],
    oralDefense:
      'RIGHT JOIN adalah kebalikan posisi dari LEFT JOIN: A LEFT JOIN B selalu ekuivalen dengan B RIGHT JOIN A. Saat ujian, jika dosen minta tetap menaruh tabel transaksi di FROM, gunakan RIGHT JOIN ke tabel master.'
  },
  {
    id: 11,
    title: 'RIGHT JOIN + GROUP BY + COALESCE: Rekap Omzet Semua Kasir',
    difficulty: 'Menengah',
    topic: 'RIGHT JOIN',
    targetDb: 'db_toko',
    verifyType: 'select',
    orderSensitive: true,
    requiredPattern: '\\bRIGHT\\s+(?:OUTER\\s+)?JOIN\\b',
    requiredPatternMessage: 'Gunakan RIGHT JOIN dengan nota di sisi kiri dan kasir di sisi kanan.',
    prompt:
      'Gunakan FROM nota n RIGHT JOIN kasir k untuk membuat rekap penjualan SEMUA kasir (termasuk kasir dengan 0 transaksi). Kolom: id_kasir, nama_kasir, jumlah_nota, dan total_omzet (tampilkan 0 bukan NULL). Urutkan total_omzet DESC lalu id_kasir ASC.',
    requiredColumns: ['id_kasir', 'nama_kasir', 'jumlah_nota', 'total_omzet'],
    hint: 'Pakai COUNT(n.no_nota) bukan COUNT(*), dan bungkus SUM(n.total_belanja) dengan COALESCE(..., 0).',
    solutionSql: `SELECT
  k.id_kasir,
  k.nama_kasir,
  COUNT(n.no_nota) AS jumlah_nota,
  COALESCE(SUM(n.total_belanja), 0) AS total_omzet
FROM nota n
RIGHT JOIN kasir k ON n.id_kasir = k.id_kasir
GROUP BY k.id_kasir, k.nama_kasir
ORDER BY total_omzet DESC, k.id_kasir ASC;`,
    syntaxBreakdown: [
      { clause: 'COUNT(n.no_nota)', explanation: 'Menghitung baris yang no_nota-nya tidak NULL sehingga KS06 Arul menghasilkan 0 (bukan 1 seperti COUNT(*)).' },
      { clause: 'COALESCE(SUM(n.total_belanja), 0)', explanation: 'Mengubah hasil SUM yang NULL (karena tidak ada nota) menjadi angka 0.' },
      { clause: 'GROUP BY k.id_kasir, k.nama_kasir', explanation: 'Semua kolom non-agregat di SELECT wajib masuk GROUP BY agar bebas error #1055.' }
    ],
    oralDefense:
      'Dua jebakan ujian paling sering di sini: (1) COUNT(*) akan menghitung kasir tanpa transaksi sebagai 1, jadi wajib COUNT(n.no_nota); (2) SUM tanpa COALESCE menghasilkan NULL, jadi wajib dibungkus COALESCE(..., 0).'
  },
  {
    id: 12,
    title: 'LEFT JOIN + GROUP BY + COALESCE: Laporan Penjualan Semua Barang',
    difficulty: 'Menengah',
    topic: 'LEFT JOIN',
    targetDb: 'db_toko',
    verifyType: 'select',
    orderSensitive: true,
    requiredPattern: '\\bLEFT\\s+(?:OUTER\\s+)?JOIN\\b',
    requiredPatternMessage: 'Gunakan LEFT JOIN dari barang ke detail_nota.',
    prompt:
      'Tampilkan laporan penjualan seluruh barang di toko (termasuk barang yang belum laku dengan nilai 0). Kolom: kode_barang, nama_barang, total_qty, dan total_pendapatan (jumlah qty * harga). Urutkan total_pendapatan DESC lalu kode_barang ASC.',
    requiredColumns: ['kode_barang', 'nama_barang', 'total_qty', 'total_pendapatan'],
    hint: 'LEFT JOIN barang ke detail_nota, lalu gunakan COALESCE(SUM(d.qty), 0) dan COALESCE(SUM(d.qty * d.harga), 0).',
    solutionSql: `SELECT
  b.kode_barang,
  b.nama_barang,
  COALESCE(SUM(d.qty), 0) AS total_qty,
  COALESCE(SUM(d.qty * d.harga), 0) AS total_pendapatan
FROM barang b
LEFT JOIN detail_nota d ON b.kode_barang = d.kode_barang
GROUP BY b.kode_barang, b.nama_barang
ORDER BY total_pendapatan DESC, b.kode_barang ASC;`,
    syntaxBreakdown: [
      { clause: 'FROM barang b LEFT JOIN detail_nota d', explanation: 'Menjaga BR006 Chitato tetap masuk laporan meski tidak punya baris di detail_nota.' },
      { clause: 'COALESCE(SUM(d.qty * d.harga), 0)', explanation: 'Menghitung total pendapatan tiap barang dari harga historis transaksi dan mengubah NULL menjadi 0.' },
      { clause: 'ORDER BY total_pendapatan DESC, b.kode_barang ASC', explanation: 'Menampilkan barang paling menguntungkan di urutan teratas (Telur Ayam 168000, Roti Tawar 84000, dst).' }
    ],
    oralDefense:
      'Jika dosen bertanya kenapa tidak pakai SUM(nota.total_belanja) untuk pendapatan per barang: karena total_belanja adalah total satu nota gabungan banyak barang, bukan milik satu barang.'
  },
  {
    id: 13,
    title: 'Anti-Inflasi Agregat: JOIN 3 Tabel + COUNT(DISTINCT) + HAVING',
    difficulty: 'Menengah',
    topic: 'INNER JOIN',
    targetDb: 'db_toko',
    verifyType: 'select',
    orderSensitive: true,
    requiredPattern: '\\bHAVING\\b',
    requiredPatternMessage: 'Gunakan klausa HAVING untuk menyaring hasil agregat SUM > 80000.',
    prompt:
      'Gabungkan kasir, nota, dan detail_nota untuk menampilkan kasir yang total penjualan item-nya lebih dari 80000. Kolom: nama_kasir, jumlah_nota (jumlah nota unik!), total_unit (jumlah qty), dan total_penjualan (SUM qty * harga). Urutkan total_penjualan DESC.',
    requiredColumns: ['nama_kasir', 'jumlah_nota', 'total_unit', 'total_penjualan'],
    hint: 'Saat JOIN ke detail_nota, 1 nota terduplikasi per item! Pakai COUNT(DISTINCT n.no_nota) agar jumlah_nota tetap akurat, dan filter total > 80000 memakai HAVING.',
    solutionSql: `SELECT
  k.nama_kasir,
  COUNT(DISTINCT n.no_nota) AS jumlah_nota,
  SUM(d.qty) AS total_unit,
  SUM(d.qty * d.harga) AS total_penjualan
FROM kasir k
INNER JOIN nota n ON k.id_kasir = n.id_kasir
INNER JOIN detail_nota d ON n.no_nota = d.no_nota
GROUP BY k.id_kasir, k.nama_kasir
HAVING SUM(d.qty * d.harga) > 80000
ORDER BY total_penjualan DESC;`,
    syntaxBreakdown: [
      { clause: 'COUNT(DISTINCT n.no_nota)', explanation: 'Mencegah duplikasi hitungan nota karena JOIN 1-ke-banyak dengan detail_nota.' },
      { clause: 'SUM(d.qty * d.harga)', explanation: 'Menghitung omzet dari rincian item (aman dari inflasi, berbeda jika memakai SUM(n.total_belanja) setelah JOIN detail_nota!).' },
      { clause: 'HAVING SUM(d.qty * d.harga) > 80000', explanation: 'HAVING menyaring kelompok SETELAH GROUP BY; WHERE tidak boleh dipakai untuk fungsi agregat.' }
    ],
    oralDefense:
      'Ini soal jebakan klasik dari Slide Pertemuan 12: kalau kita SUM(n.total_belanja) setelah JOIN ke detail_nota, angkanya bakal menggelembung berlipat ganda sesuai jumlah item! Solusinya hitung dari detail_nota (qty*harga) dan hitung nota dengan COUNT(DISTINCT n.no_nota).'
  },
  {
    id: 14,
    title: 'CREATE VIEW: VIEW Publik Nota (Sembunyikan Kolom Sensitif)',
    difficulty: 'Menengah',
    topic: 'VIEW',
    targetDb: 'db_toko',
    verifyType: 'view',
    expectedViewName: 'v_nota_publik',
    orderSensitive: false,
    requiredPattern: '\\bCREATE\\s+(?:OR\\s+REPLACE\\s+)?VIEW\\s+`?v_nota_publik`?\\b',
    requiredPatternMessage: 'Buat VIEW bernama v_nota_publik memakai CREATE VIEW atau CREATE OR REPLACE VIEW.',
    prompt:
      'Buat sebuah VIEW bernama v_nota_publik untuk membatasi akses kolom (sembunyikan diskon dan tunai). VIEW ini menggabungkan nota dan kasir dengan kolom: no_nota, tanggal, nama_kasir, dan total_belanja.',
    requiredColumns: ['no_nota', 'tanggal', 'nama_kasir', 'total_belanja'],
    hint: 'Awali dengan CREATE OR REPLACE VIEW v_nota_publik AS lalu tulis SELECT 4 kolom dari nota JOIN kasir.',
    solutionSql: `CREATE OR REPLACE VIEW v_nota_publik AS
SELECT
  n.no_nota,
  n.tanggal,
  k.nama_kasir,
  n.total_belanja
FROM nota n
INNER JOIN kasir k ON n.id_kasir = k.id_kasir;`,
    syntaxBreakdown: [
      { clause: 'CREATE OR REPLACE VIEW v_nota_publik AS', explanation: 'Membuat tabel virtual v_nota_publik, atau langsung menimpanya jika sudah ada (bebas error #1050).' },
      { clause: 'Hanya 4 kolom dipilih', explanation: 'Kolom diskon dan tunai disembunyikan sehingga keamanan/privasi kolom terjaga.' },
      { clause: 'Tidak menyimpan salinan data', explanation: 'VIEW hanya menyimpan definisi SELECT; saat nota berubah, isi v_nota_publik otomatis ikut terbaru.' }
    ],
    oralDefense:
      'Salah satu fungsi utama VIEW adalah keamanan data (column-level security): staf lain cukup diberi akses SELECT ke v_nota_publik tanpa perlu melihat kolom diskon, tunai, atau struktur tabel aslinya.'
  },
  {
    id: 15,
    title: 'CREATE OR REPLACE VIEW: Ringkasan Nota dengan Atribut Turunan',
    difficulty: 'Menengah',
    topic: 'VIEW',
    targetDb: 'db_toko',
    verifyType: 'view',
    expectedViewName: 'v_ringkas_nota',
    orderSensitive: false,
    requiredPattern: '\\bCREATE\\s+(?:OR\\s+REPLACE\\s+)?VIEW\\s+`?v_ringkas_nota`?\\b',
    requiredPatternMessage: 'Buat VIEW bernama v_ringkas_nota.',
    prompt:
      'Buat VIEW bernama v_ringkas_nota (sesuai Jobsheet 13) yang menggabungkan nota dan kasir dengan kolom: no_nota, tanggal, nama_kasir, total_belanja, diskon, grand_total (total_belanja - diskon), tunai, dan kembalian (tunai - (total_belanja - diskon)).',
    requiredColumns: ['no_nota', 'tanggal', 'nama_kasir', 'total_belanja', 'diskon', 'grand_total', 'tunai', 'kembalian'],
    hint: 'Hitung (n.total_belanja - n.diskon) AS grand_total dan (n.tunai - (n.total_belanja - n.diskon)) AS kembalian.',
    solutionSql: `CREATE OR REPLACE VIEW v_ringkas_nota AS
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
INNER JOIN kasir k ON n.id_kasir = k.id_kasir;`,
    syntaxBreakdown: [
      { clause: '(n.total_belanja - n.diskon) AS grand_total', explanation: 'Menghitung tagihan bersih setelah potongan diskon secara dinamis.' },
      { clause: '(n.tunai - (n.total_belanja - n.diskon)) AS kembalian', explanation: 'Menghitung uang kembalian tanpa memakai alias grand_total di dalam SELECT yang sama.' },
      { clause: 'Alias wajib unik', explanation: 'Di dalam VIEW, semua ekspresi hitung wajib diberi alias AS yang rapi dan tidak boleh duplikat (#1060).' }
    ],
    oralDefense:
      'Di SQL, alias grand_total tidak bisa langsung dipakai ulang di ekspresi kolom berikutnya pada klausa SELECT yang sama, jadi rumus kembalian menulis ulang (n.total_belanja - n.diskon).'
  },
  {
    id: 16,
    title: 'CREATE OR REPLACE VIEW 4 Tabel: v_detail_transaksi',
    difficulty: 'Menengah',
    topic: 'VIEW',
    targetDb: 'db_toko',
    verifyType: 'view',
    expectedViewName: 'v_detail_transaksi',
    orderSensitive: false,
    requiredPattern: '\\bCREATE\\s+(?:OR\\s+REPLACE\\s+)?VIEW\\s+`?v_detail_transaksi`?\\b',
    requiredPatternMessage: 'Buat VIEW bernama v_detail_transaksi yang menggabungkan 4 tabel.',
    prompt:
      'Buat VIEW bernama v_detail_transaksi yang menyimpan gabungan lengkap 4 tabel (nota, kasir, detail_nota, barang) agar query laporan harian jadi singkat. Kolom: no_nota, tanggal, nama_kasir, kode_barang, nama_barang, qty, harga, dan subtotal.',
    requiredColumns: ['no_nota', 'tanggal', 'nama_kasir', 'kode_barang', 'nama_barang', 'qty', 'harga', 'subtotal'],
    hint: 'Gunakan query INNER JOIN 4 tabel dengan (d.qty * d.harga) AS subtotal di dalam CREATE OR REPLACE VIEW v_detail_transaksi AS ...',
    solutionSql: `CREATE OR REPLACE VIEW v_detail_transaksi AS
SELECT
  n.no_nota,
  n.tanggal,
  k.nama_kasir,
  b.kode_barang,
  b.nama_barang,
  d.qty,
  d.harga,
  (d.qty * d.harga) AS subtotal
FROM nota n
INNER JOIN kasir k ON n.id_kasir = k.id_kasir
INNER JOIN detail_nota d ON n.no_nota = d.no_nota
INNER JOIN barang b ON d.kode_barang = b.kode_barang;`,
    syntaxBreakdown: [
      { clause: 'Menyederhanakan 3 kali JOIN', explanation: 'Setelah VIEW ini dibuat, query cukup menulis SELECT * FROM v_detail_transaksi WHERE nama_kasir = \'Siti\'.' },
      { clause: 'b.kode_barang', explanation: 'Wajib menyertakan prefix b. atau d. karena kode_barang ada di kedua tabel (#1052).' },
      { clause: 'Read-only VIEW', explanation: 'Karena menggunakan JOIN, VIEW ini hanya bisa dibaca (SELECT), tidak bisa di-UPDATE (#1288).' }
    ],
    oralDefense:
      'VIEW 4 tabel ini membungkus kompleksitas normalisasi BCNF: data tetap ternormalisasi rapi di 4 tabel fisik, namun user/aplikasi tetap bisa membaca struk seolah-olah dari 1 tabel saja.'
  },
  {
    id: 17,
    title: 'CREATE OR REPLACE VIEW Agregat + LEFT JOIN: v_penjualan_kasir',
    difficulty: 'Lanjut',
    topic: 'VIEW',
    targetDb: 'db_toko',
    verifyType: 'view',
    expectedViewName: 'v_penjualan_kasir',
    orderSensitive: false,
    requiredPattern: '\\bCREATE\\s+(?:OR\\s+REPLACE\\s+)?VIEW\\s+`?v_penjualan_kasir`?\\b',
    requiredPatternMessage: 'Buat VIEW bernama v_penjualan_kasir menggunakan LEFT JOIN.',
    prompt:
      'Buat VIEW bernama v_penjualan_kasir yang merekap performa SEMUA kasir (termasuk yang 0 transaksi memakai LEFT JOIN). Kolom: id_kasir, nama_kasir, jumlah_nota, dan total_penjualan (0 jika belum ada transaksi).',
    requiredColumns: ['id_kasir', 'nama_kasir', 'jumlah_nota', 'total_penjualan'],
    hint: 'Gabungkan kasir LEFT JOIN nota, GROUP BY k.id_kasir, k.nama_kasir, pakai COUNT(n.no_nota) dan COALESCE(SUM(n.total_belanja), 0).',
    solutionSql: `CREATE OR REPLACE VIEW v_penjualan_kasir AS
SELECT
  k.id_kasir,
  k.nama_kasir,
  COUNT(n.no_nota) AS jumlah_nota,
  COALESCE(SUM(n.total_belanja), 0) AS total_penjualan
FROM kasir k
LEFT JOIN nota n ON k.id_kasir = n.id_kasir
GROUP BY k.id_kasir, k.nama_kasir;`,
    syntaxBreakdown: [
      { clause: 'LEFT JOIN nota n', explanation: 'Memastikan KS06 Arul tetap tercatat di VIEW dengan 0 nota dan 0 penjualan.' },
      { clause: 'COUNT(n.no_nota) AS jumlah_nota', explanation: 'Menghitung transaksi sah tanpa menghitung baris NULL.' },
      { clause: 'VIEW Non-Updatable', explanation: 'Karena memakai GROUP BY dan agregat, UPDATE ke v_penjualan_kasir akan ditolak MariaDB (#1288).' }
    ],
    oralDefense:
      'Kenapa v_penjualan_kasir tidak bisa di-UPDATE? Karena 1 baris di VIEW ini adalah hasil rangkuman (SUM/COUNT) dari banyak baris di tabel nota; DBMS tidak mungkin tahu baris nota mana yang harus diubah.'
  },
  {
    id: 18,
    title: 'CREATE OR REPLACE VIEW Agregat Barang: v_performa_barang',
    difficulty: 'Lanjut',
    topic: 'VIEW',
    targetDb: 'db_toko',
    verifyType: 'view',
    expectedViewName: 'v_performa_barang',
    orderSensitive: false,
    requiredPattern: '\\bCREATE\\s+(?:OR\\s+REPLACE\\s+)?VIEW\\s+`?v_performa_barang`?\\b',
    requiredPatternMessage: 'Buat VIEW bernama v_performa_barang.',
    prompt:
      'Buat VIEW bernama v_performa_barang (LEFT JOIN barang ke detail_nota) berisi kolom: kode_barang, nama_barang, jumlah_transaksi (berapa kali barang muncul di nota), total_terjual (SUM qty, 0 jika belum laku), dan total_omzet (SUM qty * harga, 0 jika belum laku).',
    requiredColumns: ['kode_barang', 'nama_barang', 'jumlah_transaksi', 'total_terjual', 'total_omzet'],
    hint: 'Gunakan COUNT(d.no_nota) AS jumlah_transaksi, COALESCE(SUM(d.qty), 0) AS total_terjual, COALESCE(SUM(d.qty * d.harga), 0) AS total_omzet.',
    solutionSql: `CREATE OR REPLACE VIEW v_performa_barang AS
SELECT
  b.kode_barang,
  b.nama_barang,
  COUNT(d.no_nota) AS jumlah_transaksi,
  COALESCE(SUM(d.qty), 0) AS total_terjual,
  COALESCE(SUM(d.qty * d.harga), 0) AS total_omzet
FROM barang b
LEFT JOIN detail_nota d ON b.kode_barang = d.kode_barang
GROUP BY b.kode_barang, b.nama_barang;`,
    syntaxBreakdown: [
      { clause: 'COUNT(d.no_nota) AS jumlah_transaksi', explanation: 'Menghitung di berapa nota berbeda barang tersebut dibeli (karena PK detail_nota adalah no_nota + kode_barang).' },
      { clause: 'COALESCE(SUM(d.qty), 0)', explanation: 'Menjumlahkan total unit terjual dan mengganti NULL pada BR006 Chitato menjadi 0.' },
      { clause: 'COALESCE(SUM(d.qty * d.harga), 0)', explanation: 'Menghitung total omzet dari harga aktual saat penjualan terjadi.' }
    ],
    oralDefense:
      'Karena primary key tabel detail_nota adalah komposit (no_nota, kode_barang), satu barang maksimal muncul satu kali per nota. Maka COUNT(d.no_nota) akurat menghitung jumlah nota yang memuat barang tersebut.'
  },
  {
    id: 19,
    title: 'VIEW Bersusun (VIEW di atas VIEW): v_kasir_aktif_atas',
    difficulty: 'Lanjut',
    topic: 'VIEW',
    targetDb: 'db_toko',
    verifyType: 'view',
    expectedViewName: 'v_kasir_aktif_atas',
    orderSensitive: false,
    requiredPattern: 'FROM\\s+`?v_penjualan_kasir`?',
    requiredPatternMessage: 'VIEW v_kasir_aktif_atas wajib membaca langsung FROM v_penjualan_kasir (VIEW di atas VIEW).',
    prompt:
      'Dalam satu batch SQL, buat dulu VIEW v_penjualan_kasir (sama seperti soal 17), lalu buat VIEW kedua bernama v_kasir_aktif_atas yang membaca langsung FROM v_penjualan_kasir dan hanya mengambil kasir dengan total_penjualan >= 80000. Kolom: id_kasir, nama_kasir, jumlah_nota, total_penjualan.',
    requiredColumns: ['id_kasir', 'nama_kasir', 'jumlah_nota', 'total_penjualan'],
    hint: 'Tulis dua pernyataan CREATE OR REPLACE VIEW dipisahkan titik koma (;). VIEW kedua cukup SELECT ... FROM v_penjualan_kasir WHERE total_penjualan >= 80000;',
    solutionSql: `CREATE OR REPLACE VIEW v_penjualan_kasir AS
SELECT
  k.id_kasir,
  k.nama_kasir,
  COUNT(n.no_nota) AS jumlah_nota,
  COALESCE(SUM(n.total_belanja), 0) AS total_penjualan
FROM kasir k
LEFT JOIN nota n ON k.id_kasir = n.id_kasir
GROUP BY k.id_kasir, k.nama_kasir;

CREATE OR REPLACE VIEW v_kasir_aktif_atas AS
SELECT
  id_kasir,
  nama_kasir,
  jumlah_nota,
  total_penjualan
FROM v_penjualan_kasir
WHERE total_penjualan >= 80000;`,
    syntaxBreakdown: [
      { clause: 'Dua pernyataan dipisah ;', explanation: 'VIEW dasar v_penjualan_kasir dibuat dulu sebelum VIEW tingkat kedua merujuk kepadanya.' },
      { clause: 'FROM v_penjualan_kasir', explanation: 'VIEW dapat diperlakukan seperti tabel biasa dan dijadikan sumber bagi VIEW lain.' },
      { clause: 'WHERE total_penjualan >= 80000', explanation: 'Di VIEW kedua kita cukup pakai WHERE (bukan HAVING) karena total_penjualan sudah menjadi kolom biasa milik v_penjualan_kasir.' }
    ],
    oralDefense:
      'Waspada ketergantungan (dependency) pada VIEW bersusun: jika v_penjualan_kasir dihapus (DROP VIEW), maka SELECT ke v_kasir_aktif_atas akan error karena referensinya hilang.'
  },
  {
    id: 20,
    title: 'Subquery Skalar di WHERE: Nota di Atas Rata-Rata Belanja',
    difficulty: 'Lanjut',
    topic: 'SUBQUERY',
    targetDb: 'db_toko',
    verifyType: 'select',
    orderSensitive: true,
    requiredPattern: 'WHERE[\\s\\S]*\\(\\s*SELECT\\s+AVG\\s*\\(',
    requiredPatternMessage: 'Gunakan subquery dengan AVG() di dalam klausa WHERE.',
    prompt:
      'Gunakan subquery di klausa WHERE untuk menampilkan nota yang nilai total_belanja-nya di atas rata-rata seluruh nota. Kolom: no_nota, tanggal, dan total_belanja. Urutkan total_belanja DESC.',
    requiredColumns: ['no_nota', 'tanggal', 'total_belanja'],
    hint: 'Bandingkan total_belanja > (SELECT AVG(total_belanja) FROM nota).',
    solutionSql: `SELECT
  no_nota,
  tanggal,
  total_belanja
FROM nota
WHERE total_belanja > (
  SELECT AVG(total_belanja)
  FROM nota
)
ORDER BY total_belanja DESC;`,
    syntaxBreakdown: [
      { clause: '(SELECT AVG(total_belanja) FROM nota)', explanation: 'Subquery skalar: dieksekusi lebih dulu dan mengembalikan tepat 1 angka (40500).' },
      { clause: 'WHERE total_belanja > (...)', explanation: 'Query luar membandingkan setiap baris nota terhadap angka 40500 tersebut.' },
      { clause: 'Alasan tidak bisa langsung WHERE total_belanja > AVG(...)', explanation: 'Fungsi agregat seperti AVG() dilarang langsung dipakai di klausa WHERE tanpa subquery.' }
    ],
    oralDefense:
      'Kenapa pakai subquery bukan JOIN? Karena kita membandingkan nilai baris terhadap hasil agregat keseluruhan tabel (AVG = 40500), yang tidak bisa ditulis langsung di WHERE.'
  },
  {
    id: 21,
    title: 'Subquery Skalar MAX + JOIN: Nota dengan Belanja Tertinggi',
    difficulty: 'Lanjut',
    topic: 'SUBQUERY',
    targetDb: 'db_toko',
    verifyType: 'select',
    orderSensitive: false,
    requiredPattern: '\\(\\s*SELECT\\s+MAX\\s*\\(',
    requiredPatternMessage: 'Gunakan subquery (SELECT MAX(total_belanja) FROM nota) di klausa WHERE.',
    prompt:
      'Tampilkan informasi nota dengan nilai total_belanja paling tinggi menggunakan subquery MAX() digabung dengan tabel kasir. Kolom: no_nota, tanggal, nama_kasir, dan total_belanja.',
    requiredColumns: ['no_nota', 'tanggal', 'nama_kasir', 'total_belanja'],
    hint: 'JOIN nota dan kasir, lalu WHERE n.total_belanja = (SELECT MAX(total_belanja) FROM nota).',
    solutionSql: `SELECT
  n.no_nota,
  n.tanggal,
  k.nama_kasir,
  n.total_belanja
FROM nota n
INNER JOIN kasir k ON n.id_kasir = k.id_kasir
WHERE n.total_belanja = (
  SELECT MAX(total_belanja)
  FROM nota
);`,
    syntaxBreakdown: [
      { clause: '(SELECT MAX(total_belanja) FROM nota)', explanation: 'Mengembalikan tepat 1 nilai tertinggi (68000), sehingga aman memakai operator =.' },
      { clause: 'Keunggulan vs ORDER BY ... LIMIT 1', explanation: 'Jika ada 2 nota seri di nilai tertinggi, subquery = MAX() menampilkan keduanya, sedangkan LIMIT 1 memotong salah satunya.' }
    ],
    oralDefense:
      'Kalau dosen tanya: kenapa tidak pakai ORDER BY total_belanja DESC LIMIT 1 saja? Jawab: jika ada dua nota dengan nilai maksimum yang sama (seri/tie), LIMIT 1 hanya menampilkan 1 baris, sedangkan subquery = MAX() menampilkan seluruh pemenang secara akurat.'
  },
  {
    id: 22,
    title: 'Subquery Multi-Baris IN: Kasir yang Pernah Melayani Nota Berdiskon',
    difficulty: 'Lanjut',
    topic: 'SUBQUERY',
    targetDb: 'db_toko',
    verifyType: 'select',
    orderSensitive: true,
    requiredPattern: '\\bIN\\s*\\(\\s*SELECT\\b',
    requiredPatternMessage: 'Gunakan operator IN dengan subquery (SELECT ... FROM nota WHERE diskon > 0).',
    prompt:
      'Gunakan subquery dengan operator IN untuk menampilkan id_kasir dan nama_kasir yang pernah melayani transaksi berdiskon (diskon > 0). Urutkan berdasarkan id_kasir ASC.',
    requiredColumns: ['id_kasir', 'nama_kasir'],
    hint: 'SELECT id_kasir, nama_kasir FROM kasir WHERE id_kasir IN (SELECT id_kasir FROM nota WHERE diskon > 0).',
    solutionSql: `SELECT
  id_kasir,
  nama_kasir
FROM kasir
WHERE id_kasir IN (
  SELECT id_kasir
  FROM nota
  WHERE diskon > 0
)
ORDER BY id_kasir ASC;`,
    syntaxBreakdown: [
      { clause: 'SELECT id_kasir FROM nota WHERE diskon > 0', explanation: 'Mengembalikan daftar 1 kolom berisi beberapa baris (KS02 dan KS04).' },
      { clause: 'WHERE id_kasir IN (...)', explanation: 'Wajib memakai IN (bukan =) karena subquery mengembalikan lebih dari 1 baris; memakai = akan error #1242.' },
      { clause: 'Otomatis unik per kasir', explanation: 'Berbeda dengan JOIN yang bisa menduplikasi baris kasir jika kasir melayani banyak nota diskon, IN langsung menjaga hasil unik per baris kasir.' }
    ],
    oralDefense:
      'Jika subquery mengembalikan lebih dari 1 baris, operator = akan error #1242 Subquery returns more than 1 row. Solusinya pakai IN. Pastikan juga subquery hanya memilih 1 kolom agar tidak kena error #1241.'
  },
  {
    id: 23,
    title: 'Subquery NOT IN: Barang Belum Pernah Terjual (Tanpa JOIN)',
    difficulty: 'Lanjut',
    topic: 'SUBQUERY',
    targetDb: 'db_toko',
    verifyType: 'select',
    orderSensitive: false,
    requiredPattern: '\\bNOT\\s+IN\\s*\\(\\s*SELECT\\b',
    requiredPatternMessage: 'Gunakan operator NOT IN dengan subquery (tanpa JOIN).',
    prompt:
      'Tanpa menggunakan JOIN, tampilkan kode_barang dan nama_barang yang belum pernah muncul pada tabel detail_nota memakai subquery NOT IN.',
    requiredColumns: ['kode_barang', 'nama_barang'],
    hint: 'Filter kode_barang NOT IN (SELECT kode_barang FROM detail_nota WHERE kode_barang IS NOT NULL).',
    solutionSql: `SELECT
  kode_barang,
  nama_barang
FROM barang
WHERE kode_barang NOT IN (
  SELECT kode_barang
  FROM detail_nota
  WHERE kode_barang IS NOT NULL
);`,
    syntaxBreakdown: [
      { clause: 'NOT IN (SELECT kode_barang FROM detail_nota ...)', explanation: 'Menyaring barang yang kodenya tidak terdaftar dalam daftar barang terjual.' },
      { clause: 'WHERE kode_barang IS NOT NULL', explanation: 'Kebiasaan aman (best practice): jika subquery NOT IN mengandung satu saja nilai NULL, seluruh hasil NOT IN bisa menjadi kosong!' }
    ],
    oralDefense:
      'Perangkap terkenal NOT IN saat ujian lisan: apabila hasil subquery mengandung NULL, ekspresi x NOT IN (a, b, NULL) akan mengevaluasi UNKNOWN dan mengembalikan 0 baris. Karena itu selalu tambahkan WHERE kolom IS NOT NULL atau gunakan NOT EXISTS.'
  },
  {
    id: 24,
    title: 'Subquery NOT EXISTS: Kasir Belum Pernah Transaksi (Kebal NULL)',
    difficulty: 'Lanjut',
    topic: 'SUBQUERY',
    targetDb: 'db_toko',
    verifyType: 'select',
    orderSensitive: false,
    requiredPattern: '\\bNOT\\s+EXISTS\\s*\\(\\s*SELECT\\b',
    requiredPatternMessage: 'Gunakan correlated subquery dengan NOT EXISTS.',
    prompt:
      'Gunakan NOT EXISTS (subquery berkorelasi) untuk menampilkan id_kasir dan nama_kasir yang belum pernah melayani transaksi nota.',
    requiredColumns: ['id_kasir', 'nama_kasir'],
    hint: 'Di dalam NOT EXISTS (SELECT 1 FROM nota n WHERE n.id_kasir = k.id_kasir), hubungkan alias dalam n dengan alias luar k!',
    solutionSql: `SELECT
  k.id_kasir,
  k.nama_kasir
FROM kasir k
WHERE NOT EXISTS (
  SELECT 1
  FROM nota n
  WHERE n.id_kasir = k.id_kasir
);`,
    syntaxBreakdown: [
      { clause: 'SELECT 1 FROM nota n', explanation: 'EXISTS tidak peduli isi kolomnya, hanya mengecek apakah ada minimal 1 baris yang cocok (TRUE/FALSE).' },
      { clause: 'WHERE n.id_kasir = k.id_kasir', explanation: 'Kunci korelasi: menghubungkan baris kasir k saat ini dengan tabel nota n. Tanpa baris ini, NOT EXISTS akan salah mengembalikan 0 baris!' },
      { clause: 'Kebal terhadap NULL', explanation: 'Tidak seperti NOT IN, NOT EXISTS tetap bekerja akurat walaupun ada nilai NULL di kolom relasi.' }
    ],
    oralDefense:
      'Kenapa NOT EXISTS lebih aman dibanding NOT IN? Karena NOT EXISTS hanya menguji keberadaan baris (TRUE/FALSE) dan tidak terpengaruh oleh nilai NULL, serta bisa langsung berhenti (short-circuit) begitu menemukan 1 baris cocok.'
  },
  {
    id: 25,
    title: 'Subquery di Klausa FROM (Derived Table): Kasir Omzet < 75000',
    difficulty: 'Lanjut',
    topic: 'SUBQUERY',
    targetDb: 'db_toko',
    verifyType: 'select',
    orderSensitive: true,
    requiredPattern: '\\bFROM\\s*\\(\\s*SELECT\\b',
    requiredPatternMessage: 'Gunakan derived table (subquery di dalam klausa FROM (... ) AS alias).',
    prompt:
      'Gunakan subquery di klausa FROM (derived table dengan alias AS ringkasan) untuk menghitung total_omzet per kasir yang pernah bertransaksi, lalu di query luar tampilkan nama_kasir dan total_omzet yang nilainya kurang dari 75000. Urutkan total_omzet ASC.',
    requiredColumns: ['nama_kasir', 'total_omzet'],
    hint: 'Bungkus query GROUP BY di dalam FROM (SELECT ... GROUP BY ...) AS ringkasan, lalu beri WHERE ringkasan.total_omzet < 75000 di luar.',
    solutionSql: `SELECT
  ringkasan.nama_kasir,
  ringkasan.total_omzet
FROM (
  SELECT
    k.nama_kasir,
    SUM(n.total_belanja) AS total_omzet
  FROM kasir k
  INNER JOIN nota n ON k.id_kasir = n.id_kasir
  GROUP BY k.id_kasir, k.nama_kasir
) AS ringkasan
WHERE ringkasan.total_omzet < 75000
ORDER BY ringkasan.total_omzet ASC;`,
    syntaxBreakdown: [
      { clause: 'FROM (SELECT ... GROUP BY ...) AS ringkasan', explanation: 'Derived table (inline view): hasil subquery diperlakukan seperti tabel sementara bernama ringkasan.' },
      { clause: 'AS ringkasan (wajib!)', explanation: 'Di MariaDB/MySQL, melupakan alias setelah tanda tutup kurung ) akan langsung memicu error #1248 Every derived table must have its own alias.' },
      { clause: 'WHERE ringkasan.total_omzet < 75000', explanation: 'Query luar bisa memakai WHERE terhadap kolom hasil agregat karena sudah dihitung di subquery dalam.' }
    ],
    oralDefense:
      'Derived table di klausa FROM ibarat VIEW sementara yang hanya hidup selama satu query dijalankan. Aturan wajib MariaDB: selalu beri alias (AS ringkasan atau AS t) tepat setelah kurung tutupnya agar bebas error #1248.'
  },
  {
    id: 26,
    title: 'Subquery di Klausa SELECT: Jumlah Nota per Kasir Tanpa GROUP BY',
    difficulty: 'Lanjut',
    topic: 'SUBQUERY',
    targetDb: 'db_toko',
    verifyType: 'select',
    orderSensitive: true,
    requiredPattern: 'SELECT[\\s\\S]*\\(\\s*SELECT\\s+COUNT\\b',
    requiredPatternMessage: 'Gunakan scalar subquery (SELECT COUNT(*) ...) langsung di dalam daftar kolom SELECT.',
    prompt:
      'Tanpa memakai JOIN dan tanpa GROUP BY di query luar, gunakan scalar subquery di klausa SELECT untuk menampilkan seluruh kasir dengan kolom: id_kasir, nama_kasir, dan jumlah_nota. Urutkan berdasarkan id_kasir ASC.',
    requiredColumns: ['id_kasir', 'nama_kasir', 'jumlah_nota'],
    hint: 'Di dalam SELECT, sisipkan (SELECT COUNT(*) FROM nota n WHERE n.id_kasir = k.id_kasir) AS jumlah_nota.',
    solutionSql: `SELECT
  k.id_kasir,
  k.nama_kasir,
  (
    SELECT COUNT(*)
    FROM nota n
    WHERE n.id_kasir = k.id_kasir
  ) AS jumlah_nota
FROM kasir k
ORDER BY k.id_kasir ASC;`,
    syntaxBreakdown: [
      { clause: '(SELECT COUNT(*) FROM nota n WHERE n.id_kasir = k.id_kasir) AS jumlah_nota', explanation: 'Subquery skalar berkorelasi: dijalankan sekali untuk tiap baris kasir dan selalu mengembalikan tepat 1 angka (0 untuk Arul).' },
      { clause: 'Syarat subquery di SELECT', explanation: 'Harus mengembalikan tepat 1 kolom dan maksimal 1 baris per baris luar; jika > 1 baris akan error #1242.' }
    ],
    oralDefense:
      'Subquery di SELECT sangat praktis untuk menambahkan 1 kolom hitungan singkat tanpa menulis LEFT JOIN + GROUP BY. Namun untuk data jutaan baris, LEFT JOIN + GROUP BY biasanya lebih cepat karena subquery berkorelasi dieksekusi per baris.'
  },
  {
    id: 27,
    title: 'Ujian Live: Correlated Subquery Nota Tertinggi Tiap Kasir',
    difficulty: 'Ujian Live',
    topic: 'Kombinasi',
    targetDb: 'db_toko',
    verifyType: 'select',
    orderSensitive: true,
    requiredPattern: '\\(\\s*SELECT\\s+MAX\\s*\\(',
    requiredPatternMessage: 'Gunakan correlated subquery dengan MAX() yang merujuk id_kasir dari query luar.',
    prompt:
      'Tampilkan nota dengan total_belanja tertinggi untuk MASING-MASING kasir yang pernah bertransaksi! Kolom yang diminta: nama_kasir, no_nota, tanggal, dan total_belanja. Urutkan total_belanja DESC.',
    requiredColumns: ['nama_kasir', 'no_nota', 'tanggal', 'total_belanja'],
    hint: 'Bandingkan n.total_belanja = (SELECT MAX(n2.total_belanja) FROM nota n2 WHERE n2.id_kasir = n.id_kasir).',
    solutionSql: `SELECT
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
    syntaxBreakdown: [
      { clause: 'FROM nota n ... FROM nota n2', explanation: 'Tabel nota dipakai dua kali dengan alias berbeda (n untuk query luar, n2 untuk subquery dalam).' },
      { clause: 'WHERE n2.id_kasir = n.id_kasir', explanation: 'Korelasi per kasir: MAX() dihitung khusus milik kasir dari baris n yang sedang diperiksa, bukan MAX global seluruh toko.' },
      { clause: 'Hasil 5 baris', explanation: 'Menampilkan tepat 1 nota terbesar untuk setiap kasir aktif (Jarwo 68000, Siti 58000, Rina 53000, Budi 46000, Agus 43500).' }
    ],
    oralDefense:
      'Kenapa GROUP BY id_kasir saja tidak cukup untuk menampilkan no_nota dan tanggal milik nota tertinggi? Karena di SQL strict mode (#1055), no_nota dan tanggal tidak bisa di-SELECT bersama MAX(total_belanja) tanpa mengaitkannya lewat correlated subquery.'
  },
  {
    id: 28,
    title: 'Ujian Live: Deteksi Barang dengan Perubahan Harga Jual',
    difficulty: 'Ujian Live',
    topic: 'Kombinasi',
    targetDb: 'db_toko',
    verifyType: 'select',
    orderSensitive: true,
    requiredPattern: '\\bHAVING\\b',
    requiredPatternMessage: 'Gunakan GROUP BY dan HAVING COUNT(DISTINCT d.harga) > 1.',
    prompt:
      'Di tabel detail_nota, ada barang yang pernah dijual dengan lebih dari satu harga berbeda. Tampilkan barang-barang tersebut beserta harga terendah dan tertingginya! Kolom: kode_barang, nama_barang, harga_terendah, dan harga_tertinggi. Urutkan kode_barang ASC.',
    requiredColumns: ['kode_barang', 'nama_barang', 'harga_terendah', 'harga_tertinggi'],
    hint: 'INNER JOIN barang dan detail_nota, GROUP BY kode_barang & nama_barang, lalu filter HAVING COUNT(DISTINCT d.harga) > 1 (atau MIN(d.harga) <> MAX(d.harga)).',
    solutionSql: `SELECT
  b.kode_barang,
  b.nama_barang,
  MIN(d.harga) AS harga_terendah,
  MAX(d.harga) AS harga_tertinggi
FROM barang b
INNER JOIN detail_nota d ON b.kode_barang = d.kode_barang
GROUP BY b.kode_barang, b.nama_barang
HAVING COUNT(DISTINCT d.harga) > 1
ORDER BY b.kode_barang ASC;`,
    syntaxBreakdown: [
      { clause: 'MIN(d.harga) dan MAX(d.harga)', explanation: 'Mengambil harga jual paling murah dan paling mahal yang pernah tercatat di detail_nota.' },
      { clause: 'HAVING COUNT(DISTINCT d.harga) > 1', explanation: 'Menyaring hanya barang yang memiliki lebih dari 1 variasi harga unik (BR001 Aqua 3000-4000 dan BR002 Indomie 3500-4500).' }
    ],
    oralDefense:
      'Kenapa harga disimpan di tabel detail_nota, bukan hanya di tabel barang? Karena harga barang bisa berubah seiring waktu (seperti Aqua naik dari 3000 ke 4000 pada nota 00024575), sehingga detail_nota mencatat harga historis saat transaksi terjadi.'
  },
  {
    id: 29,
    title: 'Ujian Live: Kasir dengan Omzet di Atas Rata-Rata Omzet Kasir',
    difficulty: 'Ujian Live',
    topic: 'Kombinasi',
    targetDb: 'db_toko',
    verifyType: 'select',
    orderSensitive: true,
    requiredPattern: '\\(\\s*SELECT\\s+AVG\\s*\\(',
    requiredPatternMessage: 'Gunakan nested subquery dengan AVG() di atas derived table untuk menghitung rata-rata omzet per kasir.',
    prompt:
      'Tampilkan kasir aktif yang total_omzet-nya melebihi RATA-RATA total_omzet semua kasir aktif! (Catatan: hitung rata-rata dari total per kasir = 81000, bukan rata-rata per nota!). Kolom: id_kasir, nama_kasir, dan total_omzet. Urutkan total_omzet DESC.',
    requiredColumns: ['id_kasir', 'nama_kasir', 'total_omzet'],
    hint: 'Gunakan HAVING SUM(n.total_belanja) > (SELECT AVG(t.omzet) FROM (SELECT SUM(total_belanja) AS omzet FROM nota GROUP BY id_kasir) AS t).',
    solutionSql: `SELECT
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
    syntaxBreakdown: [
      { clause: '(SELECT SUM(total_belanja) AS omzet FROM nota GROUP BY id_kasir) AS t', explanation: 'Subquery terdalam (derived table AS t) menghitung total omzet masing-masing dari 5 kasir aktif.' },
      { clause: 'SELECT AVG(t.omzet) FROM (...) AS t', explanation: 'SQL melarang AVG(SUM(...)) bersarang langsung, jadi derived table dipakai sebagai perantara untuk menghasilkan 81000.' },
      { clause: 'HAVING SUM(n.total_belanja) > (...)', explanation: 'Menyaring 3 kasir di atas 81000: Jarwo (90500), Siti (89000), dan Rina (87500).' }
    ],
    oralDefense:
      'Di SQL kita tidak boleh menulis AVG(SUM(total_belanja)) dalam satu level query (error invalid use of group function). Caranya: hitung SUM per kasir dulu di derived table FROM (...) AS t, baru hitung AVG(t.omzet) di atasnya.'
  },
  {
    id: 30,
    title: 'Boss Final Ujian Live: VIEW Kontribusi Persentase Omzet Semua Kasir',
    difficulty: 'Ujian Live',
    topic: 'Kombinasi',
    targetDb: 'db_toko',
    verifyType: 'view',
    expectedViewName: 'v_kontribusi_kasir',
    orderSensitive: true,
    requiredPattern: '\\bCREATE\\s+(?:OR\\s+REPLACE\\s+)?VIEW\\s+`?v_kontribusi_kasir`?[\\s\\S]*\\bLEFT\\s+(?:OUTER\\s+)?JOIN\\b',
    requiredPatternMessage: 'Buat VIEW v_kontribusi_kasir yang menggabungkan LEFT JOIN + scalar subquery total toko.',
    prompt:
      'Tantangan Final: Buat VIEW bernama v_kontribusi_kasir yang menampilkan SEMUA kasir (termasuk yang 0 transaksi memakai LEFT JOIN) beserta persentase kontribusi omzetnya terhadap total seluruh toko (pakai scalar subquery SELECT SUM(total_belanja) FROM nota). Kolom: id_kasir, nama_kasir, jumlah_nota, total_omzet, dan persen_kontribusi (dibulatkan 2 desimal dengan ROUND(..., 2)). Urutkan total_omzet DESC lalu id_kasir ASC.',
    requiredColumns: ['id_kasir', 'nama_kasir', 'jumlah_nota', 'total_omzet', 'persen_kontribusi'],
    hint: 'Rumus persen_kontribusi: ROUND(COALESCE(SUM(n.total_belanja), 0) * 100.0 / (SELECT SUM(total_belanja) FROM nota), 2). Jangan lupa pakai 100.0 agar pembagian desimal presisi!',
    solutionSql: `CREATE OR REPLACE VIEW v_kontribusi_kasir AS
SELECT
  k.id_kasir,
  k.nama_kasir,
  COUNT(n.no_nota) AS jumlah_nota,
  COALESCE(SUM(n.total_belanja), 0) AS total_omzet,
  ROUND(
    COALESCE(SUM(n.total_belanja), 0) * 100.0 / (SELECT SUM(total_belanja) FROM nota),
    2
  ) AS persen_kontribusi
FROM kasir k
LEFT JOIN nota n ON k.id_kasir = n.id_kasir
GROUP BY k.id_kasir, k.nama_kasir
ORDER BY total_omzet DESC, k.id_kasir ASC;`,
    syntaxBreakdown: [
      { clause: 'CREATE OR REPLACE VIEW v_kontribusi_kasir AS', explanation: 'Membungkus seluruh laporan eksekutif ke dalam satu tabel virtual yang selalu live.' },
      { clause: 'LEFT JOIN + COUNT(n.no_nota) + COALESCE', explanation: 'Menjamin semua 6 kasir muncul (termasuk KS06 Arul dengan 0 nota, 0 omzet, 0% kontribusi).' },
      { clause: '* 100.0 / (SELECT SUM(total_belanja) FROM nota)', explanation: 'Scalar subquery mengambil grand total toko (405000); dikali 100.0 agar tidak terkena integer division.' },
      { clause: 'ROUND(..., 2) AS persen_kontribusi', explanation: 'Membulatkan persentase ke 2 angka di belakang koma (Jarwo 22.35, Siti 21.98, Rina 21.6, Agus 18.02, Budi 16.05, Arul 0).' }
    ],
    oralDefense:
      'Soal ini menggabungkan semua materi praktikum 11-13 sekaligus: CREATE OR REPLACE VIEW untuk membungkus laporan, LEFT JOIN + COALESCE agar kasir tanpa transaksi tetap tercatat 0, GROUP BY + COUNT(kolom) untuk agregasi akurat, dan scalar subquery di SELECT untuk menghitung persentase terhadap total toko.'
  }
];

const DIFFICULTY_POINTS = {
  Dasar: 20,
  Menengah: 30,
  Lanjut: 40,
  'Ujian Live': 50
};

const EXTRA_HINTS_BY_ID = {
  1: [
    'Tentukan tabel transaksi utama (nota) dan tabel master kasir, lalu gabungkan dengan INNER JOIN.',
    'Kerangka: SELECT n.no_nota, n.tanggal, k.nama_kasir, n.total_belanja FROM nota n INNER JOIN kasir k ON n.____ = k.____ ORDER BY ____ ASC;',
    'Kunci penghubung kedua tabel adalah id_kasir, dan urutkan memakai ORDER BY n.no_nota ASC.'
  ],
  2: [
    'Gunakan INNER JOIN 2 tabel (nota dan kasir), lalu tambahkan klausa WHERE setelah ON.',
    "Kerangka: SELECT n.no_nota, n.tanggal, k.nama_kasir, n.total_belanja FROM nota n INNER JOIN kasir k ON n.id_kasir = k.id_kasir WHERE k.nama_kasir = '____' ORDER BY n.no_nota ASC;",
    "Pastikan string 'Siti' memakai tanda kutip tunggal dan WHERE diletakkan sebelum ORDER BY."
  ],
  3: [
    'Ambil rincian item dari detail_nota dan nama barang dari tabel barang lewat INNER JOIN.',
    "Kerangka: SELECT d.no_nota, b.nama_barang, d.qty, d.harga, (d.____ * d.____) AS subtotal FROM detail_nota d INNER JOIN barang b ON d.kode_barang = b.kode_barang WHERE d.no_nota = '00024567' ORDER BY b.nama_barang ASC;",
    'Rumus kolom turunan adalah (d.qty * d.harga) AS subtotal. Urutkan alfabetis berdasarkan b.nama_barang ASC.'
  ],
  4: [
    'nota dan barang tidak terhubung langsung! Wajib melewati tabel perantara (bridge table) detail_nota.',
    "Kerangka: FROM nota n INNER JOIN detail_nota d ON n.no_nota = d.no_nota INNER JOIN barang b ON d.kode_barang = b.kode_barang WHERE b.nama_barang = 'Indomie Goreng' ORDER BY n.no_nota ASC;",
    'Beri prefix n.no_nota di SELECT agar tidak kena error #1052 ambiguous column, dan hitung (d.qty * d.harga) AS subtotal.'
  ],
  5: [
    'Hubungkan 3 tabel dari pusat nota: nota -> kasir dan nota -> detail_nota.',
    "Kerangka: FROM nota n INNER JOIN kasir k ON n.id_kasir = k.id_kasir INNER JOIN detail_nota d ON n.no_nota = d.no_nota WHERE n.tanggal = '2025-11-06' ORDER BY n.no_nota ASC, d.kode_barang ASC;",
    'Gunakan 2 kolom di ORDER BY: pertama n.no_nota ASC, kedua d.kode_barang ASC.'
  ],
  6: [
    'Gabungkan semua 4 tabel db_toko memakai 3 kali INNER JOIN, lalu saring nota berdiskon.',
    'Kerangka: FROM nota n INNER JOIN kasir k ON ... INNER JOIN detail_nota d ON ... INNER JOIN barang b ON ... WHERE n.diskon > 0 ORDER BY n.no_nota ASC, b.nama_barang ASC;',
    'Pastikan semua 7 kolom sesuai: no_nota, tanggal, nama_kasir, nama_barang, qty, harga, dan (d.qty * d.harga) AS subtotal.'
  ],
  7: [
    'Karena semua kasir (termasuk KS06 Arul yang belum transaksi) wajib tampil, letakkan kasir di sisi KIRI dan pakai LEFT JOIN.',
    'Kerangka: SELECT k.id_kasir, k.nama_kasir, n.no_nota, n.tanggal FROM kasir k LEFT JOIN nota n ON k.id_kasir = n.id_kasir ORDER BY k.id_kasir ASC, n.no_nota ASC;',
    'Hasil harus tepat 11 baris (10 baris cocok + 1 baris KS06 Arul dengan no_nota dan tanggal NULL).'
  ],
  8: [
    'Gunakan pola Anti-Join: LEFT JOIN dari kasir ke nota, lalu saring baris yang gagal menemukan pasangan di nota.',
    'Kerangka: SELECT k.id_kasir, k.nama_kasir FROM kasir k LEFT JOIN nota n ON k.id_kasir = n.id_kasir WHERE n.____ IS NULL;',
    'Wajib pakai IS NULL (bukan = NULL). Kolom kunci kanan yang dicek bisa n.no_nota IS NULL.'
  ],
  9: [
    'Letakkan master barang di sisi kiri lalu LEFT JOIN ke detail_nota untuk mencari barang tanpa penjualan.',
    'Kerangka: SELECT b.kode_barang, b.nama_barang FROM barang b LEFT JOIN detail_nota d ON b.kode_barang = d.kode_barang WHERE d.____ IS NULL;',
    'Barang yang belum pernah laku di db_toko adalah BR006 (Chitato).'
  ],
  10: [
    'Soal meminta detail_nota diletakkan di sisi KIRI (FROM detail_nota d), maka pakai RIGHT JOIN ke tabel barang di kanan.',
    'Kerangka: SELECT b.kode_barang, b.nama_barang FROM detail_nota d RIGHT JOIN barang b ON d.kode_barang = b.kode_barang WHERE d.no_nota IS NULL;',
    'Karena tabel transaksi ada di kiri, kolom yang bernilai NULL saat tidak cocok adalah kolom milik alias d.'
  ],
  11: [
    'Gunakan nota n RIGHT JOIN kasir k lalu kelompokkan dengan GROUP BY agar semua 6 kasir direkap.',
    'Kerangka: SELECT k.id_kasir, k.nama_kasir, COUNT(n.no_nota) AS jumlah_nota, COALESCE(SUM(n.total_belanja), 0) AS total_omzet FROM nota n RIGHT JOIN kasir k ON ... GROUP BY k.id_kasir, k.nama_kasir ORDER BY total_omzet DESC, k.id_kasir ASC;',
    'Jangan pakai COUNT(*) karena KS06 Arul akan salah terhitung 1! Pakai COUNT(n.no_nota) dan bungkus SUM dengan COALESCE(..., 0).'
  ],
  12: [
    'Gunakan barang b LEFT JOIN detail_nota d + GROUP BY agar BR006 Chitato tetap masuk laporan dengan angka 0.',
    'Kerangka: SELECT b.kode_barang, b.nama_barang, COALESCE(SUM(d.qty), 0) AS total_qty, COALESCE(SUM(d.qty * d.harga), 0) AS total_pendapatan FROM barang b LEFT JOIN detail_nota d ON ... GROUP BY b.kode_barang, b.nama_barang ORDER BY total_pendapatan DESC, b.kode_barang ASC;',
    'Bungkus kedua fungsi SUM dengan COALESCE(..., 0) agar tidak menampilkan NULL.'
  ],
  13: [
    'Gabungkan kasir -> nota -> detail_nota, kelompokkan per kasir, lalu saring kelompok dengan HAVING.',
    'Kerangka: SELECT k.nama_kasir, COUNT(DISTINCT n.no_nota) AS jumlah_nota, SUM(d.qty) AS total_unit, SUM(d.qty * d.harga) AS total_penjualan FROM kasir k INNER JOIN nota n ... INNER JOIN detail_nota d ... GROUP BY k.id_kasir, k.nama_kasir HAVING SUM(d.qty * d.harga) > 80000 ORDER BY total_penjualan DESC;',
    'Wajib pakai COUNT(DISTINCT n.no_nota) agar jumlah nota tidak terduplikasi oleh baris detail_nota, dan pakai HAVING (bukan WHERE) untuk agregat.'
  ],
  14: [
    'Bungkus query INNER JOIN 2 tabel (nota + kasir) di dalam pernyataan CREATE OR REPLACE VIEW.',
    'Kerangka: CREATE OR REPLACE VIEW v_nota_publik AS SELECT n.no_nota, n.tanggal, k.nama_kasir, n.total_belanja FROM nota n INNER JOIN kasir k ON ...;',
    'Jangan sertakan kolom diskon dan tunai; cukup tepat 4 kolom yang diminta.'
  ],
  15: [
    'Buat VIEW v_ringkas_nota dari nota JOIN kasir dengan dua kolom hitung turunan: grand_total dan kembalian.',
    'Kerangka: CREATE OR REPLACE VIEW v_ringkas_nota AS SELECT n.no_nota, n.tanggal, k.nama_kasir, n.total_belanja, n.diskon, (n.total_belanja - n.diskon) AS grand_total, n.tunai, (n.tunai - (n.total_belanja - n.diskon)) AS kembalian FROM nota n INNER JOIN kasir k ON ...;',
    'Rumus kembalian harus menulis ulang (n.total_belanja - n.diskon) karena alias grand_total belum bisa dipakai di SELECT yang sama.'
  ],
  16: [
    'Bungkus query INNER JOIN 4 tabel (nota, kasir, detail_nota, barang) ke dalam CREATE OR REPLACE VIEW v_detail_transaksi.',
    'Kerangka: CREATE OR REPLACE VIEW v_detail_transaksi AS SELECT n.no_nota, n.tanggal, k.nama_kasir, b.kode_barang, b.nama_barang, d.qty, d.harga, (d.qty * d.harga) AS subtotal FROM nota n INNER JOIN kasir k ... INNER JOIN detail_nota d ... INNER JOIN barang b ...;',
    'Pastikan semua kolom kembar (no_nota, kode_barang) punya prefix alias agar bebas #1052 dan #1060.'
  ],
  17: [
    'Gabungkan CREATE OR REPLACE VIEW dengan LEFT JOIN dari kasir ke nota + GROUP BY.',
    'Kerangka: CREATE OR REPLACE VIEW v_penjualan_kasir AS SELECT k.id_kasir, k.nama_kasir, COUNT(n.no_nota) AS jumlah_nota, COALESCE(SUM(n.total_belanja), 0) AS total_penjualan FROM kasir k LEFT JOIN nota n ON ... GROUP BY k.id_kasir, k.nama_kasir;',
    'Periksa nama alias kolom keempat: total_penjualan (bukan total_omzet) dan bungkus dengan COALESCE(..., 0).'
  ],
  18: [
    'Buat VIEW v_performa_barang memakai LEFT JOIN dari barang ke detail_nota + GROUP BY.',
    'Kerangka: CREATE OR REPLACE VIEW v_performa_barang AS SELECT b.kode_barang, b.nama_barang, COUNT(d.no_nota) AS jumlah_transaksi, COALESCE(SUM(d.qty), 0) AS total_terjual, COALESCE(SUM(d.qty * d.harga), 0) AS total_omzet FROM barang b LEFT JOIN detail_nota d ON ... GROUP BY b.kode_barang, b.nama_barang;',
    'Perhatikan 3 alias agregat: jumlah_transaksi, total_terjual, dan total_omzet.'
  ],
  19: [
    'Tulis 2 perintah CREATE OR REPLACE VIEW dipisahkan titik koma (;): VIEW pertama v_penjualan_kasir, VIEW kedua membaca FROM v_penjualan_kasir.',
    'Kerangka VIEW ke-2: CREATE OR REPLACE VIEW v_kasir_aktif_atas AS SELECT id_kasir, nama_kasir, jumlah_nota, total_penjualan FROM v_penjualan_kasir WHERE total_penjualan >= 80000;',
    'Di VIEW kedua cukup pakai WHERE (bukan HAVING) karena total_penjualan sudah menjadi kolom milik v_penjualan_kasir.'
  ],
  20: [
    'Bandingkan kolom total_belanja terhadap hasil scalar subquery AVG(total_belanja) di klausa WHERE.',
    'Kerangka: SELECT no_nota, tanggal, total_belanja FROM nota WHERE total_belanja > (SELECT AVG(total_belanja) FROM nota) ORDER BY total_belanja DESC;',
    'Rata-rata seluruh nota di db_toko adalah 40500, jadi ada 5 nota yang nilainya di atas rata-rata.'
  ],
  21: [
    'Gabungkan nota dan kasir, lalu cari nota yang total_belanja-nya sama dengan (=) hasil subquery MAX().',
    'Kerangka: SELECT n.no_nota, n.tanggal, k.nama_kasir, n.total_belanja FROM nota n INNER JOIN kasir k ON n.id_kasir = k.id_kasir WHERE n.total_belanja = (SELECT MAX(total_belanja) FROM nota);',
    'Operator = aman di sini karena SELECT MAX(...) selalu menghasilkan tepat 1 baris (68000).'
  ],
  22: [
    'Gunakan operator IN (bukan =) karena subquery daftar kasir berdiskon mengembalikan lebih dari 1 baris.',
    'Kerangka: SELECT id_kasir, nama_kasir FROM kasir WHERE id_kasir IN (SELECT id_kasir FROM nota WHERE diskon > 0) ORDER BY id_kasir ASC;',
    'Pastikan subquery hanya mengembalikan 1 kolom (id_kasir) agar tidak terkena error #1241.'
  ],
  23: [
    'Saring tabel barang memakai WHERE kode_barang NOT IN (SELECT kode_barang FROM detail_nota ...).',
    'Kerangka: SELECT kode_barang, nama_barang FROM barang WHERE kode_barang NOT IN (SELECT kode_barang FROM detail_nota WHERE kode_barang IS NOT NULL);',
    'Selalu tambahkan WHERE kode_barang IS NOT NULL di dalam subquery NOT IN agar aman dari jebakan NULL.'
  ],
  24: [
    'Gunakan correlated subquery NOT EXISTS yang menghubungkan tabel nota (n) dengan tabel kasir luar (k).',
    'Kerangka: SELECT k.id_kasir, k.nama_kasir FROM kasir k WHERE NOT EXISTS (SELECT 1 FROM nota n WHERE n.id_kasir = k.id_kasir);',
    'Jangan lupakan klausa korelasi WHERE n.id_kasir = k.id_kasir! Tanpa itu, NOT EXISTS akan mengembalikan 0 baris.'
  ],
  25: [
    'Hitung total_omzet per kasir di dalam derived table FROM (SELECT ... GROUP BY ...) AS ringkasan, lalu filter < 75000 di query luar.',
    'Kerangka: SELECT ringkasan.nama_kasir, ringkasan.total_omzet FROM (SELECT k.nama_kasir, SUM(n.total_belanja) AS total_omzet FROM kasir k INNER JOIN nota n ON ... GROUP BY k.id_kasir, k.nama_kasir) AS ringkasan WHERE ringkasan.total_omzet < 75000 ORDER BY ringkasan.total_omzet ASC;',
    'Wajib menulis AS ringkasan tepat setelah tanda tutup kurung ) agar lolos aturan MariaDB #1248!'
  ],
  26: [
    'Taruh scalar subquery (SELECT COUNT(*) FROM nota n WHERE n.id_kasir = k.id_kasir) langsung di daftar kolom SELECT.',
    'Kerangka: SELECT k.id_kasir, k.nama_kasir, (SELECT COUNT(*) FROM nota n WHERE n.id_kasir = k.id_kasir) AS jumlah_nota FROM kasir k ORDER BY k.id_kasir ASC;',
    'Tidak perlu JOIN maupun GROUP BY di query luar; KS06 Arul otomatis menghasilkan jumlah_nota = 0.'
  ],
  27: [
    'Pakai alias berbeda untuk tabel nota di luar (n) dan di dalam subquery (n2), lalu cari MAX per kasir.',
    'Kerangka: SELECT k.nama_kasir, n.no_nota, n.tanggal, n.total_belanja FROM nota n INNER JOIN kasir k ON n.id_kasir = k.id_kasir WHERE n.total_belanja = (SELECT MAX(n2.total_belanja) FROM nota n2 WHERE n2.id_kasir = n.id_kasir) ORDER BY n.total_belanja DESC;',
    'Kunci utamanya adalah WHERE n2.id_kasir = n.id_kasir agar MAX dihitung terpisah untuk setiap kasir.'
  ],
  28: [
    'Gabungkan barang dan detail_nota, kelompokkan per barang, lalu saring barang yang punya lebih dari 1 harga unik.',
    'Kerangka: SELECT b.kode_barang, b.nama_barang, MIN(d.harga) AS harga_terendah, MAX(d.harga) AS harga_tertinggi FROM barang b INNER JOIN detail_nota d ON ... GROUP BY b.kode_barang, b.nama_barang HAVING COUNT(DISTINCT d.harga) > 1 ORDER BY b.kode_barang ASC;',
    'Hasilnya 2 barang: BR001 (Aqua 600ml: 3000 - 4000) dan BR002 (Indomie Goreng: 3500 - 4500).'
  ],
  29: [
    'SQL melarang AVG(SUM(...)) langsung! Hitung SUM per kasir dulu di derived table AS t, lalu ambil AVG(t.omzet) di dalam HAVING.',
    'Kerangka: SELECT k.id_kasir, k.nama_kasir, SUM(n.total_belanja) AS total_omzet FROM kasir k INNER JOIN nota n ON ... GROUP BY k.id_kasir, k.nama_kasir HAVING SUM(n.total_belanja) > (SELECT AVG(t.omzet) FROM (SELECT SUM(total_belanja) AS omzet FROM nota GROUP BY id_kasir) AS t) ORDER BY total_omzet DESC;',
    'Rata-rata omzet 5 kasir aktif = 81000. Kasir yang lolos: Jarwo (90500), Siti (89000), Rina (87500).'
  ],
  30: [
    'Kombinasikan CREATE OR REPLACE VIEW + LEFT JOIN kasir ke nota + COALESCE + scalar subquery total toko untuk persentase.',
    'Kerangka: CREATE OR REPLACE VIEW v_kontribusi_kasir AS SELECT k.id_kasir, k.nama_kasir, COUNT(n.no_nota) AS jumlah_nota, COALESCE(SUM(n.total_belanja), 0) AS total_omzet, ROUND(COALESCE(SUM(n.total_belanja), 0) * 100.0 / (SELECT SUM(total_belanja) FROM nota), 2) AS persen_kontribusi FROM kasir k LEFT JOIN nota n ON ... GROUP BY k.id_kasir, k.nama_kasir ORDER BY total_omzet DESC, k.id_kasir ASC;',
    'Wajib mengalikan 100.0 (pakai desimal .0) agar pembagian integer tidak dibulatkan menjadi 0 sebelum ROUND(..., 2)!'
  ]
};

const ENRICHED_SQL_EXAM_QUESTIONS = SQL_EXAM_QUESTIONS.map(q => ({
  ...q,
  points: DIFFICULTY_POINTS[q.difficulty] || 20,
  hints: EXTRA_HINTS_BY_ID[q.id] || [q.hint]
}));

function getExamQuestionById(id) {
  const num = Number(id);
  return ENRICHED_SQL_EXAM_QUESTIONS.find(q => q.id === num) || null;
}

module.exports = {
  SQL_EXAM_QUESTIONS: ENRICHED_SQL_EXAM_QUESTIONS,
  DIFFICULTY_POINTS,
  getExamQuestionById
};
