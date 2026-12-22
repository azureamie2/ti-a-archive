import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Clock,
  Info,
  X,
  Plus,
  Pencil,
  Trash2,
  Check,
  RotateCcw
} from 'lucide-react';
import type { Subject, User, ExamSection } from '../types';
import { SubjectFormModal } from '../components/SubjectFormModal';
import { Cookie9Avatar, MikuStateCard } from '../components/MikuUI';
import { deleteSubject } from '../lib/api';
import { PICKER_WALLPAPERS, type WallpaperPreference } from '../lib/wallpaper';

const MIKU_BANNER_MESSAGES = [
  "Don't forget to drink water!",
  'Jangan lupa minum air putih!',
  'Sudah cek titik koma belum?',
  'Lurusin punggung bentar, yuk.',
  "Let's do our best! 39!",
  'Istirahat 5 menit kalau mulai pusing.',
  'Query DELETE jangan lupa WHERE ya.',
  'Miku-Miku ni shite ageru!',
  'Satu bab dulu, pelan-pelan aja.',
  'Focus! Ready, go!',
  'Kopi boleh, air putih wajib.',
  'Tarik napas dulu, lanjut baca lagi.',
  'Jangan begadang terus, tidur juga penting.',
  'Welcome back, Master! 39!'
];

const SEMESTER_META = [
  {
    semester: 1,
    title: 'Semester 1',
    shortTitle: 'Smt 1',
    status: '8 matkul aktif',
    description:
      'Fondasi algoritma pemrograman, basis data relasional, sistem komputer, dan mata kuliah dasar.'
  },
  {
    semester: 2,
    title: 'Semester 2',
    shortTitle: 'Smt 2',
    status: 'Kurikulum lanjut',
    description:
      'Struktur data terapan, pemrograman berorientasi objek (OOP), dan komunikasi jaringan.'
  },
  {
    semester: 3,
    title: 'Semester 3',
    shortTitle: 'Smt 3',
    status: 'Kurikulum lanjut',
    description:
      'Rekayasa perangkat lunak, sistem operasi, pengembangan web, dan keamanan siber.'
  },
  {
    semester: 4,
    title: 'Semester 4',
    shortTitle: 'Smt 4',
    status: 'Tahap akhir',
    description:
      'Pengembangan aplikasi mobile, komputasi awan, sistem cerdas, dan persiapan proyek akhir.'
  }
];

type SqlPreviewKey = 'join' | 'view' | 'subquery';

const SQL_PREVIEWS: Record<
  SqlPreviewKey,
  { label: string; command: string; output: string; summary: string }
> = {
  join: {
    label: 'INNER JOIN',
    command: `MariaDB [db_toko]> SELECT n.no_nota, k.nama_kasir, n.total_belanja
    -> FROM nota n
    -> INNER JOIN kasir k ON n.id_kasir = k.id_kasir
    -> ORDER BY n.no_nota ASC LIMIT 4;`,
    output: `+----------+------------+---------------+
| no_nota  | nama_kasir | total_belanja |
+----------+------------+---------------+
| 00024567 | Siti       |         58000 |
| 00024568 | Jarwo      |         22500 |
| 00024569 | Budi       |         46000 |
| 00024570 | Siti       |         31000 |
+----------+------------+---------------+
4 rows in set (0.001 sec)`,
    summary: 'Menggabungkan tabel nota dan kasir lewat kunci relasi id_kasir.'
  },
  view: {
    label: 'VIEW',
    command: `MariaDB [db_toko]> CREATE OR REPLACE VIEW v_ringkas_nota AS
    -> SELECT no_nota, tanggal, (total_belanja - diskon) AS grand_total
    -> FROM nota;`,
    output: `Query OK, 0 rows affected (0.001 sec)

MariaDB [db_toko]> SELECT * FROM v_ringkas_nota LIMIT 3;
+----------+------------+-------------+
| no_nota  | tanggal    | grand_total |
+----------+------------+-------------+
| 00024567 | 2025-11-03 |       58000 |
| 00024568 | 2025-11-03 |       22500 |
| 00024573 | 2025-11-06 |       66000 |
+----------+------------+-------------+`,
    summary: 'Menyimpan query laporan sebagai tabel virtual permanen di akunmu.'
  },
  subquery: {
    label: 'SUBQUERY',
    command: `MariaDB [db_toko]> SELECT id_kasir, nama_kasir
    -> FROM kasir
    -> WHERE id_kasir NOT IN (SELECT DISTINCT id_kasir FROM nota);`,
    output: `+----------+------------+
| id_kasir | nama_kasir |
+----------+------------+
| KS06     | Arul       |
+----------+------------+
1 row in set (0.001 sec)`,
    summary: 'Menemukan kasir yang belum pernah melayani transaksi memakai NOT IN.'
  }
};

