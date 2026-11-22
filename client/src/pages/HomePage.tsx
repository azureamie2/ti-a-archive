import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Download,
  BookOpen,
  HelpCircle,
  Terminal,
  Check,
  Code2,
  Database,
  Calendar,
  Layers,
  Clock,
  ChevronRight,
  Info,
  X,
  Compass,
  ArrowUpRight,
  Plus,
  Pencil,
  Trash2
} from 'lucide-react';
import type { Subject, User, ExamSection } from '../types';
import { getSubjectMeta } from '../components/SubjectBadge';
import { SubjectFormModal } from '../components/SubjectFormModal';
import SpotlightCard from '../components/SpotlightCard';
import BorderGlow from '../components/BorderGlow';
import GooeyNav from '../components/GooeyNav';
import Counter from '../components/Counter';
import GlareHover from '../components/GlareHover';
import ShinyText from '../components/ShinyText';
import SpecularButton from '../components/SpecularButton';
import Magnet from '../components/Magnet';
import { deleteSubject } from '../lib/api';

const SEMESTER_META = [
  {
    semester: 1,
    title: 'Semester 1',
    description: 'Fondasi dasar ilmu komputasi, logika pemrograman, sistem komputer, dan kebangsaan.',
    preDesc: 'Materi kuliah pertemuan 1 s.d. 7 dan bank soal persiapan Ujian Tengah Semester (UTS).',
    postDesc: 'Lanjutan materi kuliah pertemuan 8 s.d. 14 dan bank soal persiapan Ujian Akhir Semester (UAS).'
  },
  {
    semester: 2,
    title: 'Semester 2',
    description: 'Pengembangan struktur data terapan, pemrograman berorientasi objek (OOP), dan komunikasi jaringan.',
    preDesc: 'Materi kuliah pertemuan 1 s.d. 7 Semester 2 (Persiapan UTS).',
    postDesc: 'Materi kuliah pertemuan 8 s.d. 14 Semester 2 (Persiapan UAS).'
  },
  {
    semester: 3,
    title: 'Semester 3',
    description: 'Rekayasa perangkat lunak berskala besar, sistem operasi, framework web, dan keamanan siber.',
    preDesc: 'Materi kuliah pertemuan 1 s.d. 7 Semester 3 (Persiapan UTS).',
    postDesc: 'Materi kuliah pertemuan 8 s.d. 14 Semester 3 (Persiapan UAS).'
  },
  {
    semester: 4,
    title: 'Semester 4',
    description: 'Pengembangan aplikasi mobile, cloud computing, arsitektur sistem cerdas, dan proyek akhir.',
    preDesc: 'Materi kuliah pertemuan 1 s.d. 7 Semester 4 (Persiapan UTS).',
    postDesc: 'Materi kuliah pertemuan 8 s.d. 14 Semester 4 (Persiapan UAS / Uji Kompetensi).'
  }
];

const TypewriterHeading: React.FC<{ text: string }> = ({ text }) => {
  // Start immediately with the first character so there is zero blank pause on initial load
  const [displayed, setDisplayed] = useState(() => text.slice(0, 1));
  const [isTyping, setIsTyping] = useState(true);

  useEffect(() => {
    let index = 1;
    const interval = setInterval(() => {
      index++;
      setDisplayed(text.slice(0, index));
      if (index >= text.length) {
        clearInterval(interval);
        setIsTyping(false);
      }
    }, 32);

    return () => clearInterval(interval);
  }, [text]);

  return (
    <h1 className="font-serif text-4xl sm:text-6xl lg:text-7xl font-normal tracking-tight text-white leading-[1.04] min-h-[2.2em]">
      <span>{displayed}</span>
      {isTyping && (
        <span className="inline-block w-[3px] sm:w-[4px] h-[0.82em] bg-white ml-2 animate-pulse align-baseline" />
      )}
    </h1>
  );
};

