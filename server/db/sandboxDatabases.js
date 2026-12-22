/**
 * Multi-database seed catalog imported directly from the student's MariaDB workspace (/home/zura/code/php).
 * All 10 databases are preserved faithfully with SQLite 3.53+ compatible DDL and exact rows.
 */

const SANDBOX_DATABASES = {
  db_toko: {
    name: 'db_toko',
    label: 'db_toko (Database Utama Ujian)',
    description: 'Basis data transaksi toko BCNF 4 tabel: kasir, barang, nota, dan detail_nota (Jobsheet 11, 12, 13).',
    isPrimaryExamDb: true,
    relationships: [
      { from: 'nota.id_kasir', to: 'kasir.id_kasir', note: '1 kasir melayani banyak nota (KS06 Arul belum punya nota)' },
      { from: 'detail_nota.no_nota', to: 'nota.no_nota', note: '1 nota memiliki banyak baris item barang' },
      { from: 'detail_nota.kode_barang', to: 'barang.kode_barang', note: '1 barang bisa muncul di banyak nota (BR006 Chitato belum terjual)' }
    ],
    ddl: `
      CREATE TABLE kasir (
        id_kasir VARCHAR(5) NOT NULL PRIMARY KEY,
        nama_kasir VARCHAR(50) NOT NULL
      );

      CREATE TABLE barang (
        kode_barang VARCHAR(10) NOT NULL PRIMARY KEY,
        nama_barang VARCHAR(100) NOT NULL
      );

      CREATE TABLE nota (
        no_nota VARCHAR(10) NOT NULL PRIMARY KEY,
        tanggal DATE NOT NULL,
        id_kasir VARCHAR(5) NOT NULL,
        total_belanja INT NOT NULL,
        diskon INT NOT NULL DEFAULT 0,
        tunai INT NOT NULL,
        FOREIGN KEY (id_kasir) REFERENCES kasir(id_kasir)
      );

      CREATE TABLE detail_nota (
        no_nota VARCHAR(10) NOT NULL,
        kode_barang VARCHAR(10) NOT NULL,
        qty INT NOT NULL,
        harga INT NOT NULL,
        PRIMARY KEY (no_nota, kode_barang),
        FOREIGN KEY (no_nota) REFERENCES nota(no_nota),
        FOREIGN KEY (kode_barang) REFERENCES barang(kode_barang)
      );
    `,
    seed: `
      INSERT INTO kasir (id_kasir, nama_kasir) VALUES
        ('KS01', 'Siti'),
        ('KS02', 'Jarwo'),
        ('KS03', 'Budi'),
        ('KS04', 'Rina'),
        ('KS05', 'Agus'),
        ('KS06', 'Arul');

      INSERT INTO barang (kode_barang, nama_barang) VALUES
        ('BR001', 'Aqua 600ml'),
        ('BR002', 'Indomie Goreng'),
        ('BR003', 'Telur Ayam'),
        ('BR004', 'Susu Ultra 250ml'),
        ('BR005', 'Roti Tawar'),
        ('BR006', 'Chitato');

      INSERT INTO nota (no_nota, tanggal, id_kasir, total_belanja, diskon, tunai) VALUES
        ('00024567', '2025-11-03', 'KS01', 58000, 0, 100000),
        ('00024568', '2025-11-03', 'KS02', 22500, 0, 25000),
        ('00024569', '2025-11-04', 'KS03', 46000, 0, 50000),
        ('00024570', '2025-11-04', 'KS01', 31000, 0, 50000),
        ('00024571', '2025-11-05', 'KS04', 34500, 0, 50000),
        ('00024572', '2025-11-05', 'KS05', 43500, 0, 50000),
        ('00024573', '2025-11-06', 'KS02', 68000, 2000, 70000),
        ('00024574', '2025-11-06', 'KS03', 19000, 0, 20000),
        ('00024575', '2025-11-07', 'KS04', 53000, 3000, 50000),
        ('00024576', '2025-11-07', 'KS05', 29500, 0, 30000);

      INSERT INTO detail_nota (no_nota, kode_barang, qty, harga) VALUES
        ('00024567', 'BR001', 2, 3000),
        ('00024567', 'BR002', 1, 3500),
        ('00024567', 'BR003', 1, 28000),
        ('00024567', 'BR004', 1, 8500),
        ('00024567', 'BR005', 1, 12000),
        ('00024568', 'BR002', 3, 3500),
        ('00024568', 'BR005', 1, 12000),
        ('00024569', 'BR001', 6, 3000),
        ('00024569', 'BR003', 1, 28000),
        ('00024570', 'BR002', 4, 3500),
        ('00024570', 'BR004', 2, 8500),
        ('00024571', 'BR002', 3, 3500),
        ('00024571', 'BR005', 2, 12000),
        ('00024572', 'BR002', 2, 3500),
        ('00024572', 'BR003', 1, 28000),
        ('00024572', 'BR004', 1, 8500),
        ('00024573', 'BR003', 2, 28000),
        ('00024573', 'BR005', 1, 12000),
        ('00024574', 'BR001', 2, 3000),
        ('00024574', 'BR002', 1, 4500),
        ('00024574', 'BR004', 1, 8500),
        ('00024575', 'BR001', 2, 4000),
        ('00024575', 'BR003', 1, 28000),
        ('00024575', 'BR004', 2, 8500),
        ('00024576', 'BR002', 5, 3500),
        ('00024576', 'BR005', 1, 12000);
    `
  },

  akademik: {
    name: 'akademik',
    label: 'akademik',
    description: 'Sistem akademik kampus: mahasiswa, dosen, matakuliah, status_mk, ambil_mk, dan mengajar.',
    isPrimaryExamDb: false,
    relationships: [
      { from: 'matakuliah.status_mk', to: 'status_mk.kd_status', note: 'Status T (TA) belum memiliki matakuliah' },
      { from: 'ambil_mk.nim_mhs', to: 'mahasiswa.NIM', note: 'Relasi KRS mahasiswa' },
      { from: 'mengajar.nik_dosen', to: 'dosen.nik_dosen', note: 'Relasi pengampu matakuliah' }
    ],
    ddl: `
      CREATE TABLE status_mk (
        kd_status VARCHAR(3) NOT NULL PRIMARY KEY,
        nama_status VARCHAR(15) DEFAULT NULL
      );

      CREATE TABLE dosen (
        nik_dosen VARCHAR(40) NOT NULL PRIMARY KEY,
        nama_dosen VARCHAR(100) DEFAULT NULL,
        sandi VARCHAR(500) DEFAULT NULL
      );

      CREATE TABLE mahasiswa (
        NIM VARCHAR(20) NOT NULL PRIMARY KEY,
        NAMA VARCHAR(100) DEFAULT NULL,
        SANDI VARCHAR(500) DEFAULT NULL
      );

      CREATE TABLE matakuliah (
        kd_mk VARCHAR(10) NOT NULL PRIMARY KEY,
        nama_mk VARCHAR(100) DEFAULT NULL,
        sks_mk INT DEFAULT NULL,
        status_mk VARCHAR(3) DEFAULT NULL,
        FOREIGN KEY (status_mk) REFERENCES status_mk(kd_status)
      );

      CREATE TABLE ambil_mk (
        no INT NOT NULL PRIMARY KEY,
        nim_mhs VARCHAR(20) DEFAULT NULL,
        kd_mk VARCHAR(10) DEFAULT NULL,
        FOREIGN KEY (nim_mhs) REFERENCES mahasiswa(NIM),
        FOREIGN KEY (kd_mk) REFERENCES matakuliah(kd_mk)
      );

      CREATE TABLE mengajar (
        no INT NOT NULL PRIMARY KEY,
        nik_dosen VARCHAR(40) DEFAULT NULL,
        kd_mk VARCHAR(10) DEFAULT NULL,
        FOREIGN KEY (nik_dosen) REFERENCES dosen(nik_dosen),
        FOREIGN KEY (kd_mk) REFERENCES matakuliah(kd_mk)
      );
    `,
    seed: `
      INSERT INTO status_mk VALUES
        ('K', 'Keahlian'),
        ('P', 'Pilihan'),
        ('T', 'TA'),
        ('U', 'Umum'),
        ('W', 'Wajib');

      INSERT INTO dosen VALUES
        ('D01', 'Hendra', '123'),
        ('D02', 'Wahyuni', '123'),
        ('D03', 'Agus', '123'),
        ('D04', 'Ratna', '123'),
        ('D05', 'Faisal', '123');

      INSERT INTO mahasiswa VALUES
        ('2301', 'Adi', '123'),
        ('2302', 'Bagus', '123'),
        ('2303', 'Caca', '123'),
        ('2304', 'Dimas', '123'),
        ('2305', 'Elisa', '123');

      INSERT INTO matakuliah VALUES
        ('M01', 'Alpro', 3, 'W'),
        ('M02', 'Basdat', 3, 'W'),
        ('M03', 'Web', 3, 'K'),
        ('M04', 'AI', 3, 'P'),
        ('M05', 'PKn', 2, 'U');

      INSERT INTO ambil_mk VALUES
        (1, '2301', 'M01'),
        (2, '2302', 'M02'),
        (3, '2303', 'M03'),
        (4, '2304', 'M04'),
        (5, '2305', 'M05');

      INSERT INTO mengajar VALUES
        (1, 'D01', 'M01'),
        (2, 'D02', 'M02'),
        (3, 'D03', 'M03'),
        (4, 'D04', 'M04'),
        (5, 'D05', 'M05');
    `
  },

  restoran: {
    name: 'restoran',
    label: 'restoran',
    description: 'Database pemesanan restoran: kategori_menu, menu, pelanggan, pesanan, detail_pesanan, dan pembayaran.',
    isPrimaryExamDb: false,
    relationships: [
      { from: 'menu.id_kategori', to: 'kategori_menu.id_kategori', note: 'Kategori setiap menu' },
      { from: 'pesanan.id_pelanggan', to: 'pelanggan.id_pelanggan', note: 'Pesanan milik pelanggan' },
      { from: 'detail_pesanan.id_pesanan', to: 'pesanan.id_pesanan', note: 'Rincian item pesanan' }
    ],
    ddl: `
      CREATE TABLE kategori_menu (
        id_kategori VARCHAR(10) NOT NULL PRIMARY KEY,
        nama_kategori VARCHAR(30) DEFAULT NULL,
        keterangan VARCHAR(100) DEFAULT NULL
      );

      CREATE TABLE menu (
        id_menu VARCHAR(10) NOT NULL PRIMARY KEY,
        id_kategori VARCHAR(10) DEFAULT NULL,
        nama_menu VARCHAR(50) DEFAULT NULL,
        harga INT DEFAULT NULL,
        status VARCHAR(20) DEFAULT NULL,
        FOREIGN KEY (id_kategori) REFERENCES kategori_menu(id_kategori)
      );

      CREATE TABLE pelanggan (
        id_pelanggan VARCHAR(10) NOT NULL PRIMARY KEY,
        nama VARCHAR(50) DEFAULT NULL,
        no_telepon VARCHAR(15) DEFAULT NULL,
        alamat VARCHAR(50) DEFAULT NULL
      );

      CREATE TABLE pesanan (
        id_pesanan VARCHAR(10) NOT NULL PRIMARY KEY,
        id_pelanggan VARCHAR(10) DEFAULT NULL,
        tgl_pesanan DATE DEFAULT NULL,
        total INT DEFAULT NULL,
        status_pesanan VARCHAR(20) DEFAULT NULL,
        FOREIGN KEY (id_pelanggan) REFERENCES pelanggan(id_pelanggan)
      );

      CREATE TABLE detail_pesanan (
        id_detail VARCHAR(10) NOT NULL PRIMARY KEY,
        id_pesanan VARCHAR(10) DEFAULT NULL,
        id_menu VARCHAR(10) DEFAULT NULL,
        jumlah INT DEFAULT NULL,
        harga INT DEFAULT NULL,
        subtotal INT DEFAULT NULL,
        FOREIGN KEY (id_pesanan) REFERENCES pesanan(id_pesanan),
        FOREIGN KEY (id_menu) REFERENCES menu(id_menu)
      );

      CREATE TABLE pembayaran (
        id_pembayaran VARCHAR(10) NOT NULL PRIMARY KEY,
        id_pesanan VARCHAR(10) DEFAULT NULL,
        tgl_pembayaran DATE DEFAULT NULL,
        metode_pembayaran VARCHAR(20) DEFAULT NULL,
        jumlah_bayar INT DEFAULT NULL,
        status_pembayaran VARCHAR(20) DEFAULT NULL,
        FOREIGN KEY (id_pesanan) REFERENCES pesanan(id_pesanan)
      );
    `,
    seed: `
      INSERT INTO kategori_menu VALUES
        ('K01', 'Makanan', 'Menu makan'),
        ('K02', 'Minuman', 'Minum dingin'),
        ('K03', 'Kopi', 'Kopi panas'),
        ('K04', 'Snack', 'Camilan'),
        ('K05', 'Dessert', 'Penutup');

      INSERT INTO menu VALUES
        ('M01', 'K01', 'Nasgor', 15000, 'Ada'),
        ('M02', 'K02', 'Es Teh', 5000, 'Ada'),
        ('M03', 'K03', 'Kopi', 10000, 'Ada'),
        ('M04', 'K04', 'Kentang', 12000, 'Ada'),
        ('M05', 'K05', 'Puding', 8000, 'Ada');

      INSERT INTO pelanggan VALUES
        ('P01', 'Ali', '0811', 'Jl 1'),
        ('P02', 'Budi', '0812', 'Jl 2'),
        ('P03', 'Citra', '0813', 'Jl 3'),
        ('P04', 'Deni', '0814', 'Jl 4'),
        ('P05', 'Eka', '0815', 'Jl 5');

      INSERT INTO pesanan VALUES
        ('PS1', 'P01', '2024-03-01', 15000, 'Selesai'),
        ('PS2', 'P02', '2024-03-01', 5000, 'Selesai'),
        ('PS3', 'P03', '2024-03-02', 10000, 'Selesai'),
        ('PS4', 'P04', '2024-03-02', 12000, 'Selesai'),
        ('PS5', 'P05', '2024-03-03', 8000, 'Proses');

      INSERT INTO detail_pesanan VALUES
        ('D01', 'PS1', 'M01', 1, 15000, 15000),
        ('D02', 'PS2', 'M02', 1, 5000, 5000),
        ('D03', 'PS3', 'M03', 1, 10000, 10000),
        ('D04', 'PS4', 'M04', 1, 12000, 12000),
        ('D05', 'PS5', 'M05', 1, 8000, 8000);

      INSERT INTO pembayaran VALUES
        ('BY1', 'PS1', '2024-03-01', 'Cash', 15000, 'Lunas'),
        ('BY2', 'PS2', '2024-03-01', 'QRIS', 5000, 'Lunas'),
        ('BY3', 'PS3', '2024-03-02', 'Cash', 10000, 'Lunas'),
        ('BY4', 'PS4', '2024-03-02', 'QRIS', 12000, 'Lunas'),
        ('BY5', 'PS5', '2024-03-03', 'Cash', 8000, 'Pending');
    `
  },

  hotel: {
    name: 'hotel',
    label: 'hotel',
    description: 'Database reservasi hotel: Tipe_Kamar, Kamar, Tamu, Reservasi, Detail_Reservasi, dan Pembayaran.',
    isPrimaryExamDb: false,
    relationships: [
      { from: 'Kamar.id_tipe_kamar', to: 'Tipe_Kamar.id_tipe_kamar', note: 'Tipe kamar hotel' },
      { from: 'Reservasi.id_tamu', to: 'Tamu.id_tamu', note: 'Tamu pemesan reservasi' },
      { from: 'Pembayaran.id_detail', to: 'Detail_Reservasi.id_detail', note: 'Pembayaran per detail reservasi' }
    ],
    ddl: `
      CREATE TABLE Tipe_Kamar (
        id_tipe_kamar VARCHAR(10) NOT NULL PRIMARY KEY,
        nama_tipe VARCHAR(30) DEFAULT NULL,
        kapasitas INT DEFAULT NULL,
        harga_standar INT DEFAULT NULL,
        keterangan VARCHAR(100) DEFAULT NULL
      );

      CREATE TABLE Kamar (
        id_kamar VARCHAR(10) NOT NULL PRIMARY KEY,
        id_tipe_kamar VARCHAR(10) DEFAULT NULL,
        nomor_kamar VARCHAR(10) DEFAULT NULL,
        lantai INT DEFAULT NULL,
        harga_per_malam INT DEFAULT NULL,
        status_kamar VARCHAR(20) DEFAULT NULL,
        FOREIGN KEY (id_tipe_kamar) REFERENCES Tipe_Kamar(id_tipe_kamar)
      );

      CREATE TABLE Tamu (
        id_tamu VARCHAR(10) NOT NULL PRIMARY KEY,
        nama_tamu VARCHAR(50) DEFAULT NULL,
        no_telepon VARCHAR(15) DEFAULT NULL,
        email VARCHAR(50) DEFAULT NULL,
        alamat VARCHAR(50) DEFAULT NULL,
        identitas VARCHAR(30) DEFAULT NULL,
        tgl_daftar DATE DEFAULT NULL
      );

      CREATE TABLE Reservasi (
        id_reservasi VARCHAR(10) NOT NULL PRIMARY KEY,
        id_tamu VARCHAR(10) DEFAULT NULL,
        tgl_reservasi DATE DEFAULT NULL,
        tgl_checkin DATE DEFAULT NULL,
        tgl_checkout DATE DEFAULT NULL,
        jumlah_tamu INT DEFAULT NULL,
        status_reservasi VARCHAR(20) DEFAULT NULL,
        total_biaya INT DEFAULT NULL,
        FOREIGN KEY (id_tamu) REFERENCES Tamu(id_tamu)
      );

      CREATE TABLE Detail_Reservasi (
        id_detail VARCHAR(10) NOT NULL PRIMARY KEY,
        id_reservasi VARCHAR(10) DEFAULT NULL,
        id_kamar VARCHAR(10) DEFAULT NULL,
        jumlah_kamar INT DEFAULT NULL,
        harga_per_malam INT DEFAULT NULL,
        subtotal INT DEFAULT NULL,
        FOREIGN KEY (id_reservasi) REFERENCES Reservasi(id_reservasi),
        FOREIGN KEY (id_kamar) REFERENCES Kamar(id_kamar)
      );

      CREATE TABLE Pembayaran (
        id_pembayaran VARCHAR(10) NOT NULL PRIMARY KEY,
        id_detail VARCHAR(10) DEFAULT NULL,
        tgl_pembayaran DATE DEFAULT NULL,
        metode_pembayaran VARCHAR(20) DEFAULT NULL,
        jumlah_bayar INT DEFAULT NULL,
        status_pembayaran VARCHAR(20) DEFAULT NULL,
        bukti_pembayaran VARCHAR(100) DEFAULT NULL,
        FOREIGN KEY (id_detail) REFERENCES Detail_Reservasi(id_detail)
      );
    `,
    seed: `
      INSERT INTO Tipe_Kamar VALUES
        ('TK1', 'Std', 1, 100000, 'AC'),
        ('TK2', 'Dlx', 2, 200000, 'AC TV'),
        ('TK3', 'Sup', 2, 300000, 'AC TV Balkon'),
        ('TK4', 'Fam', 4, 400000, 'Keluarga'),
        ('TK5', 'Ste', 4, 500000, 'Mewah');

      INSERT INTO Kamar VALUES
        ('K101', 'TK1', '101', 1, 100000, 'Kosong'),
        ('K102', 'TK2', '102', 1, 200000, 'Isi'),
        ('K103', 'TK3', '103', 1, 300000, 'Kosong'),
        ('K104', 'TK4', '104', 2, 400000, 'Isi'),
        ('K105', 'TK5', '105', 2, 500000, 'Kosong');

      INSERT INTO Tamu VALUES
        ('T01', 'Ali', '0811', 'a@m.id', 'Jkt', 'KTP1', '2024-01-01'),
        ('T02', 'Budi', '0812', 'b@m.id', 'Bdg', 'KTP2', '2024-01-02'),
        ('T03', 'Cici', '0813', 'c@m.id', 'Sby', 'KTP3', '2024-01-03'),
        ('T04', 'Deni', '0814', 'd@m.id', 'Yog', 'KTP4', '2024-01-04'),
        ('T05', 'Eva', '0815', 'e@m.id', 'Smg', 'KTP5', '2024-01-05');

      INSERT INTO Reservasi VALUES
        ('R01', 'T01', '2024-01-01', '2024-01-02', '2024-01-03', 1, 'OK', 100000),
        ('R02', 'T02', '2024-01-02', '2024-01-03', '2024-01-04', 2, 'OK', 200000),
        ('R03', 'T03', '2024-01-03', '2024-01-04', '2024-01-05', 2, 'OK', 300000),
        ('R04', 'T04', '2024-01-04', '2024-01-05', '2024-01-06', 4, 'OK', 400000),
        ('R05', 'T05', '2024-01-05', '2024-01-06', '2024-01-07', 4, 'OK', 500000);

      INSERT INTO Detail_Reservasi VALUES
        ('DR1', 'R01', 'K101', 1, 100000, 100000),
        ('DR2', 'R02', 'K102', 1, 200000, 200000),
        ('DR3', 'R03', 'K103', 1, 300000, 300000),
        ('DR4', 'R04', 'K104', 1, 400000, 400000),
        ('DR5', 'R05', 'K105', 1, 500000, 500000);

      INSERT INTO Pembayaran VALUES
        ('P01', 'DR1', '2024-01-02', 'Cash', 100000, 'Lunas', 'b1.jpg'),
        ('P02', 'DR2', '2024-01-03', 'BCA', 200000, 'Lunas', 'b2.jpg'),
        ('P03', 'DR3', '2024-01-04', 'QRIS', 300000, 'Lunas', 'b3.jpg'),
        ('P04', 'DR4', '2024-01-05', 'BRI', 400000, 'Lunas', 'b4.jpg'),
        ('P05', 'DR5', '2024-01-06', 'Cash', 500000, 'Lunas', 'b5.jpg');
    `
  },

  penggajian_karyawan: {
    name: 'penggajian_karyawan',
    label: 'penggajian_karyawan',
    description: 'Database penggajian: jabatan, karyawan, absensi, gaji, potongan, dan tunjangan.',
    isPrimaryExamDb: false,
    relationships: [
      { from: 'karyawan.id_jabatan', to: 'jabatan.id_jabatan', note: 'Jabatan karyawan' },
      { from: 'absensi.id_karyawan', to: 'karyawan.id_karyawan', note: 'Rekap kehadiran' },
      { from: 'gaji.id_absensi', to: 'absensi.id_absensi', note: 'Slip gaji berdasarkan absensi' }
    ],
    ddl: `
      CREATE TABLE jabatan (
        id_jabatan VARCHAR(10) NOT NULL PRIMARY KEY,
        nama_jabatan VARCHAR(30) DEFAULT NULL,
        gaji_pokok INT DEFAULT NULL
      );

      CREATE TABLE karyawan (
        id_karyawan VARCHAR(10) NOT NULL PRIMARY KEY,
        nama VARCHAR(50) DEFAULT NULL,
        nik VARCHAR(20) DEFAULT NULL,
        alamat VARCHAR(50) DEFAULT NULL,
        no_telepon VARCHAR(15) DEFAULT NULL,
        tgl_masuk DATE DEFAULT NULL,
        id_jabatan VARCHAR(10) DEFAULT NULL,
        FOREIGN KEY (id_jabatan) REFERENCES jabatan(id_jabatan)
      );

      CREATE TABLE absensi (
        id_absensi VARCHAR(10) NOT NULL PRIMARY KEY,
        id_karyawan VARCHAR(10) DEFAULT NULL,
        tanggal DATE DEFAULT NULL,
        jam_masuk VARCHAR(10) DEFAULT NULL,
        jam_keluar VARCHAR(10) DEFAULT NULL,
        status VARCHAR(20) DEFAULT NULL,
        FOREIGN KEY (id_karyawan) REFERENCES karyawan(id_karyawan)
      );

      CREATE TABLE gaji (
        id_gaji VARCHAR(10) NOT NULL PRIMARY KEY,
        id_karyawan VARCHAR(10) DEFAULT NULL,
        id_absensi VARCHAR(10) DEFAULT NULL,
        periode VARCHAR(20) DEFAULT NULL,
        gaji_pokok INT DEFAULT NULL,
        tunjangan INT DEFAULT NULL,
        potongan INT DEFAULT NULL,
        total_gaji INT DEFAULT NULL,
        tgl_penggajian DATE DEFAULT NULL,
        FOREIGN KEY (id_karyawan) REFERENCES karyawan(id_karyawan),
        FOREIGN KEY (id_absensi) REFERENCES absensi(id_absensi)
      );

      CREATE TABLE potongan (
        id_potongan VARCHAR(10) NOT NULL PRIMARY KEY,
        nama_potongan VARCHAR(30) DEFAULT NULL,
        jumlah INT DEFAULT NULL,
        keterangan VARCHAR(100) DEFAULT NULL
      );

      CREATE TABLE tunjangan (
        id_tunjangan VARCHAR(10) NOT NULL PRIMARY KEY,
        nama_tunjangan VARCHAR(30) DEFAULT NULL,
        jumlah INT DEFAULT NULL,
        keterangan VARCHAR(100) DEFAULT NULL
      );
    `,
    seed: `
      INSERT INTO jabatan VALUES
        ('J01', 'Manajer', 5000000),
        ('J02', 'SPV', 4000000),
        ('J03', 'Staf', 3000000),
        ('J04', 'Admin', 2500000),
        ('J05', 'OB', 2000000);

      INSERT INTO karyawan VALUES
        ('K01', 'Andi', '3201', 'Jl 1', '0811', '2023-01-01', 'J01'),
        ('K02', 'Budi', '3202', 'Jl 2', '0812', '2023-02-01', 'J02'),
        ('K03', 'Candra', '3203', 'Jl 3', '0813', '2023-03-01', 'J03'),
        ('K04', 'Deni', '3204', 'Jl 4', '0814', '2023-04-01', 'J04'),
        ('K05', 'Eko', '3205', 'Jl 5', '0815', '2023-05-01', 'J05');

      INSERT INTO absensi VALUES
        ('AB1', 'K01', '2024-03-01', '08:00', '17:00', 'Hadir'),
        ('AB2', 'K02', '2024-03-01', '08:00', '17:00', 'Hadir'),
        ('AB3', 'K03', '2024-03-01', '08:00', '17:00', 'Hadir'),
        ('AB4', 'K04', '2024-03-01', '08:15', '17:00', 'Telat'),
        ('AB5', 'K05', '2024-03-01', '08:00', '17:00', 'Hadir');

      INSERT INTO gaji VALUES
        ('G01', 'K01', 'AB1', 'Mar24', 5000000, 500000, 50000, 5450000, '2024-03-25'),
        ('G02', 'K02', 'AB2', 'Mar24', 4000000, 400000, 40000, 4360000, '2024-03-25'),
        ('G03', 'K03', 'AB3', 'Mar24', 3000000, 300000, 30000, 3270000, '2024-03-25'),
        ('G04', 'K04', 'AB4', 'Mar24', 2500000, 200000, 20000, 2680000, '2024-03-25'),
        ('G05', 'K05', 'AB5', 'Mar24', 2000000, 100000, 10000, 2090000, '2024-03-25');

      INSERT INTO potongan VALUES
        ('PT1', 'BPJS', 50000, 'Iuran'),
        ('PT2', 'PPH', 100000, 'Pajak'),
        ('PT3', 'Telat', 25000, 'Denda'),
        ('PT4', 'Kas', 10000, 'Kas'),
        ('PT5', 'Absen', 50000, 'Alpha');

      INSERT INTO tunjangan VALUES
        ('TJ1', 'Makan', 300000, 'Uang makan'),
        ('TJ2', 'Trans', 200000, 'Transport'),
        ('TJ3', 'Kesehatan', 150000, 'BPJS'),
        ('TJ4', 'Kinerja', 500000, 'Bonus KPI'),
        ('TJ5', 'Bonus', 1000000, 'THR');
    `
  },

  perpustakaan: {
    name: 'perpustakaan',
    label: 'perpustakaan',
    description: 'Database perpustakaan: anggota, buku, pegawai, mahasiswa, dan data_penyimpanan.',
    isPrimaryExamDb: false,
    relationships: [
      { from: 'data_penyimpanan.no_anggota', to: 'anggota.no_anggota', note: 'Peminjam buku' },
      { from: 'data_penyimpanan.no_buku', to: 'buku.no_buku', note: 'Buku yang dipinjam' },
      { from: 'data_penyimpanan.id_pegawai', to: 'pegawai.id', note: 'Petugas pencatat' }
    ],
    ddl: `
      CREATE TABLE anggota (
        no_anggota CHAR(10) NOT NULL PRIMARY KEY,
        nama VARCHAR(30) DEFAULT NULL,
        no_telp VARCHAR(15) DEFAULT NULL
      );

      CREATE TABLE buku (
        no_buku CHAR(10) NOT NULL PRIMARY KEY,
        judul VARCHAR(50) DEFAULT NULL,
        penerbit VARCHAR(30) DEFAULT NULL,
        thn_terbit INT DEFAULT NULL,
        pengarang VARCHAR(30) DEFAULT NULL
      );

      CREATE TABLE mahasiswa (
        nim CHAR(9) NOT NULL PRIMARY KEY,
        nama VARCHAR(30) DEFAULT NULL,
        alamat VARCHAR(50) DEFAULT NULL,
        no_telp VARCHAR(15) DEFAULT NULL
      );

      CREATE TABLE pegawai (
        id CHAR(5) NOT NULL PRIMARY KEY,
        nama VARCHAR(30) DEFAULT NULL,
        no_telp VARCHAR(15) DEFAULT NULL,
        alamat VARCHAR(50) DEFAULT NULL
      );

      CREATE TABLE data_penyimpanan (
        paraf CHAR(5) NOT NULL PRIMARY KEY,
        no_anggota CHAR(10) DEFAULT NULL,
        no_buku CHAR(10) DEFAULT NULL,
        tgl_pinjam DATE DEFAULT NULL,
        tgl_kembali DATE DEFAULT NULL,
        judul_buku VARCHAR(50) DEFAULT NULL,
        nama_peminjam VARCHAR(30) DEFAULT NULL,
        id_pegawai CHAR(5) DEFAULT NULL,
        FOREIGN KEY (no_anggota) REFERENCES anggota(no_anggota),
        FOREIGN KEY (no_buku) REFERENCES buku(no_buku),
        FOREIGN KEY (id_pegawai) REFERENCES pegawai(id)
      );
    `,
    seed: `
      INSERT INTO anggota VALUES
        ('A01', 'Adi', '0811'),
        ('A02', 'Budi', '0812'),
        ('A03', 'Cici', '0813'),
        ('A04', 'Deni', '0814'),
        ('A05', 'Eka', '0815');

      INSERT INTO buku VALUES
        ('B01', 'PHP', 'Andi', 2021, 'Ali'),
        ('B02', 'Basdat', 'Informatika', 2020, 'Beni'),
        ('B03', 'Alpro', 'Erlangga', 2019, 'Caca'),
        ('B04', 'Jaringan', 'Gava', 2022, 'Dodi'),
        ('B05', 'AI', 'Salemba', 2023, 'Edi');

      INSERT INTO mahasiswa VALUES
        ('230101001', 'Adi', 'Jl A', '0811'),
        ('230101002', 'Budi', 'Jl B', '0812'),
        ('230101003', 'Cici', 'Jl C', '0813'),
        ('230101004', 'Deni', 'Jl D', '0814'),
        ('230101005', 'Eka', 'Jl E', '0815');

      INSERT INTO pegawai VALUES
        ('P01', 'Siti', '0821', 'Jl 1'),
        ('P02', 'Agus', '0822', 'Jl 2'),
        ('P03', 'Rina', '0823', 'Jl 3'),
        ('P04', 'Doni', '0824', 'Jl 4'),
        ('P05', 'Maya', '0825', 'Jl 5');

      INSERT INTO data_penyimpanan VALUES
        ('PF1', 'A01', 'B01', '2024-01-01', '2024-01-08', 'PHP', 'Adi', 'P01'),
        ('PF2', 'A02', 'B02', '2024-01-02', '2024-01-09', 'Basdat', 'Budi', 'P02'),
        ('PF3', 'A03', 'B03', '2024-01-03', '2024-01-10', 'Alpro', 'Cici', 'P03'),
        ('PF4', 'A04', 'B04', '2024-01-04', '2024-01-11', 'Jaringan', 'Deni', 'P04'),
        ('PF5', 'A05', 'B05', '2024-01-05', '2024-01-12', 'AI', 'Eka', 'P05');
    `
  },

  rental_mobil: {
    name: 'rental_mobil',
    label: 'rental_mobil',
    description: 'Database sewa kendaraan: mobil, pelanggan, supir, transaksi, detail_transaksi, dan pembayaran.',
    isPrimaryExamDb: false,
    relationships: [
      { from: 'transaksi.id_pelanggan', to: 'pelanggan.id_pelanggan', note: 'Penyewa mobil' },
      { from: 'detail_transaksi.id_mobil', to: 'mobil.id_mobil', note: 'Unit mobil disewa' },
      { from: 'detail_transaksi.id_supir', to: 'supir.id_supir', note: 'Supir bertugas' }
    ],
    ddl: `
      CREATE TABLE mobil (
        id_mobil VARCHAR(10) NOT NULL PRIMARY KEY,
        nama_mobil VARCHAR(50) DEFAULT NULL,
        jenis VARCHAR(30) DEFAULT NULL,
        plat_nomor VARCHAR(15) DEFAULT NULL,
        tahun INT DEFAULT NULL,
        harga_sewa_per_hari INT DEFAULT NULL,
        status VARCHAR(20) DEFAULT NULL
      );

      CREATE TABLE pelanggan (
        id_pelanggan VARCHAR(10) NOT NULL PRIMARY KEY,
        nama VARCHAR(50) DEFAULT NULL,
        no_telepon VARCHAR(15) DEFAULT NULL,
        email VARCHAR(50) DEFAULT NULL,
        alamat VARCHAR(50) DEFAULT NULL,
        tgl_daftar DATE DEFAULT NULL
      );

      CREATE TABLE supir (
        id_supir VARCHAR(10) NOT NULL PRIMARY KEY,
        nama_supir VARCHAR(50) DEFAULT NULL,
        no_telepon VARCHAR(15) DEFAULT NULL,
        alamat VARCHAR(50) DEFAULT NULL,
        no_sim VARCHAR(20) DEFAULT NULL
      );

      CREATE TABLE transaksi (
        id_transaksi VARCHAR(10) NOT NULL PRIMARY KEY,
        id_pelanggan VARCHAR(10) DEFAULT NULL,
        id_mobil VARCHAR(10) DEFAULT NULL,
        tgl_sewa DATE DEFAULT NULL,
        tgl_kembali_rencana DATE DEFAULT NULL,
        tgl_kembali_real DATE DEFAULT NULL,
        total_biaya INT DEFAULT NULL,
        status VARCHAR(20) DEFAULT NULL,
        FOREIGN KEY (id_pelanggan) REFERENCES pelanggan(id_pelanggan),
        FOREIGN KEY (id_mobil) REFERENCES mobil(id_mobil)
      );

      CREATE TABLE detail_transaksi (
        id_detail VARCHAR(10) NOT NULL PRIMARY KEY,
        id_transaksi VARCHAR(10) DEFAULT NULL,
        id_mobil VARCHAR(10) DEFAULT NULL,
        id_supir VARCHAR(10) DEFAULT NULL,
        jumlah_hari INT DEFAULT NULL,
        harga_sewa INT DEFAULT NULL,
        subtotal INT DEFAULT NULL,
        FOREIGN KEY (id_transaksi) REFERENCES transaksi(id_transaksi),
        FOREIGN KEY (id_mobil) REFERENCES mobil(id_mobil),
        FOREIGN KEY (id_supir) REFERENCES supir(id_supir)
      );

      CREATE TABLE pembayaran (
        id_pembayaran VARCHAR(10) NOT NULL PRIMARY KEY,
        id_transaksi VARCHAR(10) DEFAULT NULL,
        tgl_pembayaran DATE DEFAULT NULL,
        metode_pembayaran VARCHAR(20) DEFAULT NULL,
        jumlah_bayar INT DEFAULT NULL,
        status_pembayaran VARCHAR(20) DEFAULT NULL,
        bukti_pembayaran VARCHAR(100) DEFAULT NULL,
        FOREIGN KEY (id_transaksi) REFERENCES transaksi(id_transaksi)
      );
    `,
    seed: `
      INSERT INTO mobil VALUES
        ('M01', 'Avanza', 'MPV', 'B 1 A', 2021, 300000, 'Ada'),
        ('M02', 'Innova', 'MPV', 'B 2 B', 2022, 500000, 'Sewa'),
        ('M03', 'Brio', 'City', 'B 3 C', 2020, 250000, 'Ada'),
        ('M04', 'Pajero', 'SUV', 'B 4 D', 2023, 800000, 'Sewa'),
        ('M05', 'Hiace', 'Van', 'B 5 E', 2022, 900000, 'Ada');

      INSERT INTO pelanggan VALUES
        ('P01', 'Ari', '0811', 'a@m.id', 'Jkt', '2024-01-01'),
        ('P02', 'Budi', '0812', 'b@m.id', 'Bdg', '2024-01-02'),
        ('P03', 'Caca', '0813', 'c@m.id', 'Sby', '2024-01-03'),
        ('P04', 'Dodi', '0814', 'd@m.id', 'Yog', '2024-01-04'),
        ('P05', 'Edi', '0815', 'e@m.id', 'Smg', '2024-01-05');

      INSERT INTO supir VALUES
        ('S01', 'Joko', '0821', 'Jl 1', 'SIM1'),
        ('S02', 'Koko', '0822', 'Jl 2', 'SIM2'),
        ('S03', 'Luki', '0823', 'Jl 3', 'SIM3'),
        ('S04', 'Maman', '0824', 'Jl 4', 'SIM4'),
        ('S05', 'Nana', '0825', 'Jl 5', 'SIM5');

      INSERT INTO transaksi VALUES
        ('TR1', 'P01', 'M01', '2024-03-01', '2024-03-02', '2024-03-02', 300000, 'Selesai'),
        ('TR2', 'P02', 'M02', '2024-03-02', '2024-03-03', '2024-03-03', 500000, 'Selesai'),
        ('TR3', 'P03', 'M03', '2024-03-03', '2024-03-04', '2024-03-04', 250000, 'Selesai'),
        ('TR4', 'P04', 'M04', '2024-03-04', '2024-03-05', '2024-03-05', 800000, 'Jalan'),
        ('TR5', 'P05', 'M05', '2024-03-05', '2024-03-06', '2024-03-06', 900000, 'Jalan');

      INSERT INTO detail_transaksi VALUES
        ('DT1', 'TR1', 'M01', 'S01', 1, 300000, 300000),
        ('DT2', 'TR2', 'M02', 'S02', 1, 500000, 500000),
        ('DT3', 'TR3', 'M03', 'S03', 1, 250000, 250000),
        ('DT4', 'TR4', 'M04', 'S04', 1, 800000, 800000),
        ('DT5', 'TR5', 'M05', 'S05', 1, 900000, 900000);

      INSERT INTO pembayaran VALUES
        ('PB1', 'TR1', '2024-03-01', 'Cash', 300000, 'Lunas', 'b1.png'),
        ('PB2', 'TR2', '2024-03-02', 'BCA', 500000, 'Lunas', 'b2.png'),
        ('PB3', 'TR3', '2024-03-03', 'QRIS', 250000, 'Lunas', 'b3.png'),
        ('PB4', 'TR4', '2024-03-04', 'BRI', 800000, 'Lunas', 'b4.png'),
        ('PB5', 'TR5', '2024-03-05', 'Cash', 900000, 'Pending', 'b5.png');
    `
  },

  resep_obat: {
    name: 'resep_obat',
    label: 'resep_obat',
    description: 'Database apotek/klinik: DOKTER, PASIEN, OBAT, RESEP, dan DETAIL_RESEP (dengan nilai NULL nyata).',
    isPrimaryExamDb: false,
    relationships: [
      { from: 'RESEP.ID_DOKTER', to: 'DOKTER.ID_DOKTER', note: 'Dokter penulis resep' },
      { from: 'RESEP.ID_PASIEN', to: 'PASIEN.ID_PASIEN', note: 'Pasien P-003 & P-004 belum punya resep' },
      { from: 'DETAIL_RESEP.KODE_OBAT', to: 'OBAT.KODE_OBAT', note: 'Obat dalam tiap resep' }
    ],
    ddl: `
      CREATE TABLE DOKTER (
        ID_DOKTER CHAR(5) NOT NULL PRIMARY KEY,
        NAMA_DOKTER VARCHAR(25) DEFAULT NULL,
        ALAMAT_DOKTER VARCHAR(30) DEFAULT NULL,
        TELEPON VARCHAR(15) DEFAULT NULL
      );

      CREATE TABLE OBAT (
        KODE_OBAT CHAR(5) NOT NULL PRIMARY KEY,
        NAMA_OBAT VARCHAR(30) DEFAULT NULL,
        SATUAN_OBAT VARCHAR(10) DEFAULT NULL,
        HARGA_OBAT INT DEFAULT NULL,
        STOK_OBAT INT DEFAULT NULL
      );

      CREATE TABLE PASIEN (
        ID_PASIEN CHAR(5) NOT NULL PRIMARY KEY,
        NAMA_PASIEN VARCHAR(20) DEFAULT NULL,
        ALAMAT_PASIEN VARCHAR(30) DEFAULT NULL,
        KOTA_PASIEN VARCHAR(15) DEFAULT NULL
      );

      CREATE TABLE RESEP (
        NO_RESEP CHAR(10) NOT NULL PRIMARY KEY,
        TGL_RESEP DATE DEFAULT NULL,
        ID_DOKTER CHAR(5) DEFAULT NULL,
        ID_PASIEN CHAR(5) DEFAULT NULL,
        TOTAL_RESEP INT DEFAULT NULL,
        FOREIGN KEY (ID_DOKTER) REFERENCES DOKTER(ID_DOKTER),
        FOREIGN KEY (ID_PASIEN) REFERENCES PASIEN(ID_PASIEN)
      );

      CREATE TABLE DETAIL_RESEP (
        NO_RESEP CHAR(10) NOT NULL,
        KODE_OBAT CHAR(5) NOT NULL,
        HARGA_OBAT INT DEFAULT NULL,
        JUMLAH_OBAT INT DEFAULT NULL,
        SUBTOTAL INT DEFAULT NULL,
        PRIMARY KEY (NO_RESEP, KODE_OBAT),
        FOREIGN KEY (NO_RESEP) REFERENCES RESEP(NO_RESEP),
        FOREIGN KEY (KODE_OBAT) REFERENCES OBAT(KODE_OBAT)
      );
    `,
    seed: `
      INSERT INTO DOKTER VALUES
        ('D-001', 'dr. Suwanto Raharjo', 'Jl. Perintis 41 Purwokerto', '081245745147'),
        ('D-002', 'dr. Emi Susanti', 'Jl. Patriot 12 Purbalingga', NULL),
        ('D-004', 'dr. Gusti Prihananto', 'Jl. Kenanga 10 Sokaraja', NULL);

      INSERT INTO OBAT VALUES
        ('O-001', 'Paracetamol', 'Tablet', 25000, 70),
        ('O-002', 'Cefadroxil', 'Kapsul', 20000, 65),
        ('O-003', 'Somerol', 'Kapsul', 17000, 50),
        ('O-004', 'Hiposetamol', 'Tablet', 16500, 75),
        ('O-005', 'Amoxilin', 'Tablet', 20000, 83),
        ('O-006', 'Lacoldin', 'Botol', 27000, 68);

      INSERT INTO PASIEN VALUES
        ('P-001', 'Suratno', 'Ds. Lebak Rt. 02/04', 'Banyumas'),
        ('P-002', 'Prianti', 'Ds. Karangnanas Rt 01/03', 'Purwokerto'),
        ('P-003', 'Susilo', NULL, 'Purwokerto'),
        ('P-004', 'Wardoyo', NULL, 'Banyumas'),
        ('P-005', 'Sri Rejeki', 'Ds. Purwosari Rt 03/01', 'Purwokerto');

      INSERT INTO RESEP VALUES
        ('RSP-140401', '2014-04-01', 'D-002', 'P-001', 83000),
        ('RSP-140402', '2014-04-01', 'D-004', 'P-005', 42000),
        ('RSP-140403', '2014-04-12', 'D-001', 'P-002', 97500);

      INSERT INTO DETAIL_RESEP VALUES
        ('RSP-140401', 'O-001', 25000, 1, 25000),
        ('RSP-140401', 'O-002', 20000, 2, 40000),
        ('RSP-140401', 'O-005', 18000, 1, 18000),
        ('RSP-140402', 'O-003', 15000, 1, 15000),
        ('RSP-140402', 'O-006', 27000, 1, 27000),
        ('RSP-140403', 'O-003', 17000, 2, 34000),
        ('RSP-140403', 'O-004', 16500, 1, 16500),
        ('RSP-140403', 'O-005', 20000, 1, 20000),
        ('RSP-140403', 'O-006', 27000, 1, 27000);
    `
  },

  mydb: {
    name: 'mydb',
    label: 'mydb',
    description: 'Variasi database apotek dengan dokter D-003 (dr. Primania Rahma) yang belum menulis resep.',
    isPrimaryExamDb: false,
    relationships: [
      { from: 'RESEP.ID_DOKTER', to: 'DOKTER.ID_DOKTER', note: 'Dokter D-003 belum menulis resep' },
      { from: 'RESEP.ID_PASIEN', to: 'PASIEN.ID_PASIEN', note: 'Pasien P-003 & P-004 belum punya resep' }
    ],
    ddl: `
      CREATE TABLE DOKTER (
        ID_DOKTER CHAR(5) NOT NULL PRIMARY KEY,
        NAMA_DOKTER VARCHAR(25) DEFAULT NULL,
        ALAMAT_DOKTER VARCHAR(30) DEFAULT NULL,
        TELEPON VARCHAR(15) DEFAULT NULL
      );

      CREATE TABLE OBAT (
        KODE_OBAT CHAR(5) NOT NULL PRIMARY KEY,
        NAMA_OBAT VARCHAR(30) DEFAULT NULL,
        SATUAN_OBAT VARCHAR(10) DEFAULT NULL,
        HARGA_OBAT INT DEFAULT NULL,
        STOK_OBAT INT DEFAULT NULL
      );

      CREATE TABLE PASIEN (
        ID_PASIEN CHAR(5) NOT NULL PRIMARY KEY,
        NAMA_PASIEN VARCHAR(20) DEFAULT NULL,
        ALAMAT_PASIEN VARCHAR(30) DEFAULT NULL,
        KOTA_PASIEN VARCHAR(15) DEFAULT NULL
      );

      CREATE TABLE RESEP (
        NO_RESEP CHAR(10) NOT NULL PRIMARY KEY,
        TGL_RESEP DATE DEFAULT NULL,
        ID_DOKTER CHAR(5) DEFAULT NULL,
        ID_PASIEN CHAR(5) DEFAULT NULL,
        TOTAL_RESEP INT DEFAULT NULL,
        FOREIGN KEY (ID_DOKTER) REFERENCES DOKTER(ID_DOKTER),
        FOREIGN KEY (ID_PASIEN) REFERENCES PASIEN(ID_PASIEN)
      );

      CREATE TABLE DETAIL_RESEP (
        NO_RESEP CHAR(10) NOT NULL,
        KODE_OBAT CHAR(5) NOT NULL,
        HARGA_OBAT INT DEFAULT NULL,
        JUMLAH_OBAT INT DEFAULT NULL,
        SUBTOTAL INT DEFAULT NULL,
        PRIMARY KEY (NO_RESEP, KODE_OBAT),
        FOREIGN KEY (NO_RESEP) REFERENCES RESEP(NO_RESEP),
        FOREIGN KEY (KODE_OBAT) REFERENCES OBAT(KODE_OBAT)
      );
    `,
    seed: `
      INSERT INTO DOKTER VALUES
        ('D-001', 'dr. Suwanto Raharjo', 'Jl. Perintis 41 Purwokerto', '081245745147'),
        ('D-002', 'dr. Emi Susanto', 'Jl. Patriot 12 Purbalingga', ''),
        ('D-003', 'dr. Primania Rahma', '', '0281-254785'),
        ('D-004', 'dr. Gusti Prihananto', 'Jl. Kenanga 10 Sokaraja', '');

      INSERT INTO OBAT VALUES
        ('O-001', 'Paracetamol', 'Tablet', 25000, 70),
        ('O-002', 'Cefadroxil', 'Kapsul', 20000, 80),
        ('O-003', 'Somerol', 'Kapsul', 15000, 50),
        ('O-004', 'Hiposetamol', 'Tablet', 16500, 75),
        ('O-005', 'Amoxilin', 'Tablet', 18000, 83),
        ('O-006', 'Lacoldin', 'Botol', 27000, 68);

      INSERT INTO PASIEN VALUES
        ('P-001', 'Suratno', 'Ds. Lebak Rt. 02/04', 'Banyumas'),
        ('P-002', 'Prianti', 'Ds. Karangnanas Rt 01/03', 'Purwokerto'),
        ('P-003', 'Susilo', '', 'Purwokerto'),
        ('P-004', 'Wardoyo', '', 'Banyumas'),
        ('P-005', 'Sri Rejeki', 'Ds. Purwasari Rt 03/01', 'Purwokerto');

      INSERT INTO RESEP VALUES
        ('RSP-140401', '2014-04-01', 'D-002', 'P-001', 83000),
        ('RSP-140402', '2014-04-01', 'D-004', 'P-005', 42000),
        ('RSP-140403', '2014-04-12', 'D-001', 'P-002', 97500);

      INSERT INTO DETAIL_RESEP VALUES
        ('RSP-140401', 'O-001', 25000, 1, 25000),
        ('RSP-140401', 'O-002', 40000, 2, 40000),
        ('RSP-140401', 'O-005', 18000, 1, 18000),
        ('RSP-140402', 'O-003', 15000, 1, 15000),
        ('RSP-140402', 'O-006', 27000, 1, 27000),
        ('RSP-140403', 'O-003', 17000, 2, 34000),
        ('RSP-140403', 'O-004', 16500, 1, 16500),
        ('RSP-140403', 'O-005', 20000, 1, 20000),
        ('RSP-140403', 'O-006', 27000, 1, 27000);
    `
  },

  transaksi_penjualan_barang: {
    name: 'transaksi_penjualan_barang',
    label: 'transaksi_penjualan_barang',
    description: 'Database transaksi penjualan barang: barang_jenis, barang, pelanggan, penjualan, dan penjualan_detail.',
    isPrimaryExamDb: false,
    relationships: [
      { from: 'barang.kd_jenis', to: 'barang_jenis.kd_jenis', note: 'Jenis barang' },
      { from: 'penjualan.kd_pelanggan', to: 'pelanggan.kd_pelanggan', note: 'Pembeli transaksi' },
      { from: 'penjualan_detail.kd_barang', to: 'barang.kd_barang', note: 'Detail barang terjual' }
    ],
    ddl: `
      CREATE TABLE barang_jenis (
        kd_jenis CHAR(5) NOT NULL PRIMARY KEY,
        nm_jenis VARCHAR(30) DEFAULT NULL
      );

      CREATE TABLE barang (
        kd_barang CHAR(5) NOT NULL PRIMARY KEY,
        nm_barang VARCHAR(30) DEFAULT NULL,
        kd_jenis CHAR(5) DEFAULT NULL,
        harga INT DEFAULT NULL,
        FOREIGN KEY (kd_jenis) REFERENCES barang_jenis(kd_jenis)
      );

      CREATE TABLE pelanggan (
        kd_pelanggan CHAR(5) NOT NULL PRIMARY KEY,
        nama_pelanggan VARCHAR(30) DEFAULT NULL,
        alamat VARCHAR(50) DEFAULT NULL
      );

      CREATE TABLE penjualan (
        no_transaksi CHAR(10) NOT NULL PRIMARY KEY,
        kd_pelanggan CHAR(5) DEFAULT NULL,
        tanggal DATE DEFAULT NULL,
        FOREIGN KEY (kd_pelanggan) REFERENCES pelanggan(kd_pelanggan)
      );

      CREATE TABLE penjualan_detail (
        id_jual CHAR(10) NOT NULL PRIMARY KEY,
        no_transaksi CHAR(10) DEFAULT NULL,
        kd_barang CHAR(5) DEFAULT NULL,
        jumlah INT DEFAULT NULL,
        FOREIGN KEY (no_transaksi) REFERENCES penjualan(no_transaksi),
        FOREIGN KEY (kd_barang) REFERENCES barang(kd_barang)
      );
    `,
    seed: `
      INSERT INTO barang_jenis VALUES
        ('J01', 'Elektronik'),
        ('J02', 'Pakaian'),
        ('J03', 'Makanan'),
        ('J04', 'ATK'),
        ('J05', 'Alat RT');

      INSERT INTO barang VALUES
        ('B01', 'Mouse', 'J01', 50000),
        ('B02', 'Kaos', 'J02', 30000),
        ('B03', 'Snack', 'J03', 10000),
        ('B04', 'Buku', 'J04', 5000),
        ('B05', 'Lampu', 'J05', 25000);

      INSERT INTO pelanggan VALUES
        ('P01', 'Andi', 'Jl 1'),
        ('P02', 'Budi', 'Jl 2'),
        ('P03', 'Cici', 'Jl 3'),
        ('P04', 'Deni', 'Jl 4'),
        ('P05', 'Eko', 'Jl 5');

      INSERT INTO penjualan VALUES
        ('T01', 'P01', '2024-03-01'),
        ('T02', 'P02', '2024-03-01'),
        ('T03', 'P03', '2024-03-02'),
        ('T04', 'P04', '2024-03-02'),
        ('T05', 'P05', '2024-03-03');

      INSERT INTO penjualan_detail VALUES
        ('D01', 'T01', 'B01', 1),
        ('D02', 'T02', 'B02', 2),
        ('D03', 'T03', 'B03', 6),
        ('D04', 'T04', 'B04', 4),
        ('D05', 'T05', 'B05', 5);
    `
  }
};

const DATABASE_NAMES = Object.keys(SANDBOX_DATABASES);

module.exports = {
  SANDBOX_DATABASES,
  DATABASE_NAMES
};