const PHP_PREVIEW_CODE = `<?php
$belanja = 68000;
$diskon  = $belanja >= 50000 ? 2000 : 0;
$bayar   = $belanja - $diskon;

echo "Total bayar: Rp " . number_format($bayar, 0, ',', '.');
// Output: Total bayar: Rp 66.000`;

interface HomePageProps {
  subjects: Subject[];
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  user?: User | null;
  onSubjectsChange?: () => void;
  wallpaper: WallpaperPreference;
  onSelectWallpaper: (choice: WallpaperPreference) => void;
  onResetWallpaper: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  subjects,
  loading = false,
  error = null,
  onRetry,
  user,
  onSubjectsChange,
  wallpaper,
  onSelectWallpaper,
  onResetWallpaper
}) => {
  const navigate = useNavigate();
  const [bannerMsgIndex, setBannerMsgIndex] = useState<number>(() =>
    Math.floor(Math.random() * MIKU_BANNER_MESSAGES.length)
  );
  const [selectedSemester, setSelectedSemester] = useState<number>(1);
  const [selectedPeriod, setSelectedPeriod] = useState<ExamSection>('pre-uts');
  const [sqlPreviewKey, setSqlPreviewKey] = useState<SqlPreviewKey>('join');
  const [activeNotice, setActiveNotice] = useState<{ title: string; period: string } | null>(null);
  const [subjectModalState, setSubjectModalState] = useState<{
    isOpen: boolean;
    editing: Subject | null;
    semester: number;
    section: ExamSection;
  }>({
    isOpen: false,
    editing: null,
    semester: 1,
    section: 'pre-uts'
  });
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    const targets = Array.from(document.querySelectorAll('[data-reveal]'));
    if (targets.length === 0) return;
    if (typeof IntersectionObserver === 'undefined') {
      targets.forEach(el => el.setAttribute('data-reveal', 'in'));
      return;
    }
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.setAttribute('data-reveal', 'in');
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.05 }
    );
    targets.forEach(el => {
      if (el.getBoundingClientRect().top < window.innerHeight * 0.96) {
        el.setAttribute('data-reveal', 'in');
      } else {
        observer.observe(el);
      }
    });
    return () => observer.disconnect();
  }, [selectedSemester, selectedPeriod, loading]);

  useEffect(() => {
    if (!activeNotice) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveNotice(null);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeNotice]);

  const activeSubjects = useMemo(
    () => subjects.filter(s => s.is_available !== false),
    [subjects]
  );
  const totalMaterials = useMemo(
    () => subjects.reduce((sum, s) => sum + (s.materials_count || 0), 0),
    [subjects]
  );
  const totalChapters = useMemo(
    () => subjects.reduce((sum, s) => sum + (s.explanations_count || 0), 0),
    [subjects]
  );
  const totalQuestions = useMemo(
    () => subjects.reduce((sum, s) => sum + (s.questions_count || 0), 0),
    [subjects]
  );

  const currentSemesterMeta =
    SEMESTER_META.find(s => s.semester === selectedSemester) || SEMESTER_META[0];

  const visibleSubjects = useMemo(
    () =>
      subjects.filter(
        s => (s.semester || 1) === selectedSemester && (s.section || 'pre-uts') === selectedPeriod
      ),
    [subjects, selectedSemester, selectedPeriod]
  );

  const preCount = useMemo(
    () =>
      subjects.filter(
        s => (s.semester || 1) === selectedSemester && (s.section || 'pre-uts') === 'pre-uts'
      ).length,
    [subjects, selectedSemester]
  );

  const postCount = useMemo(
    () =>
      subjects.filter(
        s => (s.semester || 1) === selectedSemester && (s.section || 'pre-uts') === 'post-uts'
      ).length,
    [subjects, selectedSemester]
  );

  const jumpToCurriculum = (semesterNum: number) => {
    setSelectedSemester(semesterNum);
    setSelectedPeriod('pre-uts');
    const el = document.getElementById('kurikulum');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const openAddSubjectModal = (semester: number, section: ExamSection) => {
    setSubjectModalState({ isOpen: true, editing: null, semester, section });
  };

  const openEditSubjectModal = (sub: Subject) => {
    setSubjectModalState({
      isOpen: true,
      editing: sub,
      semester: sub.semester || 1,
      section: sub.section || 'pre-uts'
    });
  };

  const handleDeleteSubject = async (sub: Subject) => {
    const confirmed = window.confirm(
      `Hapus mata kuliah "${sub.name}"? Semua berkas materi, bab pembahasan, dan soal terkait akan ikut terhapus.`
    );
    if (!confirmed) return;

    setDeletingId(sub.id);
    try {
      await deleteSubject(sub.id);
      onSubjectsChange?.();
    } catch (err) {
      window.alert(err instanceof Error ? err.message : 'Gagal menghapus mata kuliah.');
    } finally {
      setDeletingId(null);
    }
  };

  const cycleBannerMessage = () => {
    setBannerMsgIndex(prev => {
      if (MIKU_BANNER_MESSAGES.length <= 1) return prev;
      let next = prev;
      while (next === prev) {
        next = Math.floor(Math.random() * MIKU_BANNER_MESSAGES.length);
      }
      return next;
    });
  };

  const activeSqlPreview = SQL_PREVIEWS[sqlPreviewKey];
  const periodLabel = selectedPeriod === 'pre-uts' ? 'Pre-UTS' : 'Post-UTS';

  return (
    <div className="space-y-24 sm:space-y-32">
      <section aria-label="Pengantar StudyHub TI" className="grid grid-cols-1 lg:grid-cols-2 gap-2">
        <div
          className="miku-hero-rise rounded-lg bg-miku-solid p-6 sm:p-8 flex flex-col justify-between gap-8 min-h-[280px] sm:min-h-[340px]"
          style={{ '--stagger': 0 } as React.CSSProperties}
        >
          <div className="space-y-4">
            <h1 className="text-[44px] sm:text-[80px] font-bold tracking-[-0.04em] leading-[0.94] text-miku-text">
              StudyHub TI
            </h1>
            <p className="text-[18px] sm:text-[20px] text-miku-text leading-[1.45] max-w-lg">
              Portal belajar D3 Teknik Informatika: modul kuliah resmi, ringkasan bab, latihan CBT, serta terminal MariaDB dan PHP di peramban.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => jumpToCurriculum(1)}
              className="miku-press min-h-[48px] px-6 rounded-lg bg-miku-primary text-miku-on-primary text-base font-semibold hover:opacity-90"
            >
              Mulai Semester 1
            </button>
            <button
              type="button"
              onClick={() => navigate('/tools/sql')}
              className="miku-press min-h-[48px] px-5 rounded-lg bg-miku-chip hover:bg-miku-elevated text-miku-text text-base font-medium"
            >
              Buka Terminal SQL
            </button>
          </div>
        </div>

        <div className="relative min-h-[250px] sm:min-h-[340px] rounded-lg overflow-hidden bg-[#0E1513] miku-shutter-frame">
          <img
            src="/images/miku/banner-sheet.webp"
            alt="Ilustrasi Hatsune Miku StudyHub Teknik Informatika"
            width={1400}
            height={583}
            fetchPriority="high"
            className="w-full h-full object-cover object-[50%_20%] miku-shutter-img"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{ backgroundColor: 'rgba(14, 21, 19, 0.16)' }}
          />
          <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <Cookie9Avatar size={56} className="w-14 h-14" />
              <button
                type="button"
                onClick={cycleBannerMessage}
                title="Klik untuk ganti pesan acak"
                aria-label={`Halo, ${user?.name || 'Mahasiswa TI'}. ${MIKU_BANNER_MESSAGES[bannerMsgIndex]}. Klik untuk ganti pesan.`}
                style={{ backgroundColor: 'rgba(14, 21, 19, 0.92)' }}
                className="miku-press min-w-0 min-h-[48px] text-left rounded-lg hover:bg-[#0E1513] px-4 py-2"
              >
                <div className="text-base font-bold text-white truncate leading-tight">
                  Halo, {user?.name || 'Mahasiswa TI'}
                </div>
                <div className="text-sm font-medium text-[#9EF2E4] truncate mt-0.5">
                  {MIKU_BANNER_MESSAGES[bannerMsgIndex]}
                </div>
              </button>
            </div>
          </div>
        </div>

        <div
          className="miku-hero-rise relative min-h-[220px] sm:min-h-[250px] rounded-lg overflow-hidden bg-[#0E1513]"
          style={{ '--stagger': 1 } as React.CSSProperties}
        >
          <img
            src="/images/miku/bg-retro-desk.webp"
            alt="Suasana meja belajar dan pemrograman bertema Miku"
            width={1600}
            height={900}
            className="w-full h-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{ backgroundColor: 'rgba(14, 21, 19, 0.22)' }}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <Link
            to="/subject/basdat"
            className="miku-hero-rise miku-press group rounded-lg bg-miku-elevated hover:bg-miku-chip p-6 flex flex-col justify-between gap-6 min-h-[210px] sm:min-h-[250px]"
            style={{ '--stagger': 2 } as React.CSSProperties}
          >
            <p className="text-[18px] sm:text-[20px] font-medium text-miku-text leading-snug">
              {loading
                ? 'Memuat daftar mata kuliah Semester 1...'
                : `${activeSubjects.length} mata kuliah aktif dan ${totalMaterials} berkas kuliah terbuka tanpa perlu login.`}
            </p>
            <span className="inline-flex items-center gap-2 text-base font-semibold text-miku-primary">
              <span>Pelajari Basis Data</span>
              <ArrowRight
                size={16}
                aria-hidden="true"
                className="transition-transform duration-150 group-hover:translate-x-1"
              />
            </span>
          </Link>

          <Link
            to="/tools/sql"
            className="miku-hero-rise miku-press group rounded-lg bg-miku-primary text-miku-on-primary p-6 flex flex-col justify-between gap-6 min-h-[210px] sm:min-h-[250px] hover:opacity-95"
            style={{ '--stagger': 3 } as React.CSSProperties}
          >
            <p className="text-[18px] sm:text-[20px] font-semibold leading-snug">
              30 soal ujian live MariaDB di db_toko lengkap dengan petunjuk bertahap dan terminal pribadi.
            </p>
            <span className="inline-flex items-center gap-2 text-base font-bold">
              <span>Latihan SQL sekarang</span>
              <ArrowRight
                size={16}
                aria-hidden="true"
                className="transition-transform duration-150 group-hover:translate-x-1"
              />
            </span>
          </Link>
        </div>
      </section>

      <section aria-labelledby="intro-heading" className="space-y-12">
        <div className="space-y-5 max-w-4xl">
          <h2
            id="intro-heading"
            data-reveal=""
            style={{ '--stagger': 0 } as React.CSSProperties}
            className="text-[28px] sm:text-[44px] font-bold tracking-[-0.025em] leading-[1.08] text-miku-text"
          >
            Ritme kuliah Teknik Informatika.
          </h2>
          <p
            data-reveal=""
            style={{ '--stagger': 1 } as React.CSSProperties}
            className="text-[18px] sm:text-[20px] leading-[1.45] text-miku-muted max-w-[58ch]"
          >
            Materi perkuliahan tidak lagi tersebar di banyak grup atau arsip terpisah. Setiap mata kuliah membawa berkas PDF resmi, ringkasan bab yang rapi, simulasi kuis CBT, dan ruang praktikum langsung di browser.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <p
            data-reveal=""
            style={{ '--stagger': 0 } as React.CSSProperties}
            className="text-base leading-[1.6] text-miku-muted"
          >
            <strong className="font-semibold text-miku-text">Siklus UTS dan UAS.</strong> Seluruh kurikulum Semester 1 hingga Semester 4 terbagi jelas dalam fase Pre-UTS dan Post-UTS agar prioritas belajar selalu terukur.
          </p>
          <p
            data-reveal=""
            style={{ '--stagger': 1 } as React.CSSProperties}
            className="text-base leading-[1.6] text-miku-muted"
          >
            <strong className="font-semibold text-miku-text">Modul kuliah resmi.</strong> Slide presentasi dan dokumen jobsheet perkuliahan bisa diunduh dan dipelajari langsung oleh mahasiswa tanpa hambatan akun.
          </p>
          <p
            data-reveal=""
            style={{ '--stagger': 2 } as React.CSSProperties}
            className="text-base leading-[1.6] text-miku-muted"
          >
            <strong className="font-semibold text-miku-text">Uji pemahaman CBT.</strong> Latihan pilihan ganda per mata kuliah lengkap dengan pembahasan tiap jawaban dan catatan skor menuju papan peringkat.
          </p>
          <p
            data-reveal=""
            style={{ '--stagger': 3 } as React.CSSProperties}
            className="text-base leading-[1.6] text-miku-muted"
          >
            <strong className="font-semibold text-miku-text">Terminal siap pakai.</strong> Eksekusi query JOIN, VIEW, dan Subquery pada sepuluh database MariaDB serta kode PHP 8.5 tanpa repot konfigurasi XAMPP.
          </p>
        </div>
      </section>

      <section id="kurikulum" aria-labelledby="kurikulum-heading" className="scroll-mt-24 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <h2
            id="kurikulum-heading"
            data-reveal=""
            style={{ '--stagger': 0 } as React.CSSProperties}
            className="text-[28px] sm:text-[44px] font-bold tracking-[-0.03em] leading-[1.06]"
          >
            <span className="block text-miku-muted">Empat semester</span>
            <span className="block text-miku-text">Jadwal kuliah</span>
          </h2>

          <div
            data-reveal=""
            style={{ '--stagger': 1 } as React.CSSProperties}
            className="flex flex-wrap items-center gap-2"
          >
            <div role="tablist" aria-label="Pilih tahap ujian" className="inline-flex rounded-lg bg-miku-solid p-1 gap-1">
              <button
                type="button"
                role="tab"
                aria-selected={selectedPeriod === 'pre-uts'}
                onClick={() => setSelectedPeriod('pre-uts')}
                className={`miku-press min-h-[44px] px-4 rounded-md text-sm font-semibold tabular-nums ${
                  selectedPeriod === 'pre-uts'
                    ? 'bg-miku-primary text-miku-on-primary'
                    : 'text-miku-muted hover:text-miku-text'
                }`}
              >
                Pre-UTS ({preCount})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={selectedPeriod === 'post-uts'}
                onClick={() => setSelectedPeriod('post-uts')}
                className={`miku-press min-h-[44px] px-4 rounded-md text-sm font-semibold tabular-nums ${
                  selectedPeriod === 'post-uts'
                    ? 'bg-miku-primary text-miku-on-primary'
                    : 'text-miku-muted hover:text-miku-text'
                }`}
              >
                Post-UTS ({postCount})
              </button>
            </div>

            {isAdmin && (
              <button
                type="button"
                onClick={() => openAddSubjectModal(selectedSemester, selectedPeriod)}
                className="miku-press min-h-[44px] inline-flex items-center gap-1.5 px-4 rounded-lg bg-miku-primary-container text-miku-on-primary-container text-sm font-semibold hover:opacity-90"
              >
                <Plus size={15} aria-hidden="true" />
                <span>Tambah Matkul</span>
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[190px_1fr] gap-4 lg:gap-6 items-start">
          <div role="tablist" aria-label="Pilih semester kurikulum" className="grid grid-cols-2 lg:grid-cols-1 gap-1.5">
            {SEMESTER_META.map(sem => {
              const isSelected = sem.semester === selectedSemester;
              return (
                <button
                  key={sem.semester}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedSemester(sem.semester)}
                  className={`miku-press min-h-[64px] px-4 py-3 rounded-lg text-left flex flex-col justify-center ${
                    isSelected
                      ? 'bg-miku-primary text-miku-on-primary'
                      : 'bg-miku-solid hover:bg-miku-elevated text-miku-text'
                  }`}
                >
                  <span className="text-base font-semibold leading-tight">{sem.title}</span>
                  <span
                    className={`text-sm mt-0.5 ${
                      isSelected ? 'text-miku-on-primary/80 font-medium' : 'text-miku-muted'
                    }`}
                  >
                    {sem.status}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="min-w-0 space-y-3">
            <p className="text-base text-miku-muted leading-relaxed">
              <strong className="font-semibold text-miku-text">
                {currentSemesterMeta.title} ({periodLabel}):
              </strong>{' '}
              {currentSemesterMeta.description}
            </p>

            {loading ? (
              <MikuStateCard
                kind="loading"
                title={`Memuat mata kuliah ${currentSemesterMeta.title}...`}
                description="Mengambil daftar mata kuliah aktif dan arsip modul dari server."
              />
            ) : error ? (
              <MikuStateCard
                kind="error"
                title="Tidak dapat memuat daftar mata kuliah"
                description={error}
                actionLabel="Coba Lagi"
                onAction={onRetry}
              />
            ) : visibleSubjects.length === 0 ? (
              <MikuStateCard
                kind="empty"
                title={`Belum ada mata kuliah ${currentSemesterMeta.title} ${periodLabel}`}
                description="Mata kuliah untuk tahap ini belum ditambahkan ke kurikulum aktif."
                actionLabel={isAdmin ? 'Tambah Mata Kuliah' : undefined}
                onAction={
                  isAdmin ? () => openAddSubjectModal(selectedSemester, selectedPeriod) : undefined
                }
              />
            ) : (
              <div className="space-y-1.5">
                {visibleSubjects.map((sub, idx) => {
                  const isAvailable = sub.is_available !== false;
                  const bandClass = idx % 2 === 0 ? 'bg-miku-solid' : 'bg-miku-elevated';

                  const adminControls = isAdmin && (
                    <div className="flex items-center gap-1 shrink-0 pl-2">
                      <button
                        type="button"
                        onClick={() => openEditSubjectModal(sub)}
                        aria-label={`Edit ${sub.name}`}
                        title="Edit mata kuliah"
                        className="w-11 h-11 rounded-lg bg-miku-chip hover:bg-miku-primary-container text-miku-muted hover:text-miku-on-primary-container inline-flex items-center justify-center transition-colors"
                      >
                        <Pencil size={15} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        disabled={deletingId === sub.id}
                        onClick={() => handleDeleteSubject(sub)}
                        aria-label={`Hapus ${sub.name}`}
                        title="Hapus mata kuliah"
                        className="w-11 h-11 rounded-lg bg-miku-chip hover:bg-miku-error-bg text-miku-muted hover:text-miku-error inline-flex items-center justify-center transition-colors disabled:opacity-40"
                      >
                        <Trash2 size={15} aria-hidden="true" />
                      </button>
                    </div>
                  );

                  const rowBody = (
                    <div className="flex-1 min-w-0 grid grid-cols-1 md:grid-cols-[88px_1fr_auto] items-start md:items-center gap-2 md:gap-5">
                      <span className="text-base font-mono font-semibold tabular-nums text-miku-primary">
                        {sub.code || `TI${selectedSemester}0${idx + 1}`}
                      </span>
                      <div className="min-w-0">
                        <div className="text-[18px] sm:text-[20px] font-semibold text-miku-text group-hover:text-miku-primary transition-colors">
                          {sub.name}
                        </div>
                        <p className="text-base text-miku-muted line-clamp-1 mt-0.5">
                          {sub.description}
                        </p>
                      </div>
                      <div className="text-sm tabular-nums text-miku-muted md:text-right shrink-0">
                        {isAvailable ? (
                          <span>
                            {sub.materials_count ?? 0} berkas · {sub.explanations_count ?? 0} bab ·{' '}
                            {sub.questions_count ?? 0} soal
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5">
                            <Clock size={14} aria-hidden="true" />
                            <span>{sub.status_badge || 'Segera Hadir'}</span>
                          </span>
                        )}
                      </div>
                    </div>
                  );

                  return (
                    <div
                      key={sub.id}
                      data-reveal=""
                      style={{ '--stagger': Math.min(idx, 5) } as React.CSSProperties}
                      className={`${bandClass} hover:bg-miku-chip rounded-lg flex items-center transition-colors`}
                    >
                      {isAvailable ? (
                        <Link
                          to={`/subject/${sub.slug}`}
                          className="group flex-1 min-w-0 px-5 py-4 min-h-[76px] flex items-center"
                        >
                          {rowBody}
                        </Link>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setActiveNotice({ title: sub.name, period: periodLabel })}
                          className="group flex-1 min-w-0 text-left px-5 py-4 min-h-[76px] flex items-center"
                        >
                          {rowBody}
                        </button>
                      )}
                      {adminControls && <div className="pr-3">{adminControls}</div>}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      <section aria-labelledby="sandbox-heading" className="space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
          <div className="lg:col-span-5">
            <h2
              id="sandbox-heading"
              data-reveal=""
              style={{ '--stagger': 0 } as React.CSSProperties}
              className="text-[28px] sm:text-[44px] font-bold tracking-[-0.03em] leading-[1.06] text-miku-text"
            >
              Ruang praktikum
            </h2>
          </div>
          <p
            data-reveal=""
            style={{ '--stagger': 1 } as React.CSSProperties}
            className="lg:col-span-7 text-base text-miku-muted leading-relaxed max-w-[58ch]"
          >
            Pilih topik query di bawah untuk melihat hasil nyata dari database praktikum db_toko, lalu buka terminal penuh untuk mengerjakan 30 soal ujian live MariaDB atau jalankan skrip PHP 8.5 langsung di server.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-3 items-stretch">
          <div
            data-reveal=""
            style={{ '--stagger': 0 } as React.CSSProperties}
            className="rounded-lg bg-miku-solid p-6 sm:p-8 flex flex-col justify-between gap-6 overflow-hidden"
          >
            <div className="space-y-4">
              <div
                aria-hidden="true"
                className="text-[44px] sm:text-[80px] font-bold tracking-[-0.05em] leading-[0.9] text-miku-text select-none"
              >
                SQL
              </div>
              <p className="text-base text-miku-muted leading-relaxed">
                MariaDB Monitor dengan 10 database praktikum dan 30 soal ujian live. {activeSqlPreview.summary}
              </p>
              <div data-ui="mariadb-preview" className="rounded-lg bg-[#16171C] p-4 space-y-3">
                <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Contoh query db_toko">
                  {(Object.keys(SQL_PREVIEWS) as SqlPreviewKey[]).map(key => {
                    const selected = key === sqlPreviewKey;
                    return (
                      <button
                        key={key}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => setSqlPreviewKey(key)}
                        className={`miku-press min-h-[44px] px-3.5 rounded-md text-sm font-semibold ${
                          selected
                            ? 'bg-miku-primary text-miku-on-primary'
                            : 'bg-[#262830] text-[#D8DBE2] hover:bg-[#31343F]'
                        }`}
                      >
                        {SQL_PREVIEWS[key].label}
                      </button>
                    );
                  })}
                </div>
                <pre className="m-0 font-mono [font-variant-ligatures:none] text-[13px] leading-[1.45] text-[#E2E4E9] overflow-x-auto whitespace-pre">
                  <code>{`${activeSqlPreview.command}\n\n${activeSqlPreview.output}`}</code>
                </pre>
              </div>
            </div>
            <div>
              <Link
                to="/tools/sql"
                className="miku-press min-h-[48px] inline-flex items-center gap-2 px-5 rounded-lg bg-miku-primary text-miku-on-primary text-base font-semibold hover:opacity-90"
              >
                <span>Buka Terminal MariaDB</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div
            data-reveal=""
            style={{ '--stagger': 1 } as React.CSSProperties}
            className="rounded-lg bg-miku-elevated p-6 sm:p-8 flex flex-col justify-between gap-6 overflow-hidden"
          >
            <div className="space-y-4">
              <div
                aria-hidden="true"
                className="text-[44px] sm:text-[80px] font-bold tracking-[-0.05em] leading-[0.9] text-miku-text select-none"
              >
                PHP
              </div>
              <p className="text-base text-miku-muted leading-relaxed">
                PHP 8.5 Code Runner untuk variabel, percabangan, perulangan, fungsi, array, hingga studi kasus form penjualan.
              </p>
              <div data-ui="php-preview" className="rounded-lg bg-[#16171C] p-4 space-y-3">
                <div className="text-sm font-mono font-medium text-[#B0B4BF]">
                  hitung_nota.php · PHP 8.5 CLI
                </div>
                <pre className="m-0 font-mono [font-variant-ligatures:none] text-[13px] leading-[1.5] text-[#E2E4E9] overflow-x-auto whitespace-pre">
                  <code>{PHP_PREVIEW_CODE}</code>
                </pre>
              </div>
            </div>
            <div>
              <Link
                to="/tools/php"
                className="miku-press min-h-[48px] inline-flex items-center gap-2 px-5 rounded-lg bg-miku-card hover:bg-miku-chip text-miku-text text-base font-semibold"
              >
                <span>Buka PHP Runner</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="stats-heading" className="space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-5 space-y-4">
            <h2
              id="stats-heading"
              data-reveal=""
              style={{ '--stagger': 0 } as React.CSSProperties}
              className="text-[28px] sm:text-[44px] font-bold tracking-[-0.03em] leading-[1.06]"
            >
              <span className="block text-miku-muted">Arsip kuliah</span>
              <span className="block text-miku-text">Siap dipelajari</span>
            </h2>
            <p
              data-reveal=""
              style={{ '--stagger': 1 } as React.CSSProperties}
              className="text-base text-miku-muted leading-relaxed max-w-md"
            >
              Seluruh jumlah modul, bab ringkasan, dan bank soal dihitung langsung dari basis data aktif StudyHub TI.
            </p>
          </div>

          <div className="lg:col-span-7 space-y-5">
            {[
              {
                num: activeSubjects.length,
                caption: 'Mata kuliah aktif Semester 1 (Pre-UTS) siap dipelajari langsung'
              },
              {
                num: totalMaterials,
                caption: 'Berkas presentasi PPT dan dokumen PDF perkuliahan resmi'
              },
              {
                num: totalChapters,
                caption: 'Ringkasan bab terstruktur dalam format baca cepat'
              },
              {
                num: totalQuestions,
                caption: 'Soal latihan CBT ditambah 30 tantangan ujian live MariaDB'
              }
            ].map((stat, idx) => (
              <div
                key={stat.caption}
                data-reveal=""
                style={{ '--stagger': idx } as React.CSSProperties}
                className="grid grid-cols-[96px_1fr] sm:grid-cols-[140px_1fr] items-baseline gap-5 sm:gap-8"
              >
                <span className="text-[44px] sm:text-[80px] font-bold tabular-nums leading-none text-right text-miku-text">
                  {stat.num}
                </span>
                <p className="text-base text-miku-muted leading-snug">{stat.caption}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-miku-muted">
              Pilih ilustrasi di bawah untuk mengganti latar halaman. Klik lagi untuk kembali ke latar bawaan.
            </p>
            {wallpaper !== 'default' && (
              <button
                type="button"
                onClick={onResetWallpaper}
                className="miku-press min-h-[44px] inline-flex items-center gap-2 px-3.5 rounded-lg bg-miku-solid hover:bg-miku-elevated text-sm font-semibold text-miku-primary"
              >
                <RotateCcw size={14} aria-hidden="true" />
                <span>Kembalikan latar bawaan</span>
              </button>
            )}
          </div>

          <div
            role="group"
            aria-label="Pemilih latar halaman"
            className="grid grid-cols-1 sm:grid-cols-3 gap-2.5"
          >
            {PICKER_WALLPAPERS.map((item, idx) => {
              const isSelected = wallpaper === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onSelectWallpaper(item.id)}
                  data-reveal=""
                  style={{ '--stagger': idx } as React.CSSProperties}
                  className={`miku-press group text-left rounded-lg overflow-hidden bg-miku-solid flex flex-col transition-all ${
                    isSelected
                      ? 'ring-2 ring-miku-primary bg-miku-elevated'
                      : 'hover:bg-miku-elevated ring-1 ring-transparent hover:ring-miku-border-strong'
                  }`}
                >
                  <div className="relative w-full aspect-[16/10] overflow-hidden bg-[#0E1513]">
                    <img
                      src={item.src}
                      alt={item.alt}
                      width={1600}
                      height={900}
                      loading="lazy"
                      className={`w-full h-full object-cover ${item.previewPositionClass} transition-transform duration-300 group-hover:scale-[1.03]`}
                    />
                    {isSelected && (
                      <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-miku-primary text-miku-on-primary text-xs font-semibold">
                        <Check size={13} aria-hidden="true" />
                        <span>Latar aktif</span>
                      </span>
                    )}
                  </div>
                  <span className="px-4 py-3 text-base text-miku-muted group-hover:text-miku-text transition-colors flex-1 flex flex-col justify-between gap-2">
                    <span>{item.caption}</span>
                    <span className="text-[13px] font-medium text-miku-primary">
                      {isSelected ? 'Klik lagi untuk latar bawaan' : 'Pakai sebagai latar'}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {activeNotice && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="coming-soon-title"
          onClick={() => setActiveNotice(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70"
        >
          <div
            onClick={e => e.stopPropagation()}
            className="max-w-md w-full bg-miku-solid rounded-lg p-6 shadow-xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-[13px] font-semibold text-miku-primary">
                  Status Kurikulum {activeNotice.period}
                </div>
                <h3 id="coming-soon-title" className="text-lg font-bold text-miku-text mt-0.5">
                  {activeNotice.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveNotice(null)}
                aria-label="Tutup pemberitahuan"
                className="w-11 h-11 -mr-2 -mt-1 rounded-lg text-miku-muted hover:text-miku-text hover:bg-miku-chip inline-flex items-center justify-center transition-colors shrink-0"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <p className="text-base text-miku-muted leading-relaxed">
              Modul perkuliahan, ringkasan bab, dan bank soal untuk bagian{' '}
              <strong className="text-miku-text">{activeNotice.period}</strong> pada mata kuliah ini masih dalam tahap penyusunan.
            </p>

            <div className="p-3.5 rounded-lg bg-miku-chip text-sm text-miku-muted flex items-start gap-2.5">
              <Info size={16} aria-hidden="true" className="shrink-0 mt-0.5 text-miku-primary" />
              <span>
                Seluruh materi aktif pada Semester 1 Pre-UTS sudah lengkap dengan berkas unduhan, ringkasan bab, dan kuis CBT.
              </span>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => setActiveNotice(null)}
                className="miku-press min-h-[44px] px-5 rounded-lg bg-miku-primary text-miku-on-primary text-sm font-semibold hover:opacity-90"
              >
                Mengerti
              </button>
            </div>
          </div>
        </div>
      )}

      {subjectModalState.isOpen && (
        <SubjectFormModal
          key={
            subjectModalState.editing
              ? subjectModalState.editing.id
              : `new-${subjectModalState.semester}-${subjectModalState.section}`
          }
          isOpen={subjectModalState.isOpen}
          onClose={() => setSubjectModalState(prev => ({ ...prev, isOpen: false }))}
          editingSubject={subjectModalState.editing}
          defaultSemester={subjectModalState.semester}
          defaultSection={subjectModalState.section}
          onSaved={() => {
            onSubjectsChange?.();
          }}
        />
      )}
    </div>
  );
};