interface HomePageProps {
  subjects: Subject[];
  user?: User | null;
  onSubjectsChange?: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({ subjects, user, onSubjectsChange }) => {
  const navigate = useNavigate();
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
  const [activeSemesterIdx, setActiveSemesterIdx] = useState(0);

  const isAdmin = user?.role === 'admin';

  const activeSubjects = subjects.filter(s => s.is_available !== false);
  const totalMaterials = subjects.reduce((sum, s) => sum + (s.materials_count || 0), 0) || 95;
  const totalQuestions = subjects.reduce((sum, s) => sum + (s.questions_count || 0), 0) || 270;
  const heroHighlights = activeSubjects.slice(0, 3);

  const semesterNavItems = useMemo(
    () =>
      SEMESTER_META.map(sem => {
        const hasActive = subjects.some(
          s => (s.semester || 1) === sem.semester && s.is_available !== false
        );
        return {
          label: hasActive ? `${sem.title} • Aktif` : sem.title,
          icon: (
            <span
              className={`w-1.5 h-1.5 rounded-full inline-block ${
                hasActive ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]' : 'bg-slate-400'
              }`}
            />
          )
        };
      }),
    [subjects]
  );

  // Scroll-spy keeps the floating GooeyNav semester dock synced as the user scrolls
  useEffect(() => {
    const elements = SEMESTER_META.map(s => document.getElementById(`semester-${s.semester}`)).filter(
      Boolean
    ) as HTMLElement[];
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      entries => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = SEMESTER_META.findIndex(s => `semester-${s.semester}` === entry.target.id);
            if (idx !== -1) setActiveSemesterIdx(idx);
          }
        }
      },
      { rootMargin: '-25% 0px -60% 0px', threshold: 0.01 }
    );

    elements.forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const scrollToSemester = (semesterNumber: number) => {
    setActiveSemesterIdx(Math.max(0, Math.min(SEMESTER_META.length - 1, semesterNumber - 1)));
    const el = document.getElementById(`semester-${semesterNumber}`);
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
      `Hapus mata kuliah "${sub.name}"? Semua berkas materi, bab pembahasan, dan soal terkait di database akan ikut terhapus.`
    );
    if (!confirmed) return;

    setDeletingId(sub.id);
    try {
      await deleteSubject(sub.id);
      onSubjectsChange?.();
    } catch (err: any) {
      window.alert(err.message || 'Gagal menghapus mata kuliah.');
    } finally {
      setDeletingId(null);
    }
  };

  const renderSubjectCard = (sub: Subject, periodLabel: 'Pre-UTS' | 'Post-UTS') => {
    const isAvailable = sub.is_available !== false;
    const isPost = periodLabel === 'Post-UTS';
    const meta = getSubjectMeta(sub.slug, { icon: sub.icon, accent: sub.accent, name: sub.name });
    const Icon = meta.icon;

    const adminControls = isAdmin && (
      <div className="flex items-center gap-1" onClick={e => { e.preventDefault(); e.stopPropagation(); }}>
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            openEditSubjectModal(sub);
          }}
          title="Edit Mata Kuliah"
          className="p-1.5 rounded-lg bg-white/5 hover:bg-emerald-500/20 text-slate-300 hover:text-emerald-300 border border-white/10 transition-colors"
        >
          <Pencil size={12} />
        </button>
        <button
          type="button"
          disabled={deletingId === sub.id}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            handleDeleteSubject(sub);
          }}
          title="Hapus Mata Kuliah"
          className="p-1.5 rounded-lg bg-white/5 hover:bg-rose-500/20 text-slate-300 hover:text-rose-300 border border-white/10 transition-colors disabled:opacity-40"
        >
          <Trash2 size={12} />
        </button>
      </div>
    );

    if (isAvailable) {
      return (
        <SpotlightCard
          key={sub.id}
          spotlightColor={meta.hex}
          intensity={0.18}
          spotlightSize={250}
          borderGlow={0.85}
          proximity={90}
          className="group rounded-2xl transition-transform duration-300 hover:-translate-y-1 backdrop-blur-md"
          style={
            {
              '--spotlight-card-surface': 'rgba(8, 12, 20, 0.45)',
              '--spotlight-card-border': meta.borderHex
            } as React.CSSProperties
          }
        >
          <Link
            to={`/subject/${sub.slug}`}
            className="flex flex-col justify-between h-full p-5"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-4">
                <div className={`w-9 h-9 rounded-xl ${meta.bg} border ${meta.border} flex items-center justify-center ${meta.color} group-hover:scale-110 transition-transform`}>
                  <Icon size={18} />
                </div>
                <div className="flex items-center gap-1.5">
                  {adminControls}
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded-md border ${
                    isPost
                      ? 'bg-indigo-500/15 text-indigo-300 border-indigo-500/25'
                      : `${meta.bg} ${meta.color} ${meta.border}`
                  }`}>
                    {periodLabel}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <h4 className={`font-bold text-slate-100 text-sm ${meta.hoverText} transition-colors`}>
                  {sub.name}
                </h4>
              </div>
              <p className="text-xs text-slate-300/90 mt-1.5 line-clamp-2 leading-relaxed">
                {sub.description}
              </p>
            </div>

            <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between text-[11px] font-mono text-slate-300">
              <span className="flex items-center gap-1">
                <Download size={11} /> {sub.materials_count ?? 0} Berkas
              </span>
              <span className="flex items-center gap-1">
                <BookOpen size={11} /> {sub.explanations_count ?? 0} Bab
              </span>
              <span className="flex items-center gap-1">
                <HelpCircle size={11} /> {sub.questions_count ?? 0} Soal
              </span>
            </div>
          </Link>
        </SpotlightCard>
      );
    }

    return (
      <SpotlightCard
        key={sub.id}
        onClick={() => setActiveNotice({ title: sub.name, period: periodLabel })}
        spotlightColor={meta.hex}
        intensity={0.14}
        spotlightSize={230}
        borderGlow={0.65}
        proximity={80}
        className="group cursor-pointer flex flex-col justify-between p-5 rounded-2xl transition-transform duration-300 hover:-translate-y-1 backdrop-blur-md"
        style={
          {
            '--spotlight-card-surface': 'rgba(8, 12, 20, 0.45)',
            '--spotlight-card-border': meta.borderHex
          } as React.CSSProperties
        }
      >
        <div>
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className={`text-[10px] font-mono px-2 py-0.5 rounded-md border ${meta.bg} ${meta.color} ${meta.border} font-medium`}>
              {sub.code || periodLabel}
            </span>
            <div className="flex items-center gap-1.5">
              {adminControls}
              <span className="text-[10px] font-mono text-slate-400">
                {periodLabel}
              </span>
            </div>
          </div>

          <h4 className={`font-bold text-slate-100 text-sm transition-colors ${meta.hoverText}`}>
            {sub.name}
          </h4>
          <p className="text-xs text-slate-300/85 mt-1.5 line-clamp-2 leading-relaxed">
            {sub.description}
          </p>
        </div>

        <div className={`mt-5 pt-3 border-t border-white/10 flex items-center justify-between text-[11px] font-mono ${
          isPost ? 'text-indigo-300' : 'text-slate-300'
        }`}>
          <span className="flex items-center gap-1">
            <Clock size={11} /> {sub.status_badge || 'Segera Hadir'}
          </span>
          <span className="text-xs group-hover:translate-x-0.5 transition-transform">
            Info →
          </span>
        </div>
      </SpotlightCard>
    );
  };

  return (
    <div className="space-y-16 py-4">
      {/* 1. Editorial Hero Section — Interactive Aurora BorderGlow + Transparent Glass */}
      <BorderGlow
        backgroundColor="rgba(6, 8, 16, 0.45)"
        borderRadius={24}
        colors={['#34d399', '#22d3ee', '#a78bfa']}
        glowColor="168 85 65"
        glowIntensity={0.85}
        glowRadius={36}
        edgeSensitivity={22}
        coneSpread={30}
        fillOpacity={0.35}
        animated
        className="backdrop-blur-md shadow-2xl"
      >
        <section className="relative p-8 sm:p-12 lg:p-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Hero Column */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-mono tracking-wider uppercase bg-white/5 text-slate-300 border border-white/10">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <ShinyText
                text="D3 Teknik Informatika • Kurikulum 1–4 (UTS + UAS)"
                color="#cbd5e1"
                shineColor="#ffffff"
                speed={3.2}
                delay={1.2}
              />
            </div>

            <div>
              <TypewriterHeading text="Master your computer science craft, semester by semester." />
            </div>

            <p className="animate-fade-in-up [animation-delay:80ms] text-xs sm:text-sm text-slate-200/90 max-w-xl leading-relaxed">
              Platform pembelajaran komprehensif mahasiswa Teknik Informatika. Disusun terstruktur dari fase Pre-UTS hingga Post-UTS, dilengkapi modul bahan kuliah resmi, bank soal CBT, dan live code sandbox langsung di peramban.
            </p>

            <div className="animate-fade-in-up [animation-delay:140ms] flex flex-wrap items-center gap-3.5 pt-2">
              <Magnet padding={44} magnetStrength={4} maxOffset={8}>
                <button
                  onClick={() => scrollToSemester(1)}
                  className="flex items-center gap-2 px-6 py-3 rounded-full bg-[#fdfbf7] text-[#0f172a] font-semibold text-xs sm:text-sm transition-all shadow-xl hover:opacity-95 active:scale-95 group"
                >
                  <span>Mulai Belajar Semester 1</span>
                  <ArrowUpRight size={16} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </button>
              </Magnet>

              <SpecularButton
                size="sm"
                radius={999}
                tint="#06b6d4"
                tintOpacity={0.14}
                blur={14}
                textColor="#f1f5f9"
                lineColor="#22d3ee"
                baseColor="#64748b"
                intensity={0.95}
                idleIntensity={0.28}
                autoAnimate
                onClick={() => navigate('/tools/sql')}
                className="text-xs sm:text-sm px-5 py-3"
              >
                <Database size={15} className="text-cyan-400" />
                <span>Buka SQL Sandbox</span>
              </SpecularButton>
            </div>

            <div className="animate-fade-in-up [animation-delay:200ms] pt-6 flex flex-wrap items-center gap-6 text-[11px] font-mono text-slate-300 border-t border-white/10">
              <div className="flex items-center gap-1.5">
                <Check size={13} className="text-emerald-400" />
                <span>Akses Terbuka Tanpa Login</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Check size={13} className="text-emerald-400" />
                <span>Siklus Pre-UTS & Post-UTS (UTS + UAS)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Check size={13} className="text-emerald-400" />
                <span>Sandbox Interaktif PHP & SQL</span>
              </div>
            </div>
          </div>

          {/* Right Hero Column: Interactive Spotlight Frosted Card */}
          <div className="lg:col-span-5 animate-fade-in-up [animation-delay:120ms]">
            <SpotlightCard
              spotlightColor="#34d399"
              intensity={0.16}
              spotlightSize={280}
              borderGlow={0.75}
              proximity={95}
              className="rounded-2xl p-6 shadow-2xl backdrop-blur-md"
              style={
                {
                  '--spotlight-card-surface': 'rgba(8, 12, 20, 0.45)',
                  '--spotlight-card-border': 'rgba(255, 255, 255, 0.12)'
                } as React.CSSProperties
              }
            >
              <div className="flex items-center justify-between font-mono text-[11px] tracking-wider uppercase pb-3 border-b border-white/10">
                <span className="text-slate-200 font-semibold">
                  Mata Kuliah Utama Aktif
                </span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/25">
                  <ShinyText text="Pre-UTS Aktif" color="#6ee7b7" shineColor="#ffffff" speed={2.8} delay={1} />
                </span>
              </div>

              <div className="space-y-2.5 mt-4">
                {heroHighlights.map(sub => {
                  const meta = getSubjectMeta(sub.slug, { icon: sub.icon, accent: sub.accent, name: sub.name });
                  return (
                    <GlareHover
                      key={sub.id}
                      width="100%"
                      glareColor={meta.hex}
                      glareOpacity={0.32}
                      borderRadius="12px"
                      borderColor="rgba(255, 255, 255, 0.1)"
                      background="rgba(15, 23, 42, 0.4)"
                      className="w-full block hover:-translate-y-0.5 transition-transform duration-300"
                    >
                      <Link
                        to={`/subject/${sub.slug}`}
                        className="group w-full flex items-center justify-between p-3.5 rounded-xl hover:bg-slate-800/50 transition-colors"
                      >
                        <div className="min-w-0 pr-2">
                          <div className={`text-xs font-semibold text-slate-100 ${meta.hoverText} transition-colors truncate`}>
                            {sub.name}
                          </div>
                          <div className="text-[11px] text-slate-300/80 mt-0.5">
                            {sub.materials_count} Berkas • {sub.explanations_count} Bab Pembahasan • {sub.questions_count} Soal CBT
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className={`font-mono text-[10px] px-2 py-1 rounded border ${meta.bg} ${meta.color} ${meta.border} group-hover:scale-105 transition-transform`}>
                            {sub.code || sub.slug.toUpperCase()}
                          </span>
                          <ArrowUpRight size={14} className={`opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all ${meta.color}`} />
                        </div>
                      </Link>
                    </GlareHover>
                  );
                })}
              </div>

              <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-[11px]">
                <span className="text-slate-300">
                  Total {activeSubjects.length || 8} Mata Kuliah Aktif
                </span>
                <button
                  onClick={() => scrollToSemester(1)}
                  className="font-medium text-slate-200 hover:text-white transition-colors"
                >
                  Lihat Semua →
                </button>
              </div>
            </SpotlightCard>
          </div>
        </div>

        {/* 2. Metric Statistics Ribbon with Spotlight Proximity + Odometer Counter */}
        <div className="animate-fade-in-up [animation-delay:180ms] mt-12 pt-8 border-t border-white/10 grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          <SpotlightCard
            spotlightColor="#34d399"
            intensity={0.14}
            spotlightSize={200}
            borderGlow={0.6}
            proximity={75}
            className="group cursor-pointer p-4 sm:p-5 rounded-2xl transition-transform duration-300 hover:-translate-y-1.5 flex flex-col justify-between backdrop-blur-md"
          >
            <div>
              <div className="font-serif text-3xl sm:text-5xl font-normal text-slate-100 group-hover:scale-105 group-hover:text-emerald-400 transition-all duration-300 origin-left">
                <Counter value={4} intro duration={0.75} textColor="currentColor" />
              </div>
              <div className="text-xs text-slate-300 mt-1.5 font-sans group-hover:text-slate-100 transition-colors">
                Semester Terstruktur (D3 TI)
              </div>
            </div>
            <div className="w-0 group-hover:w-full h-0.5 bg-emerald-400 mt-3 transition-all duration-500 rounded-full" />
          </SpotlightCard>

          <SpotlightCard
            spotlightColor="#22d3ee"
            intensity={0.14}
            spotlightSize={200}
            borderGlow={0.6}
            proximity={75}
            className="group cursor-pointer p-4 sm:p-5 rounded-2xl transition-transform duration-300 hover:-translate-y-1.5 flex flex-col justify-between backdrop-blur-md"
          >
            <div>
              <div className="font-serif text-3xl sm:text-5xl font-normal text-slate-100 transition-all duration-300 group-hover:scale-105 group-hover:text-cyan-400 origin-left">
                <Counter value={activeSubjects.length || 8} intro duration={0.85} textColor="currentColor" />
              </div>
              <div className="text-xs text-slate-300 mt-1.5 font-sans group-hover:text-slate-100 transition-colors">
                Mata Kuliah Aktif (UTS + UAS)
              </div>
            </div>
            <div className="w-0 group-hover:w-full h-0.5 bg-cyan-400 mt-3 transition-all duration-500 rounded-full" />
          </SpotlightCard>

          <SpotlightCard
            spotlightColor="#a78bfa"
            intensity={0.14}
            spotlightSize={200}
            borderGlow={0.6}
            proximity={75}
            className="group cursor-pointer p-4 sm:p-5 rounded-2xl transition-transform duration-300 hover:-translate-y-1.5 flex flex-col justify-between backdrop-blur-md"
          >
            <div>
              <div className="font-serif text-3xl sm:text-5xl font-normal text-slate-100 transition-all duration-300 group-hover:scale-105 group-hover:text-violet-400 origin-left">
                <Counter value={totalQuestions} suffix="+" intro duration={0.95} textColor="currentColor" />
              </div>
              <div className="text-xs text-slate-300 mt-1.5 font-sans group-hover:text-slate-100 transition-colors">
                Bank Soal CBT Terstandarisasi
              </div>
            </div>
            <div className="w-0 group-hover:w-full h-0.5 bg-violet-400 mt-3 transition-all duration-500 rounded-full" />
          </SpotlightCard>

          <SpotlightCard
            spotlightColor="#fbbf24"
            intensity={0.14}
            spotlightSize={200}
            borderGlow={0.6}
            proximity={75}
            className="group cursor-pointer p-4 sm:p-5 rounded-2xl transition-transform duration-300 hover:-translate-y-1.5 flex flex-col justify-between backdrop-blur-md"
          >
            <div>
              <div className="font-serif text-3xl sm:text-5xl font-normal text-slate-100 transition-all duration-300 group-hover:scale-105 group-hover:text-amber-400 origin-left">
                <Counter value={totalMaterials} suffix="+" intro duration={1.05} textColor="currentColor" />
              </div>
              <div className="text-xs text-slate-300 mt-1.5 font-sans group-hover:text-slate-100 transition-colors">
                Berkas Modul PDF & PPT
              </div>
            </div>
            <div className="w-0 group-hover:w-full h-0.5 bg-amber-400 mt-3 transition-all duration-500 rounded-full" />
          </SpotlightCard>
        </div>
        </section>
      </BorderGlow>

      {/* 3. Universal Interactive Tools */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 py-3 rounded-2xl bg-[#080c14]/65 border border-white/10 backdrop-blur-md">
          <div className="flex items-center gap-2">
            <Terminal size={17} className="text-cyan-400" />
            <h2 className="text-sm sm:text-base font-bold text-slate-100 uppercase tracking-wider font-mono">
              Universal Interactive Tools
            </h2>
          </div>
          <span className="text-[11px] font-mono text-slate-300">Akses Langsung Tanpa Masuk Mata Kuliah</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <SpotlightCard
            spotlightColor="#34d399"
            intensity={0.18}
            spotlightSize={300}
            borderGlow={0.85}
            proximity={100}
            className="group rounded-2xl transition-transform duration-300 hover:-translate-y-1.5 backdrop-blur-md"
            style={
              {
                '--spotlight-card-surface': 'rgba(8, 12, 20, 0.45)',
                '--spotlight-card-border': 'rgba(16, 185, 129, 0.28)'
              } as React.CSSProperties
            }
          >
            <Link to="/tools/php" className="block p-6 h-full">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div className="w-11 h-11 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 group-hover:scale-110 group-hover:ring-4 group-hover:ring-emerald-500/20 group-hover:border-emerald-400 transition-all duration-300">
                  <Code2 size={22} />
                </div>
                <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 group-hover:border-emerald-400/50 transition-colors">
                  PHP Runner
                </span>
              </div>
              <h3 className="text-base font-bold text-slate-100 group-hover:text-emerald-400 transition-colors">
                PHP Training & Interactive Playground
              </h3>
              <p className="text-xs text-slate-300/90 mt-1.5 leading-relaxed">
                Jalankan dan uji coba script PHP langsung di browser. Mendukung modul logika algoritma, percabangan, perulangan, dan manipulasi data.
              </p>
              <div className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                <span>Buka Editor PHP</span>
                <ChevronRight size={14} className="group-hover:translate-x-2 transition-transform duration-300" />
              </div>
            </Link>
          </SpotlightCard>

          <SpotlightCard
            spotlightColor="#22d3ee"
            intensity={0.18}
            spotlightSize={300}
            borderGlow={0.85}
            proximity={100}
            className="group rounded-2xl transition-transform duration-300 hover:-translate-y-1.5 backdrop-blur-md"
            style={
              {
                '--spotlight-card-surface': 'rgba(8, 12, 20, 0.45)',
                '--spotlight-card-border': 'rgba(6, 182, 212, 0.28)'
              } as React.CSSProperties
            }
          >
            <Link to="/tools/sql" className="block p-6 h-full">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div className="w-11 h-11 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 group-hover:scale-110 group-hover:ring-4 group-hover:ring-cyan-500/20 group-hover:border-cyan-400 transition-all duration-300">
                  <Database size={22} />
                </div>
                <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 group-hover:border-cyan-400/50 transition-colors">
                  SQLite Engine
                </span>
              </div>
              <h3 className="text-base font-bold text-slate-100 group-hover:text-cyan-400 transition-colors">
                SQL Database Sandbox & Skema Restoran
              </h3>
              <p className="text-xs text-slate-300/90 mt-1.5 leading-relaxed">
                Eksekusi query DDL, DML, DQL (SELECT, JOIN, GROUP BY) secara langsung pada model skema database restoran terstandarisasi.
              </p>
              <div className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-cyan-400">
                <span>Buka SQL Sandbox</span>
                <ChevronRight size={14} className="group-hover:translate-x-2 transition-transform duration-300" />
              </div>
            </Link>
          </SpotlightCard>
        </div>
      </section>

      {/* 4. Floating Sticky Semester Dock — BorderGlow + Liquid GooeyNav with Scroll-Spy */}
      <div className="sticky top-[78px] z-30 flex justify-center pointer-events-none">
        <BorderGlow
          backgroundColor="rgba(8, 12, 20, 0.78)"
          borderRadius={999}
          colors={['#34d399', '#22d3ee', '#a78bfa']}
          glowColor="165 85 65"
          glowIntensity={0.8}
          glowRadius={26}
          edgeSensitivity={15}
          coneSpread={34}
          fillOpacity={0.3}
          className="pointer-events-auto max-w-full backdrop-blur-xl shadow-2xl"
        >
          <div className="px-3 sm:px-4 py-1.5 flex items-center justify-center flex-wrap sm:flex-nowrap gap-3 overflow-visible">
            <div className="hidden md:flex items-center gap-2 pl-2 pr-3 border-r border-white/10 text-xs font-mono text-slate-300 font-semibold shrink-0">
              <Layers size={14} className="text-emerald-400" />
              <span>Semester</span>
            </div>

            <GooeyNav
              items={semesterNavItems}
              activeIndex={activeSemesterIdx}
              onChange={(idx) => scrollToSemester(idx + 1)}
              theme="dark"
              size="sm"
              frame={false}
              color="#10b981"
              activeTextColor="#03130d"
              colors={['#34d399', '#22d3ee', '#a78bfa']}
              animationTime={550}
              particleCount={12}
              gooeyness={0.85}
              hoverEffect
            />
          </div>
        </BorderGlow>
      </div>

      {/* 5. Multi-Semester Dynamic Sections */}
      <div className="space-y-20">
        {SEMESTER_META.map(sem => {
          const preUtsSubjects = subjects.filter(
            s => (s.semester || 1) === sem.semester && (s.section || 'pre-uts') === 'pre-uts'
          );
          const postUtsSubjects = subjects.filter(
            s => (s.semester || 1) === sem.semester && s.section === 'post-uts'
          );

          return (
            <section
              key={sem.semester}
              id={`semester-${sem.semester}`}
              className="scroll-mt-32 space-y-8 border-t border-white/10 pt-10 first:border-t-0 first:pt-0"
            >
              {/* Semester Header — Frosted container for crisp readability over ASCII art */}
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 p-5 rounded-2xl bg-[#080c14]/65 border border-white/10 backdrop-blur-md">
                <div>
                  <div className="inline-flex items-center gap-2 text-xs font-mono text-slate-300 uppercase tracking-wider mb-1">
                    <Calendar size={13} />
                    <span>D3 Teknik Informatika • Tingkat {Math.ceil(sem.semester / 2)}</span>
                  </div>
                  <h2 className="font-serif text-3xl sm:text-4xl font-normal tracking-tight text-slate-100">
                    {sem.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl">
                    {sem.description}
                  </p>
                </div>

                <div className="flex items-center gap-2 text-xs font-mono shrink-0">
                  <span className="px-3 py-1 rounded-full bg-white/[0.06] border border-white/10 text-slate-200">
                    Pre-UTS & Post-UTS
                  </span>
                </div>
              </div>

              {/* Sub-Section A: Pre-UTS */}
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-[#080c14]/65 border border-white/10 border-l-4 border-l-emerald-400/80 backdrop-blur-md">
                  <div>
                    <h3 className="text-sm sm:text-base font-bold text-slate-100 flex flex-wrap items-center gap-2">
                      <span>{sem.title} — Pre-UTS</span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/10 text-slate-200 border border-white/15">
                        {preUtsSubjects.length} Mata Kuliah
                      </span>
                    </h3>
                    <p className="text-xs text-slate-300 mt-0.5">{sem.preDesc}</p>
                  </div>

                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => openAddSubjectModal(sem.semester, 'pre-uts')}
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/35 text-xs font-semibold transition-all shrink-0"
                    >
                      <Plus size={14} />
                      <span>Tambah Mata Kuliah</span>
                    </button>
                  )}
                </div>

                {preUtsSubjects.length === 0 ? (
                  <div className="p-8 text-center rounded-2xl border border-dashed border-white/15 bg-[#080c14]/45 backdrop-blur-md text-xs text-slate-400">
                    Belum ada mata kuliah pada {sem.title} Pre-UTS.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {preUtsSubjects.map(sub => renderSubjectCard(sub, 'Pre-UTS'))}
                  </div>
                )}
              </div>

              {/* Sub-Section B: Post-UTS */}
              <div className="space-y-4 pt-2">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-[#080c14]/65 border border-white/10 border-l-4 border-l-indigo-400/80 backdrop-blur-md">
                  <div>
                    <h3 className="text-sm sm:text-base font-bold text-slate-100 flex flex-wrap items-center gap-2">
                      <span>{sem.title} — Post-UTS</span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                        {postUtsSubjects.length} Mata Kuliah
                      </span>
                    </h3>
                    <p className="text-xs text-slate-300 mt-0.5">{sem.postDesc}</p>
                  </div>

                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => openAddSubjectModal(sem.semester, 'post-uts')}
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-300 border border-indigo-500/35 text-xs font-semibold transition-all shrink-0"
                    >
                      <Plus size={14} />
                      <span>Tambah Mata Kuliah</span>
                    </button>
                  )}
                </div>

                {postUtsSubjects.length === 0 ? (
                  <div className="p-8 text-center rounded-2xl border border-dashed border-white/15 bg-[#080c14]/45 backdrop-blur-md text-xs text-slate-400">
                    Belum ada mata kuliah pada {sem.title} Post-UTS.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {postUtsSubjects.map(sub => renderSubjectCard(sub, 'Post-UTS'))}
                  </div>
                )}
              </div>
            </section>
          );
        })}
      </div>

      {/* Info Modal / Notice Popup for Coming-Soon Subjects */}
      {activeNotice && (
        <div
          onClick={() => setActiveNotice(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-md w-full bg-slate-950/90 border border-white/15 rounded-2xl p-6 shadow-2xl space-y-4 backdrop-blur-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2 text-indigo-400 font-semibold text-xs font-mono uppercase tracking-wider">
                <Compass size={15} />
                <span>Status Kurikulum {activeNotice.period}</span>
              </div>
              <button
                onClick={() => setActiveNotice(null)}
                className="p-1 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
                aria-label="Tutup"
              >
                <X size={16} />
              </button>
            </div>

            <div>
              <h3 className="text-lg font-bold text-slate-100">{activeNotice.title}</h3>
              <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                Materi perkuliahan, rangkuman bab, dan bank soal untuk seksi <strong>{activeNotice.period}</strong> pada mata kuliah ini sedang dalam proses sinkronisasi dan digitalisasi bersama tim kurikulum dosen.
              </p>
              <div className="mt-3 p-3 rounded-xl bg-white/[0.03] border border-white/5 text-[11px] text-slate-400 flex items-start gap-2">
                <Info size={14} className="shrink-0 mt-0.5 text-slate-300" />
                <span>Untuk saat ini, Anda dapat memanfaatkan seluruh materi aktif <strong>Pre-UTS Semester 1</strong> yang sudah lengkap dengan modul dan kuis CBT.</span>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setActiveNotice(null)}
                className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-slate-200 text-xs font-semibold transition-colors"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Admin Add / Edit Subject Modal */}
      {subjectModalState.isOpen && (
        <SubjectFormModal
          key={subjectModalState.editing ? subjectModalState.editing.id : `new-${subjectModalState.semester}-${subjectModalState.section}`}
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
