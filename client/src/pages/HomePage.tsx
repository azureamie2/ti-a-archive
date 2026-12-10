import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Terminal,
  Code2,
  Database,
  GraduationCap,
  Clock,
  Info,
  X,
  Plus,
  Pencil,
  Trash2,
  Layers
} from 'lucide-react';
import type { Subject, User, ExamSection } from '../types';
import { getSubjectMeta } from '../components/SubjectBadge';
import { SubjectFormModal } from '../components/SubjectFormModal';
import {
  MikuCard,
  MikuBannerCard,
  ScallopedBadge,
  MikuSectionHeader,
  MikuChevronBadge,
  MikuSegmentedControl,
  MikuStateCard,
  getGroupRadiusClass,
  getPositionForIndex
} from '../components/MikuUI';
import { deleteSubject } from '../lib/api';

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
    description: 'Fondasi ilmu komputasi, algoritma pemrograman, basis data, sistem komputer, dan mata kuliah umum.',
    preDesc: 'Pertemuan 1 sampai 7, persiapan Ujian Tengah Semester (UTS).',
    postDesc: 'Pertemuan 8 sampai 14, persiapan Ujian Akhir Semester (UAS).'
  },
  {
    semester: 2,
    title: 'Semester 2',
    shortTitle: 'Smt 2',
    description: 'Struktur data terapan, pemrograman berorientasi objek (OOP), dan komunikasi jaringan.',
    preDesc: 'Pertemuan 1 sampai 7 Semester 2 (persiapan UTS).',
    postDesc: 'Pertemuan 8 sampai 14 Semester 2 (persiapan UAS).'
  },
  {
    semester: 3,
    title: 'Semester 3',
    shortTitle: 'Smt 3',
    description: 'Rekayasa perangkat lunak, sistem operasi, pengembangan web, dan keamanan siber.',
    preDesc: 'Pertemuan 1 sampai 7 Semester 3 (persiapan UTS).',
    postDesc: 'Pertemuan 8 sampai 14 Semester 3 (persiapan UAS).'
  },
  {
    semester: 4,
    title: 'Semester 4',
    shortTitle: 'Smt 4',
    description: 'Pengembangan aplikasi mobile, komputasi awan, sistem cerdas, dan persiapan proyek akhir.',
    preDesc: 'Pertemuan 1 sampai 7 Semester 4 (persiapan UTS).',
    postDesc: 'Pertemuan 8 sampai 14 Semester 4 (persiapan UAS dan uji kompetensi).'
  }
];

