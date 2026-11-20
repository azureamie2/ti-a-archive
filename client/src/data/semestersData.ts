import type { SemesterInfo } from '../types';

export const SEMESTERS_CONFIG: SemesterInfo[] = [
  {
    semester: 1,
    title: 'Semester 1',
    description: 'Fondasi dasar ilmu komputasi, logika pemrograman, sistem komputer, dan kebangsaan.',
    preUts: {
      title: 'Pre-UTS',
      period: 'pre-uts',
      description: 'Materi kuliah pertemuan 1 s.d. 7 dan bank soal persiapan Ujian Tengah Semester (UTS).',
      items: [
        {
          id: 's1-pre-alpro',
          slug: 'alpro',
          name: 'Algoritma dan Pemrograman',
          code: 'TI101',
          description: 'Pemrograman modular, fungsi vs prosedur, ruang lingkup variabel, logika bisnis, dan PHP runner.',
          isAvailable: true,
          accent: 'emerald',
          icon: 'Code2'
        },
        {
          id: 's1-pre-basdat',
          slug: 'basdat',
          name: 'Basis Data',
          code: 'TI102',
          description: 'Notasi Chen ERD, kardinalitas relasi, integritas relasional, DDL, DML, DQL dan SQL sandbox.',
          isAvailable: true,
          accent: 'cyan',
          icon: 'Database'
        },
        {
          id: 's1-pre-psi',
          slug: 'psi',
          name: 'Pengantar Sistem Informasi',
          code: 'TI103',
          description: 'Konsep dasar sistem informasi, siklus hidup SDLC, klasifikasi TPS/MIS/DSS, dan sosioteknologi.',
          isAvailable: true,
          accent: 'purple',
          icon: 'Network'
        },
        {
          id: 's1-pre-arsikom',
          slug: 'arsikom',
          name: 'Arsitektur Komputer',
          code: 'TI104',
          description: 'Struktur internal CPU, siklus fetch-decode-execute, register, hierarki memori, cache, dan simulator CPU.',
          isAvailable: true,
          accent: 'amber',
          icon: 'Cpu'
        },
        {
          id: 's1-pre-ketkom',
          slug: 'ketkom',
          name: 'Keterampilan Komputer',
          code: 'TI105',
          description: 'Prosesor, keselamatan kerja K3 & ESD, POST/BIOS/UEFI, kabel UTP, Packet Tracer, dan WLAN router.',
          isAvailable: true,
          accent: 'teal',
          icon: 'Terminal'
        },
        {
          id: 's1-pre-bindo',
          slug: 'bindo',
          name: 'Bahasa Indonesia',
          code: 'TI106',
          description: 'PUEBI, ragam bahasa ilmiah, kalimat efektif, kohesi paragraf, teknik kutipan, dan pembahasan kisi-kisi UTS.',
          isAvailable: true,
          accent: 'rose',
          icon: 'BookOpen'
        },
        {
          id: 's1-pre-pancasila',
          slug: 'pancasila',
          name: 'Pancasila',
          code: 'TI107',
          description: 'Sejarah perumusan BPUPKI/PPKI, nilai dasar/instrumental/praksis, butir sila, dan hierarki konstitusi UUD 1945.',
          isAvailable: true,
          accent: 'red',
          icon: 'Shield'
        },
        {
          id: 's1-pre-matdas',
          slug: 'matdas',
          name: 'Matematika Dasar',
          code: 'TI108',
          description: 'Sistem bilangan real, eksponen & bentuk akar, ekspresi aljabar, persamaan linear, SPLDV, SPLTV, dan latihan UTS.',
          isAvailable: true,
          accent: 'indigo',
          icon: 'Binary'
        }
      ]
    },
    postUts: {
      title: 'Post-UTS',
      period: 'post-uts',
      description: 'Lanjutan materi kuliah pertemuan 8 s.d. 14 dan bank soal persiapan Ujian Akhir Semester (UAS).',
      items: [
        {
          id: 's1-post-alpro',
          slug: 'alpro-post',
          name: 'Algoritma dan Pemrograman',
          code: 'TI101',
          description: 'Materi lanjutan perulangan bersarang, algoritma rekursif, manipulasi string, dan pemecahan masalah kompleks.',
          isAvailable: false,
          statusBadge: 'Materi Post-UTS Segera Hadir',
          accent: 'emerald',
          icon: 'Code2'
        },
        {
          id: 's1-post-basdat',
          slug: 'basdat-post',
          name: 'Basis Data',
          code: 'TI102',
          description: 'Normalisasi tabel 1NF s.d. BCNF, perancangan indeks database, transaksi ACID, dan optimasi query lanjutan.',
          isAvailable: false,
          statusBadge: 'Materi Post-UTS Segera Hadir',
          accent: 'cyan',
          icon: 'Database'
        },
        {
          id: 's1-post-psi',
          slug: 'psi-post',
          name: 'Pengantar Sistem Informasi',
          code: 'TI103',
          description: 'Sistem informasi enterprise (ERP, CRM, SCM), audit sistem informasi, etika digital, dan keamanan privasi data.',
          isAvailable: false,
          statusBadge: 'Materi Post-UTS Segera Hadir',
          accent: 'purple',
          icon: 'Network'
        },
        {
          id: 's1-post-arsikom',
          slug: 'arsikom-post',
          name: 'Arsitektur Komputer',
          code: 'TI104',
          description: 'Organisasi I/O, mekanisme interrupt & DMA, arsitektur memori virtual, dan komputasi paralel multiprosesor.',
          isAvailable: false,
          statusBadge: 'Materi Post-UTS Segera Hadir',
          accent: 'amber',
          icon: 'Cpu'
        },
        {
          id: 's1-post-ketkom',
          slug: 'ketkom-post',
          name: 'Keterampilan Komputer',
          code: 'TI105',
          description: 'Administrasi server jaringan dasar, subnetting VLSM tingkat lanjut, konfigurasi firewall, dan troubleshooting sistem.',
          isAvailable: false,
          statusBadge: 'Materi Post-UTS Segera Hadir',
          accent: 'teal',
          icon: 'Terminal'
        },
        {
          id: 's1-post-bindo',
          slug: 'bindo-post',
          name: 'Bahasa Indonesia',
          code: 'TI106',
          description: 'Penyusunan proposal proyek teknologi, penulisan artikel ilmiah, abstrak dwibahasa, dan presentasi teknis efektif.',
          isAvailable: false,
          statusBadge: 'Materi Post-UTS Segera Hadir',
          accent: 'rose',
          icon: 'BookOpen'
        },
        {
          id: 's1-post-pancasila',
          slug: 'pancasila-post',
          name: 'Pancasila',
          code: 'TI107',
          description: 'Pancasila sebagai paradigma ilmu pengetahuan teknologi, etika profesi rekayasawan, dan implementasi kebangsaan modern.',
          isAvailable: false,
          statusBadge: 'Materi Post-UTS Segera Hadir',
          accent: 'red',
          icon: 'Shield'
        },
        {
          id: 's1-post-matdas',
          slug: 'matdas-post',
          name: 'Matematika Dasar',
          code: 'TI108',
          description: 'Kalkulus diferensial fungsi aljabar, limit fungsi, turunan fungsi, nilai ekstrem, dan aplikasi matriks transformasi.',
          isAvailable: false,
          statusBadge: 'Materi Post-UTS Segera Hadir',
          accent: 'indigo',
          icon: 'Binary'
        }
      ]
    }
  },
  {
    semester: 2,
    title: 'Semester 2',
    description: 'Pengembangan struktur data terapan, pemrograman berorientasi objek (OOP), dan komunikasi jaringan.',
    preUts: {
      title: 'Pre-UTS',
      period: 'pre-uts',
      description: 'Materi kuliah pertemuan 1 s.d. 7 Semester 2 (Persiapan UTS).',
      items: [
        {
          id: 's2-pre-strukdat',
          slug: 'strukdat',
          name: 'Struktur Data & Algoritma',
          code: 'TI201',
          description: 'Array dinamis, pointer memori, linked list linear, stack (LIFO), dan queue (FIFO).',
          isAvailable: false,
          statusBadge: 'Kurikulum Segera Hadir',
          accent: 'emerald'
        },
        {
          id: 's2-pre-pbo',
          slug: 'pbo',
          name: 'Pemrograman Berorientasi Objek',
          code: 'TI202',
          description: 'Prinsip enkapsulasi, class, object, constructor, inheritance, dan polymorphism.',
          isAvailable: false,
          statusBadge: 'Kurikulum Segera Hadir',
          accent: 'cyan'
        },
        {
          id: 's2-pre-jarkom',
          slug: 'jarkom',
          name: 'Jaringan Komputer',
          code: 'TI203',
          description: 'Model referensi OSI 7 layer, protokol TCP/IP, IP addressing, subnetting, dan switching.',
          isAvailable: false,
          statusBadge: 'Kurikulum Segera Hadir',
          accent: 'indigo'
        },
        {
          id: 's2-pre-web1',
          slug: 'web1',
          name: 'Pemrograman Web Dasar',
          code: 'TI204',
          description: 'Struktur semantik HTML5, modern CSS flexbox & grid, JavaScript DOM manipulation.',
          isAvailable: false,
          statusBadge: 'Kurikulum Segera Hadir',
          accent: 'amber'
        }
      ]
    },
    postUts: {
      title: 'Post-UTS',
      period: 'post-uts',
      description: 'Materi kuliah pertemuan 8 s.d. 14 Semester 2 (Persiapan UAS).',
      items: [
        {
          id: 's2-post-strukdat',
          slug: 'strukdat-post',
          name: 'Struktur Data & Algoritma',
          code: 'TI201',
          description: 'Binary search tree, traversal pohon, heap, graph representation, algoritma Dijkstra.',
          isAvailable: false,
          statusBadge: 'Kurikulum Segera Hadir',
          accent: 'emerald'
        },
        {
          id: 's2-post-pbo',
          slug: 'pbo-post',
          name: 'Pemrograman Berorientasi Objek',
          code: 'TI202',
          description: 'Abstract class, interface, exception handling, design patterns, dan event handling.',
          isAvailable: false,
          statusBadge: 'Kurikulum Segera Hadir',
          accent: 'cyan'
        },
        {
          id: 's2-post-jarkom',
          slug: 'jarkom-post',
          name: 'Jaringan Komputer',
          code: 'TI203',
          description: 'Routing dinamis (OSPF, RIP), DNS, DHCP, NAT, dan pengujian keamanan jaringan.',
          isAvailable: false,
          statusBadge: 'Kurikulum Segera Hadir',
          accent: 'indigo'
        },
        {
          id: 's2-post-web1',
          slug: 'web1-post',
          name: 'Pemrograman Web Dasar',
          code: 'TI204',
          description: 'Asynchronous JavaScript (Fetch/Promise), integrasi REST API, dan responsivitas UI.',
          isAvailable: false,
          statusBadge: 'Kurikulum Segera Hadir',
          accent: 'amber'
        }
      ]
    }
  },
  {
    semester: 3,
    title: 'Semester 3',
    description: 'Rekayasa perangkat lunak berskala besar, sistem operasi, framework web, dan keamanan siber.',
    preUts: {
      title: 'Pre-UTS',
      period: 'pre-uts',
      description: 'Materi kuliah pertemuan 1 s.d. 7 Semester 3 (Persiapan UTS).',
      items: [
        {
          id: 's3-pre-rpl',
          slug: 'rpl',
          name: 'Rekayasa Perangkat Lunak',
          code: 'TI301',
          description: 'Metodologi Agile/Scrum, requirement gathering, use case modeling, dan sequence diagram.',
          isAvailable: false,
          statusBadge: 'Kurikulum Segera Hadir',
          accent: 'purple'
        },
        {
          id: 's3-pre-so',
          slug: 'so',
          name: 'Sistem Operasi',
          code: 'TI302',
          description: 'Manajemen proses & thread, CPU scheduling, sinkronisasi proses, dan deadlock handling.',
          isAvailable: false,
          statusBadge: 'Kurikulum Segera Hadir',
          accent: 'emerald'
        },
        {
          id: 's3-pre-web2',
          slug: 'web2',
          name: 'Pemrograman Web Lanjut',
          code: 'TI303',
          description: 'Arsitektur MVC backend, middleware, otentikasi JWT, dan integrasi ORM database.',
          isAvailable: false,
          statusBadge: 'Kurikulum Segera Hadir',
          accent: 'cyan'
        },
        {
          id: 's3-pre-sec',
          slug: 'sec',
          name: 'Keamanan Komputer & Jaringan',
          code: 'TI304',
          description: 'Prinsip kriptografi simetris/asimetris, hashing, vulnerability scanning, dan firewall.',
          isAvailable: false,
          statusBadge: 'Kurikulum Segera Hadir',
          accent: 'rose'
        }
      ]
    },
    postUts: {
      title: 'Post-UTS',
      period: 'post-uts',
      description: 'Materi kuliah pertemuan 8 s.d. 14 Semester 3 (Persiapan UAS).',
      items: [
        {
          id: 's3-post-rpl',
          slug: 'rpl-post',
          name: 'Rekayasa Perangkat Lunak',
          code: 'TI301',
          description: 'Software testing (unit test, integration test, TDD), CI/CD pipeline, dan deployment.',
          isAvailable: false,
          statusBadge: 'Kurikulum Segera Hadir',
          accent: 'purple'
        },
        {
          id: 's3-post-so',
          slug: 'so-post',
          name: 'Sistem Operasi',
          code: 'TI302',
          description: 'Manajemen memori fisik & virtual, paging, segmentation, file system, dan I/O systems.',
          isAvailable: false,
          statusBadge: 'Kurikulum Segera Hadir',
          accent: 'emerald'
        },
        {
          id: 's3-post-web2',
          slug: 'web2-post',
          name: 'Pemrograman Web Lanjut',
          code: 'TI303',
          description: 'Modern SPA frontend framework, state management, websockets, dan cloud deployment.',
          isAvailable: false,
          statusBadge: 'Kurikulum Segera Hadir',
          accent: 'cyan'
        },
        {
          id: 's3-post-sec',
          slug: 'sec-post',
          name: 'Keamanan Komputer & Jaringan',
          code: 'TI304',
          description: 'Penetration testing, web application security (OWASP Top 10), incident response, dan mitigasi.',
          isAvailable: false,
          statusBadge: 'Kurikulum Segera Hadir',
          accent: 'rose'
        }
      ]
    }
  },
  {
    semester: 4,
    title: 'Semester 4',
    description: 'Pengembangan aplikasi mobile, cloud computing, arsitektur sistem cerdas, dan proyek akhir.',
    preUts: {
      title: 'Pre-UTS',
      period: 'pre-uts',
      description: 'Materi kuliah pertemuan 1 s.d. 7 Semester 4 (Persiapan UTS).',
      items: [
        {
          id: 's4-pre-mobile',
          slug: 'mobile',
          name: 'Pengembangan Aplikasi Mobile',
          code: 'TI401',
          description: 'Arsitektur aplikasi mobile, layout komponen responsif, navigasi, dan state management.',
          isAvailable: false,
          statusBadge: 'Kurikulum Segera Hadir',
          accent: 'teal'
        },
        {
          id: 's4-pre-cloud',
          slug: 'cloud',
          name: 'Cloud Computing & DevOps',
          code: 'TI402',
          description: 'Prinsip IaaS/PaaS/SaaS, kontainerisasi Docker, orkestrasi, dan infrastruktur cloud modern.',
          isAvailable: false,
          statusBadge: 'Kurikulum Segera Hadir',
          accent: 'indigo'
        },
        {
          id: 's4-pre-ai',
          slug: 'ai',
          name: 'Kecerdasan Buatan Terapan',
          code: 'TI403',
          description: 'Pengantar machine learning, klasifikasi data, regresi linear, dan computer vision dasar.',
          isAvailable: false,
          statusBadge: 'Kurikulum Segera Hadir',
          accent: 'amber'
        },
        {
          id: 's4-pre-proyek',
          slug: 'proyek',
          name: 'Metodologi Penelitian & Proyek TI',
          code: 'TI404',
          description: 'Penyusunan kerangka acuan proyek, studi kelayakan, perancangan arsitektur software, dan etika.',
          isAvailable: false,
          statusBadge: 'Kurikulum Segera Hadir',
          accent: 'emerald'
        }
      ]
    },
    postUts: {
      title: 'Post-UTS',
      period: 'post-uts',
      description: 'Materi kuliah pertemuan 8 s.d. 14 Semester 4 (Persiapan UAS / Uji Kompetensi).',
      items: [
        {
          id: 's4-post-mobile',
          slug: 'mobile-post',
          name: 'Pengembangan Aplikasi Mobile',
          code: 'TI401',
          description: 'Konsumsi RESTful API, offline database caching, background service, dan rilis aplikasi.',
          isAvailable: false,
          statusBadge: 'Kurikulum Segera Hadir',
          accent: 'teal'
        },
        {
          id: 's4-post-cloud',
          slug: 'cloud-post',
          name: 'Cloud Computing & DevOps',
          code: 'TI402',
          description: 'Serverless architecture, monitoring & log analysis, load balancing, dan security posture.',
          isAvailable: false,
          statusBadge: 'Kurikulum Segera Hadir',
          accent: 'indigo'
        },
        {
          id: 's4-post-ai',
          slug: 'ai-post',
          name: 'Kecerdasan Buatan Terapan',
          code: 'TI403',
          description: 'Integrasi LLM API, prompt engineering sistemik, evaluasi model, dan etika kecerdasan buatan.',
          isAvailable: false,
          statusBadge: 'Kurikulum Segera Hadir',
          accent: 'amber'
        },
        {
          id: 's4-post-proyek',
          slug: 'proyek-post',
          name: 'Metodologi Penelitian & Proyek TI',
          code: 'TI404',
          description: 'Uji fungsionalitas menyeluruh, penyusunan laporan akhir, demonstrasi sistem, dan sidang kelulusan.',
          isAvailable: false,
          statusBadge: 'Kurikulum Segera Hadir',
          accent: 'emerald'
        }
      ]
    }
  }
];
