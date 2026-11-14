import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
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
  ArrowUpRight
} from 'lucide-react';
import type { Subject } from '../types';
import { getSubjectMeta } from '../components/SubjectBadge';
import { SEMESTERS_CONFIG } from '../data/semestersData';

const AnimatedCounter: React.FC<{ end: number; duration?: number; suffix?: string }> = ({
  end,
  duration = 1300,
  suffix = ''
}) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTimestamp: number | null = null;
    let frameId: number;

    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      // easeOutExpo for fast initial count up then smooth settle
      const ease = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      setCount(Math.floor(ease * end));

      if (progress < 1) {
        frameId = requestAnimationFrame(step);
      } else {
        setCount(end);
      }
    };

    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [end, duration]);

  return <span>{count}{suffix}</span>;
};

interface HomePageProps {
  subjects: Subject[];
}

export const HomePage: React.FC<HomePageProps> = ({ subjects }) => {
  const [activeNotice, setActiveNotice] = useState<{ title: string; period: string } | null>(null);

  const totalMaterials = subjects.reduce((sum, s) => sum + (s.materials_count || 0), 0) || 95;

  const scrollToSemester = (semesterNumber: number) => {
    const el = document.getElementById(`semester-${semesterNumber}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="space-y-16 py-4">
      {/* 1. Editorial Hero Section with Aurora & Fluted Light Beams */}
      <section className="relative overflow-hidden rounded-3xl border border-white/15 dark:border-white/15 light:border-slate-200/90 bg-slate-900/35 dark:bg-slate-900/35 light:bg-white/65 p-8 sm:p-12 lg:p-14 shadow-2xl backdrop-blur-2xl">
        
        {/* Dedicated Internal Spotlight Beams & Aurora Glows (Northline Style) */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden -z-10" aria-hidden="true">
          <div className="absolute -top-32 left-1/4 w-[550px] h-[380px] bg-cyan-500/25 dark:bg-cyan-500/25 light:bg-sky-400/35 rounded-full blur-[90px]" />
          <div className="absolute -bottom-24 right-1/4 w-[500px] h-[340px] bg-indigo-500/20 dark:bg-indigo-500/20 light:bg-indigo-400/25 rounded-full blur-[85px]" />
          <div className="fluted-glass-overlay opacity-80" />
          <div className="square-grid-overlay opacity-60" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          
          {/* Left Hero Column */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-mono tracking-wider uppercase bg-white/5 dark:bg-white/5 light:bg-slate-100 text-slate-300 dark:text-slate-300 light:text-slate-600 border border-white/10 dark:border-white/10 light:border-slate-200">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <span>D3 Teknik Informatika • Kurikulum 1–4 (UTS + UAS)</span>
            </div>

            <h1 className="font-serif text-4xl sm:text-6xl lg:text-7xl font-normal tracking-tight text-slate-100 dark:text-slate-100 light:text-slate-900 leading-[1.04]">
              Master your computer science craft, semester by semester.
            </h1>

            <p className="text-xs sm:text-sm text-slate-400 dark:text-slate-400 light:text-slate-600 max-w-xl leading-relaxed">
              Platform pembelajaran komprehensif mahasiswa Teknik Informatika. Disusun terstruktur dari fase Pre-UTS hingga Post-UTS, dilengkapi modul bahan kuliah resmi, bank soal CBT, dan live code sandbox langsung di peramban.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={() => scrollToSemester(1)}
                className="flex items-center gap-2 px-6 py-3 rounded-full bg-[#fdfbf7] dark:bg-[#fdfbf7] light:bg-[#0f172a] text-[#0f172a] dark:text-[#0f172a] light:text-[#ffffff] font-semibold text-xs sm:text-sm transition-all shadow-xl hover:opacity-95 active:scale-95 group"
              >
                <span>Mulai Belajar Semester 1</span>
                <ArrowUpRight size={16} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </button>

              <Link
                to="/tools/sql"
                className="flex items-center gap-2 px-5 py-3 rounded-full bg-white/5 dark:bg-white/5 light:bg-slate-100 hover:bg-white/10 dark:hover:bg-white/10 light:hover:bg-slate-200 border border-white/15 dark:border-white/15 light:border-slate-300 text-slate-200 dark:text-slate-200 light:text-slate-800 text-xs sm:text-sm font-medium transition-all"
              >
                <Database size={15} className="text-cyan-400" />
                <span>Buka SQL Sandbox</span>
              </Link>
            </div>

            <div className="pt-6 flex flex-wrap items-center gap-6 text-[11px] font-mono text-slate-400 dark:text-slate-400 light:text-slate-500 border-t border-white/10 dark:border-white/10 light:border-slate-200">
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

          {/* Right Hero Column: Floating Frosted Card with Shine Animation (Tidewell style) */}
          <div className="lg:col-span-5">
            <div className="relative rounded-2xl p-6 bg-slate-900/50 dark:bg-slate-900/50 light:bg-white/95 border border-white/15 dark:border-white/15 light:border-slate-200 shadow-2xl backdrop-blur-2xl">
              <div className="flex items-center justify-between font-mono text-[11px] tracking-wider uppercase pb-3 border-b border-white/10 dark:border-white/10 light:border-slate-100">
                <span className="text-slate-300 dark:text-slate-300 light:text-slate-700 font-semibold">
                  Mata Kuliah Utama Semester 1
                </span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  Pre-UTS Aktif
                </span>
              </div>

              {/* Highlight Items with Reflective Light Shine and Card Lift (Image 2) */}
              <div className="space-y-2.5 mt-4">
                <Link
                  to="/subject/alpro"
                  className="relative overflow-hidden group flex items-center justify-between p-3.5 rounded-xl bg-white/[0.04] dark:bg-white/[0.04] light:bg-slate-50 border border-white/10 dark:border-white/10 light:border-slate-200 hover:border-emerald-500/50 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 before:absolute before:inset-0 before:-translate-x-full hover:before:translate-x-full before:bg-gradient-to-r before:from-transparent before:via-white/20 dark:before:via-white/20 light:before:via-slate-900/10 before:to-transparent before:transition-transform before:duration-700 before:pointer-events-none"
                >
                  <div>
                    <div className="text-xs font-semibold text-slate-200 dark:text-slate-200 light:text-slate-900 group-hover:text-emerald-400 transition-colors">
                      Algoritma dan Pemrograman
                    </div>
                    <div className="text-[11px] text-slate-400 dark:text-slate-400 light:text-slate-500 mt-0.5">
                      11 Berkas • 7 Bab Pembahasan • 40 Soal CBT
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] px-2 py-1 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 group-hover:scale-105 transition-transform">
                      TI101
                    </span>
                    <ArrowUpRight size={14} className="opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all text-emerald-400" />
                  </div>
                </Link>

                <Link
                  to="/subject/basdat"
                  className="relative overflow-hidden group flex items-center justify-between p-3.5 rounded-xl bg-white/[0.04] dark:bg-white/[0.04] light:bg-slate-50 border border-white/10 dark:border-white/10 light:border-slate-200 hover:border-cyan-500/50 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 before:absolute before:inset-0 before:-translate-x-full hover:before:translate-x-full before:bg-gradient-to-r before:from-transparent before:via-white/20 dark:before:via-white/20 light:before:via-slate-900/10 before:to-transparent before:transition-transform before:duration-700 before:pointer-events-none"
                >
                  <div>
                    <div className="text-xs font-semibold text-slate-200 dark:text-slate-200 light:text-slate-900 group-hover:text-cyan-400 transition-colors">
                      Basis Data & SQL
                    </div>
                    <div className="text-[11px] text-slate-400 dark:text-slate-400 light:text-slate-500 mt-0.5">
                      16 Berkas • 5 Bab Pembahasan • 30 Soal CBT
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] px-2 py-1 rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 group-hover:scale-105 transition-transform">
                      TI102
                    </span>
                    <ArrowUpRight size={14} className="opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all text-cyan-400" />
                  </div>
                </Link>

                <Link
                  to="/subject/matdas"
                  className="relative overflow-hidden group flex items-center justify-between p-3.5 rounded-xl bg-white/[0.04] dark:bg-white/[0.04] light:bg-slate-50 border border-white/10 dark:border-white/10 light:border-slate-200 hover:border-indigo-500/50 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 before:absolute before:inset-0 before:-translate-x-full hover:before:translate-x-full before:bg-gradient-to-r before:from-transparent before:via-white/20 dark:before:via-white/20 light:before:via-slate-900/10 before:to-transparent before:transition-transform before:duration-700 before:pointer-events-none"
                >
                  <div>
                    <div className="text-xs font-semibold text-slate-200 dark:text-slate-200 light:text-slate-900 group-hover:text-indigo-400 transition-colors">
                      Matematika Dasar TI
                    </div>
                    <div className="text-[11px] text-slate-400 dark:text-slate-400 light:text-slate-500 mt-0.5">
                      19 Berkas • 9 Bab (Bab 9 Soal Revisi) • 35 Soal CBT
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] px-2 py-1 rounded bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 group-hover:scale-105 transition-transform">
                      TI108
                    </span>
                    <ArrowUpRight size={14} className="opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all text-indigo-400" />
                  </div>
                </Link>
              </div>

              <div className="mt-4 pt-3 border-t border-white/10 dark:border-white/10 light:border-slate-100 flex items-center justify-between text-[11px]">
                <span className="text-slate-400 dark:text-slate-400 light:text-slate-500">
                  Total 8 Mata Kuliah Aktif
                </span>
                <button
                  onClick={() => scrollToSemester(1)}
                  className="font-medium text-slate-300 dark:text-slate-300 light:text-slate-700 hover:text-white dark:hover:text-white light:hover:text-slate-900 transition-colors"
                >
                  Lihat Semua →
                </button>
              </div>
            </div>
          </div>

        </div>

        {/* 2. Metric Statistics Ribbon with Interactive Highlight Animations (Image 1 & 3) */}
        <div className="mt-12 pt-8 border-t border-white/10 dark:border-white/10 light:border-slate-200 grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          <div className="group cursor-pointer p-4 sm:p-5 rounded-2xl hover:bg-white/[0.04] dark:hover:bg-white/[0.04] light:hover:bg-slate-100/90 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lg border border-transparent hover:border-white/10 dark:hover:border-white/10 light:hover:border-slate-200 flex flex-col justify-between">
            <div>
              <div className="font-serif text-3xl sm:text-5xl font-normal text-slate-100 dark:text-slate-100 light:text-slate-900 group-hover:scale-105 group-hover:text-emerald-500 dark:group-hover:text-emerald-400 transition-all duration-300 origin-left">
                <AnimatedCounter end={4} />
              </div>
              <div className="text-xs text-slate-400 dark:text-slate-400 light:text-slate-600 mt-1.5 font-sans group-hover:text-slate-200 dark:group-hover:text-slate-200 light:group-hover:text-slate-900 transition-colors">
                Semester Terstruktur (D3 TI)
              </div>
            </div>
            <div className="w-0 group-hover:w-full h-0.5 bg-emerald-500 dark:bg-emerald-400 mt-3 transition-all duration-500 rounded-full" />
          </div>

          <div className="group cursor-pointer p-4 sm:p-5 rounded-2xl hover:bg-white/[0.04] dark:hover:bg-white/[0.04] light:hover:bg-slate-100/90 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lg border border-transparent hover:border-white/10 dark:hover:border-white/10 light:hover:border-slate-200 flex flex-col justify-between">
            <div>
              <div className="font-serif text-3xl sm:text-5xl font-normal text-slate-100 dark:text-slate-100 light:text-slate-900 font-normal transition-all duration-300 group-hover:scale-105 group-hover:text-emerald-500 dark:group-hover:text-emerald-400 origin-left">
                <AnimatedCounter end={8} />
              </div>
              <div className="text-xs text-slate-400 dark:text-slate-400 light:text-slate-600 mt-1.5 font-sans group-hover:text-slate-200 dark:group-hover:text-slate-200 light:group-hover:text-slate-900 transition-colors">
                Mata Kuliah Lengkap (UTS + UAS)
              </div>
            </div>
            <div className="w-0 group-hover:w-full h-0.5 bg-emerald-500 dark:bg-emerald-400 mt-3 transition-all duration-500 rounded-full" />
          </div>

          <div className="group cursor-pointer p-4 sm:p-5 rounded-2xl hover:bg-white/[0.04] dark:hover:bg-white/[0.04] light:hover:bg-slate-100/90 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lg border border-transparent hover:border-white/10 dark:hover:border-white/10 light:hover:border-slate-200 flex flex-col justify-between">
            <div>
              <div className="font-serif text-3xl sm:text-5xl font-normal text-slate-100 dark:text-slate-100 light:text-slate-900 font-normal transition-all duration-300 group-hover:scale-105 group-hover:text-emerald-500 dark:group-hover:text-emerald-400 origin-left">
                <AnimatedCounter end={270} suffix="+" />
              </div>
              <div className="text-xs text-slate-400 dark:text-slate-400 light:text-slate-600 mt-1.5 font-sans group-hover:text-slate-200 dark:group-hover:text-slate-200 light:group-hover:text-slate-900 transition-colors">
                Bank Soal CBT Terstandarisasi
              </div>
            </div>
            <div className="w-0 group-hover:w-full h-0.5 bg-emerald-500 dark:bg-emerald-400 mt-3 transition-all duration-500 rounded-full" />
          </div>

          <div className="group cursor-pointer p-4 sm:p-5 rounded-2xl hover:bg-white/[0.04] dark:hover:bg-white/[0.04] light:hover:bg-slate-100/90 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lg border border-transparent hover:border-white/10 dark:hover:border-white/10 light:hover:border-slate-200 flex flex-col justify-between">
            <div>
              <div className="font-serif text-3xl sm:text-5xl font-normal text-slate-100 dark:text-slate-100 light:text-slate-900 font-normal transition-all duration-300 group-hover:scale-105 group-hover:text-emerald-500 dark:group-hover:text-emerald-400 origin-left">
                <AnimatedCounter end={totalMaterials} suffix="+" />
              </div>
              <div className="text-xs text-slate-400 dark:text-slate-400 light:text-slate-600 mt-1.5 font-sans group-hover:text-slate-200 dark:group-hover:text-slate-200 light:group-hover:text-slate-900 transition-colors">
                Berkas Modul PDF & PPT
              </div>
            </div>
            <div className="w-0 group-hover:w-full h-0.5 bg-emerald-500 dark:bg-emerald-400 mt-3 transition-all duration-500 rounded-full" />
          </div>
        </div>
      </section>

      {/* 3. Universal Interactive Tools with Hover Highlight Animations (Image 3) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Terminal size={17} className="text-cyan-400" />
            <h2 className="text-sm sm:text-base font-bold text-slate-100 dark:text-slate-100 light:text-slate-900 uppercase tracking-wider font-mono">
              Universal Interactive Tools
            </h2>
          </div>
          <span className="text-[11px] font-mono text-slate-500">Akses Langsung Tanpa Masuk Mata Kuliah</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* PHP Training Card with Shimmer Reflection */}
          <Link
            to="/tools/php"
            className="group relative overflow-hidden rounded-2xl border border-white/10 dark:border-white/10 light:border-slate-200 bg-[#0e1422]/60 dark:bg-[#0e1422]/60 light:bg-white p-6 transition-all duration-300 hover:border-emerald-500/50 hover:shadow-2xl hover:-translate-y-1.5 backdrop-blur-xl before:absolute before:inset-0 before:-translate-x-full hover:before:translate-x-full before:bg-gradient-to-r before:from-transparent before:via-white/20 dark:before:via-white/20 light:before:via-slate-900/10 before:to-transparent before:transition-transform before:duration-1000 before:pointer-events-none shadow-sm"
          >
            <div className="flex items-start justify-between gap-4 mb-4">
              <div className="w-11 h-11 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 group-hover:scale-110 group-hover:ring-4 group-hover:ring-emerald-500/20 group-hover:border-emerald-400 transition-all duration-300">
                <Code2 size={22} />
              </div>
              <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 group-hover:border-emerald-400/50 transition-colors">
                PHP Runner
              </span>
            </div>
            <h3 className="text-base font-bold text-slate-100 dark:text-slate-100 light:text-slate-900 group-hover:text-emerald-400 transition-colors">
              PHP Training & Interactive Playground
            </h3>
            <p className="text-xs text-slate-400 dark:text-slate-400 light:text-slate-600 mt-1.5 leading-relaxed">
              Jalankan dan uji coba script PHP langsung di browser. Mendukung modul logika algoritma, percabangan, perulangan, dan manipulasi data.
            </p>
            <div className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
              <span>Buka Editor PHP</span>
              <ChevronRight size={14} className="group-hover:translate-x-2 transition-transform duration-300" />
            </div>
          </Link>

          {/* SQL Sandbox Card with Shimmer Reflection */}
          <Link
            to="/tools/sql"
            className="group relative overflow-hidden rounded-2xl border border-white/10 dark:border-white/10 light:border-slate-200 bg-[#0e1422]/60 dark:bg-[#0e1422]/60 light:bg-white p-6 transition-all duration-300 hover:border-cyan-500/50 hover:shadow-2xl hover:-translate-y-1.5 backdrop-blur-xl before:absolute before:inset-0 before:-translate-x-full hover:before:translate-x-full before:bg-gradient-to-r before:from-transparent before:via-white/20 dark:before:via-white/20 light:before:via-slate-900/10 before:to-transparent before:transition-transform before:duration-1000 before:pointer-events-none shadow-sm"
          >
            <div className="flex items-start justify-between gap-4 mb-4">
              <div className="w-11 h-11 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 group-hover:scale-110 group-hover:ring-4 group-hover:ring-cyan-500/20 group-hover:border-cyan-400 transition-all duration-300">
                <Database size={22} />
              </div>
              <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 group-hover:border-cyan-400/50 transition-colors">
                SQLite Engine
              </span>
            </div>
            <h3 className="text-base font-bold text-slate-100 dark:text-slate-100 light:text-slate-900 group-hover:text-cyan-400 transition-colors">
              SQL Database Sandbox & Skema Restoran
            </h3>
            <p className="text-xs text-slate-400 dark:text-slate-400 light:text-slate-600 mt-1.5 leading-relaxed">
              Eksekusi query DDL, DML, DQL (SELECT, JOIN, GROUP BY) secara langsung pada model skema database restoran terstandarisasi.
            </p>
            <div className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-cyan-400">
              <span>Buka SQL Sandbox</span>
              <ChevronRight size={14} className="group-hover:translate-x-2 transition-transform duration-300" />
            </div>
          </Link>
        </div>
      </section>

      {/* 4. Sticky Quick Jump Anchor Bar (High Contrast in Both Themes, Image 2) */}
      <div className="sticky top-20 z-30 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 py-3 bg-[#030712]/90 dark:bg-[#030712]/90 light:bg-white/95 backdrop-blur-md border-y border-white/10 dark:border-white/10 light:border-slate-200 flex items-center justify-between gap-3 overflow-x-auto transition-colors">
        <div className="flex items-center gap-2 text-xs font-mono text-slate-400 dark:text-slate-400 light:text-slate-700 font-semibold shrink-0">
          <Layers size={14} className="text-slate-300 dark:text-slate-300 light:text-slate-800" />
          <span className="hidden sm:inline">Navigasi Semester:</span>
        </div>

        <div className="flex items-center gap-2.5">
          {SEMESTERS_CONFIG.map(sem => (
            <button
              key={sem.semester}
              onClick={() => scrollToSemester(sem.semester)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full border text-xs font-semibold whitespace-nowrap transition-all active:scale-95 shadow-sm hover:shadow-md ${
                sem.semester === 1
                  ? 'bg-emerald-50 dark:bg-white/[0.08] light:bg-emerald-50/90 text-emerald-950 dark:text-slate-100 light:text-emerald-950 border-emerald-300 dark:border-emerald-500/30 font-bold'
                  : 'bg-white dark:bg-white/[0.05] light:bg-white text-slate-900 dark:text-slate-200 light:text-slate-900 border-slate-300 dark:border-white/10 hover:border-slate-400 dark:hover:border-white/25'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${sem.semester === 1 ? 'bg-emerald-500' : 'bg-slate-400 dark:bg-slate-500'}`} />
              <span>{sem.title}</span>
              {sem.semester === 1 && (
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-200 dark:bg-emerald-500/20 text-emerald-950 dark:text-emerald-300 font-bold">Aktif</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* 5. Multi-Semester Long Scroll Sections */}
      <div className="space-y-20">
        {SEMESTERS_CONFIG.map(sem => {
          const isSemester1 = sem.semester === 1;

          return (
            <section
              key={sem.semester}
              id={`semester-${sem.semester}`}
              className="scroll-mt-32 space-y-10 border-t border-white/10 dark:border-white/10 light:border-slate-200 pt-10 first:border-t-0 first:pt-0"
            >
              {/* Semester Header */}
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-white/10 dark:border-white/10 light:border-slate-200 pb-4">
                <div>
                  <div className="inline-flex items-center gap-2 text-xs font-mono text-slate-400 dark:text-slate-400 light:text-slate-500 uppercase tracking-wider mb-1">
                    <Calendar size={13} />
                    <span>D3 Teknik Informatika • Tingkat {Math.ceil(sem.semester / 2)}</span>
                  </div>
                  <h2 className="font-serif text-3xl sm:text-4xl font-normal tracking-tight text-slate-100 dark:text-slate-100 light:text-slate-900">
                    {sem.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-400 dark:text-slate-400 light:text-slate-600 mt-1 max-w-2xl">
                    {sem.description}
                  </p>
                </div>

                <div className="flex items-center gap-2 text-xs font-mono">
                  <span className="px-3 py-1 rounded-full bg-white/[0.04] dark:bg-white/[0.04] light:bg-slate-100 border border-white/10 dark:border-white/10 light:border-slate-200 text-slate-300 dark:text-slate-300 light:text-slate-700">
                    Pre-UTS & Post-UTS
                  </span>
                </div>
              </div>

              {/* Sub-Section A: Pre-UTS */}
              <div className="space-y-4">
                <div className="flex items-center justify-between border-l-2 border-slate-400 dark:border-slate-400 light:border-slate-600 pl-3 py-0.5">
                  <div>
                    <h3 className="text-sm sm:text-base font-bold text-slate-100 dark:text-slate-100 light:text-slate-900 flex items-center gap-2">
                      <span>{sem.title} — {sem.preUts.title}</span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/5 dark:bg-white/5 light:bg-slate-100 text-slate-300 dark:text-slate-300 light:text-slate-700 border border-white/10 dark:border-white/10 light:border-slate-200">
                        {isSemester1 ? '8 Mata Kuliah Aktif' : 'Kurikulum Terstandar'}
                      </span>
                    </h3>
                    <p className="text-xs text-slate-400 dark:text-slate-400 light:text-slate-500 mt-0.5">{sem.preUts.description}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {sem.preUts.items.map(item => {
                    if (isSemester1) {
                      const activeSub = subjects.find(s => s.slug === item.slug);
                      const meta = getSubjectMeta(item.slug);
                      const Icon = meta.icon;

                      return (
                        <Link
                          key={item.id}
                          to={`/subject/${item.slug}`}
                          className="relative overflow-hidden group flex flex-col justify-between p-5 rounded-2xl bg-[#0e1422]/50 dark:bg-[#0e1422]/50 light:bg-white border border-white/10 dark:border-white/10 light:border-slate-200 hover:border-slate-400 dark:hover:border-slate-400 light:hover:border-slate-400 hover:-translate-y-1 hover:shadow-2xl transition-all duration-300 backdrop-blur-xl before:absolute before:inset-0 before:-translate-x-full hover:before:translate-x-full before:bg-gradient-to-r before:from-transparent before:via-white/15 dark:before:via-white/15 light:before:via-slate-900/10 before:to-transparent before:transition-transform before:duration-700 before:pointer-events-none"
                        >
                          <div>
                            <div className="flex items-center justify-between mb-4">
                              <div className={`w-9 h-9 rounded-xl ${meta.bg} border ${meta.border} flex items-center justify-center ${meta.color} group-hover:scale-110 transition-transform`}>
                                <Icon size={18} />
                              </div>
                              <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-white/5 dark:bg-white/5 light:bg-slate-100 text-slate-300 dark:text-slate-300 light:text-slate-700 border border-white/10 dark:border-white/10 light:border-slate-200">
                                Pre-UTS
                              </span>
                            </div>

                            <h4 className="font-bold text-slate-100 dark:text-slate-100 light:text-slate-900 text-sm group-hover:text-emerald-400 dark:group-hover:text-emerald-400 light:group-hover:text-emerald-600 transition-colors">
                              {item.name}
                            </h4>
                            <p className="text-xs text-slate-400 dark:text-slate-400 light:text-slate-600 mt-1.5 line-clamp-2 leading-relaxed">
                              {activeSub?.description || item.description}
                            </p>
                          </div>

                          <div className="mt-5 pt-4 border-t border-white/5 dark:border-white/5 light:border-slate-100 flex items-center justify-between text-[11px] font-mono text-slate-400 dark:text-slate-400 light:text-slate-500">
                            <span className="flex items-center gap-1">
                              <Download size={11} /> {activeSub?.materials_count ?? 8} Berkas
                            </span>
                            <span className="flex items-center gap-1">
                              <BookOpen size={11} /> {activeSub?.explanations_count ?? 8} Bab
                            </span>
                            <span className="flex items-center gap-1">
                              <HelpCircle size={11} /> {activeSub?.questions_count ?? 30} Soal
                            </span>
                          </div>
                        </Link>
                      );
                    }

                    // Placeholder card for Semesters 2, 3, 4
                    return (
                      <div
                        key={item.id}
                        onClick={() => setActiveNotice({ title: item.name, period: 'Pre-UTS' })}
                        className="relative overflow-hidden group cursor-pointer flex flex-col justify-between p-5 rounded-2xl bg-white/[0.015] dark:bg-white/[0.015] light:bg-white/80 border border-white/10 dark:border-white/10 light:border-slate-200 hover:border-slate-300 dark:hover:border-slate-300 light:hover:border-slate-400 hover:-translate-y-1 hover:shadow-xl transition-all duration-300 backdrop-blur-md before:absolute before:inset-0 before:-translate-x-full hover:before:translate-x-full before:bg-gradient-to-r before:from-transparent before:via-white/10 dark:before:via-white/10 light:before:via-slate-900/10 before:to-transparent before:transition-transform before:duration-700 before:pointer-events-none"
                      >
                        <div>
                          <div className="flex items-center justify-between mb-3">
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-white/5 dark:bg-white/5 light:bg-slate-100 text-slate-400 dark:text-slate-400 light:text-slate-600 border border-white/10 dark:border-white/10 light:border-slate-200">
                              {item.code || 'D3 TI'}
                            </span>
                            <span className="text-[10px] font-mono text-slate-500">
                              Pre-UTS
                            </span>
                          </div>
                          <h4 className="font-semibold text-slate-200 dark:text-slate-200 light:text-slate-900 text-sm group-hover:text-slate-100 dark:group-hover:text-slate-100 light:group-hover:text-black transition-colors">
                            {item.name}
                          </h4>
                          <p className="text-xs text-slate-400 dark:text-slate-400 light:text-slate-600 mt-1.5 line-clamp-2 leading-relaxed">
                            {item.description}
                          </p>
                        </div>

                        <div className="mt-4 pt-3 border-t border-white/5 dark:border-white/5 light:border-slate-100 flex items-center justify-between text-[11px] font-mono text-slate-400 dark:text-slate-400 light:text-slate-500">
                          <span className="flex items-center gap-1">
                            <Clock size={11} /> {item.statusBadge || 'Segera Hadir'}
                          </span>
                          <span className="text-slate-400 group-hover:text-slate-200 dark:group-hover:text-slate-200 light:group-hover:text-slate-800">
                            Info →
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Sub-Section B: Post-UTS */}
              <div className="space-y-4 pt-4">
                <div className="flex items-center justify-between border-l-2 border-indigo-500 dark:border-indigo-500 light:border-indigo-600 pl-3 py-0.5">
                  <div>
                    <h3 className="text-sm sm:text-base font-bold text-slate-100 dark:text-slate-100 light:text-slate-900 flex items-center gap-2">
                      <span>{sem.title} — {sem.postUts.title}</span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-300 dark:text-indigo-300 light:text-indigo-700 border border-indigo-500/20">
                        {isSemester1 ? '8 Mata Kuliah Lanjutan (Persiapan UAS)' : 'Materi Akhir Semester'}
                      </span>
                    </h3>
                    <p className="text-xs text-slate-400 dark:text-slate-400 light:text-slate-500 mt-0.5">{sem.postUts.description}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {sem.postUts.items.map(item => {
                    return (
                      <div
                        key={item.id}
                        onClick={() => setActiveNotice({ title: item.name, period: 'Post-UTS' })}
                        className="relative overflow-hidden group cursor-pointer flex flex-col justify-between p-5 rounded-2xl bg-[#0b0f1a]/40 dark:bg-[#0b0f1a]/40 light:bg-slate-50 border border-white/10 dark:border-white/10 light:border-slate-200 hover:border-indigo-500/40 hover:-translate-y-1 hover:shadow-xl transition-all duration-300 backdrop-blur-xl before:absolute before:inset-0 before:-translate-x-full hover:before:translate-x-full before:bg-gradient-to-r before:from-transparent before:via-white/15 dark:before:via-white/15 light:before:via-slate-900/10 before:to-transparent before:transition-transform before:duration-700 before:pointer-events-none"
                      >
                        <div>
                          <div className="flex items-center justify-between mb-3">
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-300 dark:text-indigo-300 light:text-indigo-700 border border-indigo-500/20 font-medium">
                              Post-UTS
                            </span>
                            <span className="text-[10px] font-mono text-slate-400 dark:text-slate-400 light:text-slate-500">
                              {item.code || 'D3 TI'}
                            </span>
                          </div>

                          <h4 className="font-bold text-slate-200 dark:text-slate-200 light:text-slate-900 text-sm group-hover:text-indigo-400 dark:group-hover:text-indigo-400 light:group-hover:text-indigo-600 transition-colors">
                            {item.name}
                          </h4>
                          <p className="text-xs text-slate-400 dark:text-slate-400 light:text-slate-600 mt-1.5 line-clamp-2 leading-relaxed">
                            {item.description}
                          </p>
                        </div>

                        <div className="mt-5 pt-3 border-t border-white/5 dark:border-white/5 light:border-slate-100 flex items-center justify-between text-[11px] font-mono text-indigo-300 dark:text-indigo-300 light:text-indigo-600">
                          <span className="flex items-center gap-1">
                            <Clock size={11} /> {item.statusBadge || 'Materi Post-UTS Segera Hadir'}
                          </span>
                          <span className="text-xs group-hover:translate-x-0.5 transition-transform">
                            Info →
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          );
        })}
      </div>

      {/* Info Modal / Notice Popup for Placeholders with Backdrop Click Dismissal */}
      {activeNotice && (
        <div
          onClick={() => setActiveNotice(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-md w-full bg-[#0e1422] dark:bg-[#0e1422] light:bg-white border border-white/15 dark:border-white/15 light:border-slate-200 rounded-2xl p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-white/10 dark:border-white/10 light:border-slate-100 pb-3">
              <div className="flex items-center gap-2 text-indigo-400 dark:text-indigo-400 light:text-indigo-600 font-semibold text-xs font-mono uppercase tracking-wider">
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
              <h3 className="text-lg font-bold text-slate-100 dark:text-slate-100 light:text-slate-900">{activeNotice.title}</h3>
              <p className="text-xs text-slate-300 dark:text-slate-300 light:text-slate-600 mt-2 leading-relaxed">
                Materi perkuliahan, rangkuman bab, dan bank soal untuk seksi <strong>{activeNotice.period}</strong> pada mata kuliah ini sedang dalam proses sinkronisasi dan digitalisasi bersama tim kurikulum dosen.
              </p>
              <div className="mt-3 p-3 rounded-xl bg-white/[0.03] dark:bg-white/[0.03] light:bg-slate-50 border border-white/5 dark:border-white/5 light:border-slate-200 text-[11px] text-slate-400 dark:text-slate-400 light:text-slate-600 flex items-start gap-2">
                <Info size={14} className="shrink-0 mt-0.5 text-slate-300 dark:text-slate-300 light:text-slate-600" />
                <span>Untuk saat ini, Anda dapat memanfaatkan seluruh materi aktif <strong>Pre-UTS Semester 1</strong> yang sudah lengkap dengan modul dan kuis CBT.</span>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setActiveNotice(null)}
                className="px-4 py-2 rounded-full bg-white/10 dark:bg-white/10 light:bg-slate-100 hover:bg-white/20 dark:hover:bg-white/20 light:hover:bg-slate-200 text-slate-200 dark:text-slate-200 light:text-slate-800 text-xs font-semibold transition-colors"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