interface HomePageProps {
  subjects: Subject[];
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  user?: User | null;
  onSubjectsChange?: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  subjects,
  loading = false,
  error = null,
  onRetry,
  user,
  onSubjectsChange
}) => {
  const navigate = useNavigate();
  const [bannerMsgIndex, setBannerMsgIndex] = useState<number>(() =>
    Math.floor(Math.random() * MIKU_BANNER_MESSAGES.length)
  );
  const [selectedSemester, setSelectedSemester] = useState<number>(1);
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

  // Close coming-soon notice modal on Escape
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

  const heroHighlights = activeSubjects.slice(0, 3);
  const currentSemesterMeta =
    SEMESTER_META.find(s => s.semester === selectedSemester) || SEMESTER_META[0];

  const preUtsSubjects = useMemo(
    () =>
      subjects.filter(
        s => (s.semester || 1) === selectedSemester && (s.section || 'pre-uts') === 'pre-uts'
      ),
    [subjects, selectedSemester]
  );

  const postUtsSubjects = useMemo(
    () =>
      subjects.filter(
        s => (s.semester || 1) === selectedSemester && (s.section || 'pre-uts') === 'post-uts'
      ),
    [subjects, selectedSemester]
  );

  const semesterOptions = useMemo(
    () =>
      SEMESTER_META.map(sem => ({
        value: sem.semester,
        label: sem.title,
        shortLabel: sem.shortTitle
      })),
    []
  );

  const jumpToCurriculum = (semesterNum: number) => {
    setSelectedSemester(semesterNum);
    const el = document.getElementById('kurikulum');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const openAddSubjectModal = (semester: number, section: ExamSection) => {
    setSubjectModalState({
      isOpen: true,
      editing: null,
      semester,
      section
    });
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

  const renderStackedSubjectRow = (
    sub: Subject,
    index: number,
    total: number,
    periodLabel: 'Pre-UTS' | 'Post-UTS'
  ) => {
    const isAvailable = sub.is_available !== false;
    const meta = getSubjectMeta(sub.slug, { icon: sub.icon, accent: sub.accent, name: sub.name });
    const Icon = meta.icon;
    const radiusClass = getGroupRadiusClass(getPositionForIndex(index, total));

    const adminActions = isAdmin && (
      <div className="flex items-center gap-1 shrink-0 pl-1">
        <button
          type="button"
          onClick={() => openEditSubjectModal(sub)}
          aria-label={`Edit ${sub.name}`}
          title="Edit mata kuliah"
          className="w-10 h-10 rounded-full bg-miku-chip hover:bg-miku-primary-container text-miku-muted hover:text-miku-on-primary-container inline-flex items-center justify-center transition-colors"
        >
          <Pencil size={14} aria-hidden="true" />
        </button>
        <button
          type="button"
          disabled={deletingId === sub.id}
          onClick={() => handleDeleteSubject(sub)}
          aria-label={`Hapus ${sub.name}`}
          title="Hapus mata kuliah"
          className="w-10 h-10 rounded-full bg-miku-chip hover:bg-miku-error-bg text-miku-muted hover:text-miku-error inline-flex items-center justify-center transition-colors disabled:opacity-40"
        >
          <Trash2 size={14} aria-hidden="true" />
        </button>
      </div>
    );

    if (isAvailable) {
      return (
        <div
          key={sub.id}
          className={`bg-miku-card hover:bg-miku-elevated border border-miku-border ${radiusClass} flex items-center transition-colors`}
        >
          <Link
            to={`/subject/${sub.slug}`}
            className="group flex-1 min-w-0 flex items-center justify-between gap-3.5 px-4 py-3.5 min-h-[72px]"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <ScallopedBadge variant={index === 0 ? 'primary' : 'container'} size="md">
                <Icon size={18} />
              </ScallopedBadge>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm sm:text-[15px] font-semibold text-miku-text group-hover:text-miku-primary transition-colors truncate">
                    {sub.name}
                  </span>
                  {sub.code && (
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-miku-chip text-miku-muted shrink-0">
                      {sub.code}
                    </span>
                  )}
                </div>
                <p className="text-xs text-miku-muted line-clamp-1 mt-0.5">{sub.description}</p>
                <div className="text-[11px] font-mono text-miku-muted mt-1">
                  {sub.materials_count ?? 0} berkas • {sub.explanations_count ?? 0} bab • {sub.questions_count ?? 0} soal CBT
                </div>
              </div>
            </div>
            <MikuChevronBadge />
          </Link>
          {adminActions && <div className="pr-2.5">{adminActions}</div>}
        </div>
      );
    }

    return (
      <div
        key={sub.id}
        className={`bg-miku-card hover:bg-miku-elevated border border-miku-border ${radiusClass} flex items-center transition-colors`}
      >
        <button
          type="button"
          onClick={() => setActiveNotice({ title: sub.name, period: periodLabel })}
          className="group flex-1 min-w-0 text-left flex items-center justify-between gap-3.5 px-4 py-3.5 min-h-[72px]"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <ScallopedBadge variant="chip" size="md">
              <Icon size={18} />
            </ScallopedBadge>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm sm:text-[15px] font-semibold text-miku-text group-hover:text-miku-primary transition-colors truncate">
                  {sub.name}
                </span>
                {sub.code && (
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-miku-chip text-miku-muted shrink-0">
                    {sub.code}
                  </span>
                )}
              </div>
              <p className="text-xs text-miku-muted line-clamp-1 mt-0.5">{sub.description}</p>
              <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-miku-muted mt-1">
                <Clock size={12} aria-hidden="true" />
                <span>{sub.status_badge || 'Segera Hadir'}</span>
              </div>
            </div>
          </div>
          <MikuChevronBadge />
        </button>
        {adminActions && <div className="pr-2.5">{adminActions}</div>}
      </div>
    );
  };

  return (
    <div className="space-y-8 sm:space-y-10">
      {/* 0. MikuRay Framed Greeting Banner (adapted from MusicLocalWrapped) */}
      <MikuBannerCard
        greetingName={user?.name || 'Mahasiswa TI'}
        subtitle={MIKU_BANNER_MESSAGES[bannerMsgIndex]}
        onSubtitleClick={() =>
          setBannerMsgIndex(prev => {
            if (MIKU_BANNER_MESSAGES.length <= 1) return prev;
            let next = prev;
            while (next === prev) {
              next = Math.floor(Math.random() * MIKU_BANNER_MESSAGES.length);
            }
            return next;
          })
        }
        rightBadge="D3 Teknik Informatika"
      />

      {/* 1. Asymmetric Study Hub Overview */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Main Focal Card */}
        <MikuCard className="lg:col-span-7 min-w-0 p-5 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-4 min-w-0">
            <h1 className="text-[clamp(1.6rem,3.1vw,2.4rem)] font-extrabold tracking-tight text-miku-text leading-[1.15] break-words">
              Belajar <span className="text-miku-primary">Teknik Informatika</span>, terstruktur tiap semester.
            </h1>

            <p className="text-sm sm:text-[15px] text-miku-muted leading-relaxed max-w-xl">
              Kumpulan modul kuliah resmi, ringkasan materi per bab, simulasi latihan soal CBT, dan sandbox PHP serta SQL langsung di peramban. Semua materi terbuka tanpa harus masuk akun.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => jumpToCurriculum(1)}
                className="min-h-[46px] px-5 py-2.5 rounded-2xl bg-miku-primary text-miku-on-primary text-sm font-bold hover:opacity-90 active:scale-[0.98] transition-all"
              >
                Buka Kurikulum Semester 1
              </button>

              <button
                type="button"
                onClick={() => navigate('/tools/sql')}
                className="min-h-[46px] inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-miku-chip hover:bg-miku-elevated border border-miku-border-strong text-miku-text text-sm font-semibold transition-colors"
              >
                <Database size={16} aria-hidden="true" className="text-miku-primary" />
                <span>Buka SQL Sandbox</span>
              </button>
            </div>
          </div>

          {/* Nested Summary Strip (mirrors MusicLocalWrapped HeroSummaryCard inset) */}
          <div className="rounded-[20px] bg-miku-chip border border-miku-border p-4">
            {loading ? (
              <div className="flex items-center gap-3 text-xs sm:text-sm text-miku-muted py-1">
                <span
                  className="w-4 h-4 rounded-full border-2 border-miku-secondary border-t-miku-primary animate-spin shrink-0"
                  aria-hidden="true"
                />
                <span>Memuat ringkasan data kurikulum...</span>
              </div>
            ) : error ? (
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-miku-error">
                <span>Ringkasan belum termuat karena koneksi ke server gagal.</span>
                {onRetry && (
                  <button
                    type="button"
                    onClick={onRetry}
                    className="min-h-[36px] px-3 py-1 rounded-xl bg-miku-primary text-miku-on-primary font-semibold"
                  >
                    Coba Lagi
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <div className="text-xl sm:text-2xl font-extrabold text-miku-text tabular-nums">
                    {activeSubjects.length}
                  </div>
                  <div className="text-xs text-miku-muted">Matkul aktif</div>
                </div>
                <div>
                  <div className="text-xl sm:text-2xl font-extrabold text-miku-text tabular-nums">
                    {totalMaterials}
                  </div>
                  <div className="text-xs text-miku-muted">Berkas modul</div>
                </div>
                <div>
                  <div className="text-xl sm:text-2xl font-extrabold text-miku-text tabular-nums">
                    {totalChapters}
                  </div>
                  <div className="text-xs text-miku-muted">Bab ringkasan</div>
                </div>
                <div>
                  <div className="text-xl sm:text-2xl font-extrabold text-miku-primary tabular-nums">
                    {totalQuestions}
                  </div>
                  <div className="text-xs text-miku-muted">Soal latihan CBT</div>
                </div>
              </div>
            )}
          </div>
        </MikuCard>

        {/* Right Column: MikuRay Grouped Quick Access Stack */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-3">
          <MikuSectionHeader
            icon={<BookOpen size={19} />}
            title="Akses Cepat"
            subtitle="Langsung lanjut ke mata kuliah aktif"
          />

          {loading ? (
            <MikuStateCard
              kind="loading"
              title="Memuat mata kuliah..."
              description="Mengambil daftar mata kuliah aktif dari server."
              className="flex-1 flex items-center"
            />
          ) : error ? (
            <MikuStateCard
              kind="error"
              title="Gagal memuat mata kuliah"
              description={error}
              actionLabel="Coba Lagi"
              onAction={onRetry}
              className="flex-1 flex items-center"
            />
          ) : heroHighlights.length === 0 ? (
            <MikuStateCard
              kind="empty"
              title="Belum ada mata kuliah aktif"
              description="Tambahkan mata kuliah aktif melalui akun admin untuk mulai belajar."
              className="flex-1 flex items-center"
            />
          ) : (
            <div className="flex flex-col gap-1 flex-1 justify-between">
              {heroHighlights.map((sub, idx) => {
                const meta = getSubjectMeta(sub.slug, {
                  icon: sub.icon,
                  accent: sub.accent,
                  name: sub.name
                });
                const Icon = meta.icon;
                const pos = getPositionForIndex(idx, heroHighlights.length + 1);
                return (
                  <Link
                    key={sub.id}
                    to={`/subject/${sub.slug}`}
                    className={`group flex items-center justify-between gap-3 px-4 py-3.5 min-h-[68px] bg-miku-card hover:bg-miku-elevated border border-miku-border ${getGroupRadiusClass(pos)} transition-colors`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <ScallopedBadge variant={idx === 0 ? 'primary' : 'container'} size="md">
                        <Icon size={18} />
                      </ScallopedBadge>
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-miku-text group-hover:text-miku-primary transition-colors truncate">
                          {sub.name}
                        </div>
                        <div className="text-xs text-miku-muted truncate">
                          {sub.materials_count ?? 0} berkas • {sub.explanations_count ?? 0} bab • {sub.questions_count ?? 0} soal
                        </div>
                      </div>
                    </div>
                    <MikuChevronBadge />
                  </Link>
                );
              })}

              {/* Highlighted bottom grouped item (matches MikuSongsTracker bottom brand-bordered card) */}
              <Link
                to="/tools/php"
                className={`group flex items-center justify-between gap-3 px-4 py-3.5 min-h-[68px] bg-miku-card hover:bg-miku-elevated border-[1.5px] border-miku-brand ${getGroupRadiusClass('bottom')} transition-colors`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <ScallopedBadge variant="brand" size="md">
                    <Code2 size={18} />
                  </ScallopedBadge>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-miku-text group-hover:text-miku-primary transition-colors truncate">
                      PHP Training & Runner
                    </div>
                    <div className="text-xs text-miku-muted truncate">
                      Praktikum kode PHP 8.5 interaktif di peramban
                    </div>
                  </div>
                </div>
                <MikuChevronBadge />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* 2. Curriculum Browser with Concentric MikuRay Semester Switcher */}
      <section id="kurikulum" className="scroll-mt-20 space-y-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <MikuSectionHeader
            icon={<GraduationCap size={19} />}
            title={`Kurikulum ${currentSemesterMeta.title}`}
            subtitle={currentSemesterMeta.description}
          />

          <MikuSegmentedControl
            ariaLabel="Pilih semester kurikulum"
            options={semesterOptions}
            value={selectedSemester}
            onChange={setSelectedSemester}
            className="w-full md:w-auto"
          />
        </div>

        {loading ? (
          <MikuStateCard
            kind="loading"
            title={`Memuat mata kuliah ${currentSemesterMeta.title}...`}
            description="Mengambil data mata kuliah Pre-UTS dan Post-UTS."
          />
        ) : error ? (
          <MikuStateCard
            kind="error"
            title="Tidak dapat memuat daftar mata kuliah"
            description={error}
            actionLabel="Coba Lagi"
            onAction={onRetry}
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            {/* Column A: Pre-UTS */}
            <div className="space-y-3 min-w-0">
              <div className="flex items-center justify-between gap-3 px-1">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-miku-text">
                      {currentSemesterMeta.title}: Pre-UTS
                    </h3>
                    <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-miku-primary-container text-miku-on-primary-container font-semibold">
                      {preUtsSubjects.length}
                    </span>
                  </div>
                  <p className="text-xs text-miku-muted mt-0.5">{currentSemesterMeta.preDesc}</p>
                </div>

                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => openAddSubjectModal(selectedSemester, 'pre-uts')}
                    className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 rounded-2xl bg-miku-primary-container text-miku-on-primary-container text-xs font-semibold hover:opacity-90 shrink-0 transition-opacity"
                  >
                    <Plus size={14} aria-hidden="true" />
                    <span>Tambah</span>
                  </button>
                )}
              </div>

              {preUtsSubjects.length === 0 ? (
                <MikuStateCard
                  kind="empty"
                  title={`Belum ada mata kuliah ${currentSemesterMeta.title} Pre-UTS`}
                  description="Mata kuliah untuk tahap Pre-UTS pada semester ini belum ditambahkan."
                  actionLabel={isAdmin ? 'Tambah Mata Kuliah' : undefined}
                  onAction={isAdmin ? () => openAddSubjectModal(selectedSemester, 'pre-uts') : undefined}
                />
              ) : (
                <div className="flex flex-col gap-1">
                  {preUtsSubjects.map((sub, idx) =>
                    renderStackedSubjectRow(sub, idx, preUtsSubjects.length, 'Pre-UTS')
                  )}
                </div>
              )}
            </div>

            {/* Column B: Post-UTS */}
            <div className="space-y-3 min-w-0">
              <div className="flex items-center justify-between gap-3 px-1">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-miku-text">
                      {currentSemesterMeta.title}: Post-UTS
                    </h3>
                    <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-miku-chip text-miku-muted font-semibold">
                      {postUtsSubjects.length}
                    </span>
                  </div>
                  <p className="text-xs text-miku-muted mt-0.5">{currentSemesterMeta.postDesc}</p>
                </div>

                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => openAddSubjectModal(selectedSemester, 'post-uts')}
                    className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 rounded-2xl bg-miku-chip border border-miku-border-strong text-miku-text text-xs font-semibold hover:bg-miku-elevated shrink-0 transition-colors"
                  >
                    <Plus size={14} aria-hidden="true" />
                    <span>Tambah</span>
                  </button>
                )}
              </div>

              {postUtsSubjects.length === 0 ? (
                <MikuStateCard
                  kind="empty"
                  title={`Belum ada mata kuliah ${currentSemesterMeta.title} Post-UTS`}
                  description="Mata kuliah untuk tahap Post-UTS pada semester ini belum ditambahkan."
                  actionLabel={isAdmin ? 'Tambah Mata Kuliah' : undefined}
                  onAction={isAdmin ? () => openAddSubjectModal(selectedSemester, 'post-uts') : undefined}
                />
              ) : (
                <div className="flex flex-col gap-1">
                  {postUtsSubjects.map((sub, idx) =>
                    renderStackedSubjectRow(sub, idx, postUtsSubjects.length, 'Post-UTS')
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      {/* 3. Practical Interactive Sandboxes */}
      <section className="space-y-4">
        <MikuSectionHeader
          icon={<Terminal size={19} />}
          title="Sandbox Praktikum"
          subtitle="Lingkungan latihan langsung di peramban untuk pemrograman PHP dan query SQL"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Link
            to="/tools/php"
            className="group bg-miku-card hover:bg-miku-elevated border border-miku-border rounded-[24px] p-5 sm:p-6 flex items-start justify-between gap-4 transition-colors"
          >
            <div className="flex items-start gap-4 min-w-0">
              <ScallopedBadge variant="primary" size="lg">
                <Code2 size={21} />
              </ScallopedBadge>
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-bold text-miku-text group-hover:text-miku-primary transition-colors">
                    PHP Training & Code Runner
                  </h3>
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-miku-primary-container text-miku-on-primary-container">
                    PHP 8.5
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-miku-muted leading-relaxed">
                  Pelajari variabel, percabangan, perulangan, array, hingga studi kasus form penjualan lalu jalankan kodenya langsung.
                </p>
              </div>
            </div>
            <MikuChevronBadge className="mt-1" />
          </Link>

          <Link
            to="/tools/sql"
            className="group bg-miku-card hover:bg-miku-elevated border border-miku-border rounded-[24px] p-5 sm:p-6 flex items-start justify-between gap-4 transition-colors"
          >
            <div className="flex items-start gap-4 min-w-0">
              <ScallopedBadge variant="brand" size="lg">
                <Database size={21} />
              </ScallopedBadge>
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-bold text-miku-text group-hover:text-miku-primary transition-colors">
                    SQL Sandbox & Skema Restoran
                  </h3>
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-miku-chip text-miku-muted">
                    SQLite
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-miku-muted leading-relaxed">
                  Uji perintah DDL, DML, SELECT, JOIN, dan GROUP BY pada skema basis data restoran dengan opsi reset instan.
                </p>
              </div>
            </div>
            <MikuChevronBadge className="mt-1" />
          </Link>
        </div>
      </section>

      {/* Coming-Soon Notice Dialog */}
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
            className="max-w-md w-full bg-miku-solid border border-miku-border-strong rounded-[28px] p-6 shadow-xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <ScallopedBadge variant="container" size="sm">
                  <Layers size={16} />
                </ScallopedBadge>
                <div>
                  <span className="text-xs font-semibold text-miku-primary">
                    Status Kurikulum {activeNotice.period}
                  </span>
                  <h3 id="coming-soon-title" className="text-base font-bold text-miku-text">
                    {activeNotice.title}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveNotice(null)}
                aria-label="Tutup pemberitahuan"
                className="w-11 h-11 -mr-2 -mt-1 rounded-full text-miku-muted hover:text-miku-text hover:bg-miku-chip inline-flex items-center justify-center transition-colors shrink-0"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <p className="text-sm text-miku-muted leading-relaxed">
              Modul perkuliahan, ringkasan bab, dan bank soal untuk bagian{' '}
              <strong className="text-miku-text">{activeNotice.period}</strong> pada mata kuliah ini masih dalam tahap penyusunan.
            </p>

            <div className="p-3.5 rounded-2xl bg-miku-chip border border-miku-border text-xs text-miku-muted flex items-start gap-2.5">
              <Info size={15} aria-hidden="true" className="shrink-0 mt-0.5 text-miku-primary" />
              <span>
                Saat ini seluruh materi aktif pada Semester 1 Pre-UTS sudah lengkap dengan berkas unduhan, ringkasan bab, dan kuis CBT.
              </span>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => setActiveNotice(null)}
                className="min-h-[44px] px-5 py-2.5 rounded-2xl bg-miku-primary text-miku-on-primary text-sm font-bold hover:opacity-90 transition-opacity"
              >
                Mengerti
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Admin Add / Edit Subject Modal */}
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
