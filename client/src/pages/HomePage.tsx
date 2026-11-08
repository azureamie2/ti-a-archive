import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  ArrowRight,
  Download,
  BookOpen,
  HelpCircle,
  Terminal,
  CheckCircle2,
  Code2,
  Database,
  Calendar,
  Layers,
  Clock,
  ChevronRight,
  Info,
  X
} from 'lucide-react';
import type { Subject } from '../types';
import { getSubjectMeta } from '../components/SubjectBadge';
import { SEMESTERS_CONFIG } from '../data/semestersData';

interface HomePageProps {
  subjects: Subject[];
}

export const HomePage: React.FC<HomePageProps> = ({ subjects }) => {
  const [activeNotice, setActiveNotice] = useState<{ title: string; period: string } | null>(null);

  const scrollToSemester = (semesterNumber: number) => {
    const el = document.getElementById(`semester-${semesterNumber}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="space-y-16 py-8">
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#0e1422] p-8 sm:p-14 shadow-2xl">
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl -z-10" />
        <div className="absolute bottom-0 right-0 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl -z-10" />

        <div className="max-w-3xl space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Sparkles size={13} />
            <span>Portal Pembelajaran Mahasiswa — D3 Teknik Informatika</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-100 leading-[1.15]">
            Portal Pembelajaran & Ujian Mandiri Mahasiswa Teknik Informatika.
          </h1>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
            Akses modul perkuliahan terstandarisasi Pre-UTS & Post-UTS Semester 1–4, ringkasan teori mendalam, simulasi CBT, serta sandbox praktikum mandiri terintegrasi.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              onClick={() => scrollToSemester(1)}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-sm transition-all shadow-lg shadow-emerald-900/30 group"
            >
              <span>Mulai Belajar Semester 1</span>
              <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
            </button>

            <Link
              to="/tools/php"
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-slate-200 font-medium text-sm transition-all"
            >
              <Code2 size={16} className="text-emerald-400" />
              <span>Universal Sandbox</span>
            </Link>
          </div>

          <div className="pt-4 flex flex-wrap items-center gap-4 text-xs font-mono text-slate-400 border-t border-white/10">
            <div className="flex items-center gap-1.5">
              <CheckCircle2 size={14} className="text-emerald-400" />
              <span>Akses Terbuka Tanpa Wajib Login</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 size={14} className="text-emerald-400" />
              <span>Kurikulum Semester 1–4 (Pre & Post UTS)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 size={14} className="text-emerald-400" />
              <span>Universal Code & SQL Engine</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Universal Tools Spotlight */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Terminal size={18} className="text-cyan-400" />
            <h2 className="text-base sm:text-lg font-bold text-slate-100">Universal Interactive Tools</h2>
          </div>
          <span className="text-xs font-mono text-slate-500">Akses Langsung Tanpa Masuk Mata Kuliah</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* PHP Training */}
          <Link
            to="/tools/php"
            className="group relative overflow-hidden rounded-2xl border border-emerald-500/20 bg-gradient-to-br from-[#0e1724] to-[#0a111a] p-6 transition-all hover:border-emerald-500/40 hover:shadow-xl hover:shadow-emerald-950/20"
          >
            <div className="flex items-start justify-between gap-4 mb-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 group-hover:scale-105 transition-transform">
                <Code2 size={24} />
              </div>
              <span className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 flex items-center gap-1">
                <Sparkles size={11} /> Standalone Runner
              </span>
            </div>
            <h3 className="text-lg font-bold text-slate-100 group-hover:text-emerald-300 transition-colors">
              PHP Training & Interactive Playground
            </h3>
            <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
              Jalankan dan uji coba script PHP langsung di browser. Mendukung modul logika algoritma, percabangan, perulangan, dan manipulasi data.
            </p>
            <div className="mt-4 flex items-center gap-1.5 text-xs font-medium text-emerald-400 group-hover:underline">
              <span>Buka Editor PHP</span>
              <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* SQL Sandbox */}
          <Link
            to="/tools/sql"
            className="group relative overflow-hidden rounded-2xl border border-cyan-500/20 bg-gradient-to-br from-[#0e1724] to-[#0a111a] p-6 transition-all hover:border-cyan-500/40 hover:shadow-xl hover:shadow-cyan-950/20"
          >
            <div className="flex items-start justify-between gap-4 mb-4">
              <div className="w-12 h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 group-hover:scale-105 transition-transform">
                <Database size={24} />
              </div>
              <span className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 flex items-center gap-1">
                <Sparkles size={11} /> SQLite Engine
              </span>
            </div>
            <h3 className="text-lg font-bold text-slate-100 group-hover:text-cyan-300 transition-colors">
              SQL Database Sandbox & Skema Restoran
            </h3>
            <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
              Eksekusi query DDL, DML, DQL (SELECT, JOIN, GROUP BY) secara langsung pada model skema database restoran terstandarisasi.
            </p>
            <div className="mt-4 flex items-center gap-1.5 text-xs font-medium text-cyan-400 group-hover:underline">
              <span>Buka SQL Sandbox</span>
              <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>
        </div>
      </section>

      {/* 3. Sticky Quick Jump Anchor Bar */}
      <div className="sticky top-16 z-30 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 py-3 bg-[#090d16]/95 backdrop-blur-md border-y border-white/10 flex items-center justify-between gap-3 overflow-x-auto">
        <div className="flex items-center gap-2 text-xs font-mono text-slate-400 shrink-0">
          <Layers size={14} className="text-emerald-400" />
          <span className="hidden sm:inline">Navigasi Semester:</span>
        </div>

        <div className="flex items-center gap-2">
          {SEMESTERS_CONFIG.map(sem => (
            <button
              key={sem.semester}
              onClick={() => scrollToSemester(sem.semester)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] hover:text-white border border-white/10 text-xs font-medium text-slate-300 whitespace-nowrap transition-all active:scale-95"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span>{sem.title}</span>
              {sem.semester === 1 && (
                <span className="text-[10px] font-mono px-1 rounded bg-emerald-500/20 text-emerald-300">Aktif</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* 4. Multi-Semester Long Scroll Sections */}
      <div className="space-y-24">
        {SEMESTERS_CONFIG.map(sem => {
          const isSemester1 = sem.semester === 1;

          return (
            <section
              key={sem.semester}
              id={`semester-${sem.semester}`}
              className="scroll-mt-28 space-y-10 border-t border-white/10 pt-10 first:border-t-0 first:pt-0"
            >
              {/* Semester Header */}
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-white/10 pb-4">
                <div>
                  <div className="inline-flex items-center gap-2 text-xs font-mono text-emerald-400 uppercase tracking-wider mb-1">
                    <Calendar size={13} />
                    <span>D3 Teknik Informatika • Tingkat {Math.ceil(sem.semester / 2)}</span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-100">
                    {sem.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl">
                    {sem.description}
                  </p>
                </div>

                <div className="flex items-center gap-2 text-xs font-mono">
                  <span className="px-2.5 py-1 rounded-full bg-white/[0.04] border border-white/10 text-slate-300">
                    Pre-UTS & Post-UTS
                  </span>
                </div>
              </div>

              {/* Sub-Section A: Pre-UTS */}
              <div className="space-y-4">
                <div className="flex items-center justify-between border-l-4 border-emerald-500 pl-3 py-0.5">
                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-slate-100 flex items-center gap-2">
                      <span>{sem.title} — {sem.preUts.title}</span>
                      <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        {isSemester1 ? '8 Mata Kuliah Aktif' : 'Kurikulum Terstandar'}
                      </span>
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">{sem.preUts.description}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {sem.preUts.items.map(item => {
                    if (isSemester1) {
                      // Match with active subject from props
                      const activeSub = subjects.find(s => s.slug === item.slug);
                      const meta = getSubjectMeta(item.slug);
                      const Icon = meta.icon;

                      return (
                        <Link
                          key={item.id}
                          to={`/subject/${item.slug}`}
                          className="group relative flex flex-col justify-between p-5 rounded-2xl bg-[#0e1422] border border-white/10 hover:border-emerald-500/40 transition-all hover:shadow-xl hover:shadow-emerald-950/10"
                        >
                          <div>
                            <div className="flex items-center justify-between mb-4">
                              <div className={`w-10 h-10 rounded-xl ${meta.bg} border ${meta.border} flex items-center justify-center ${meta.color} group-hover:scale-110 transition-transform`}>
                                <Icon size={20} />
                              </div>
                              <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-medium">
                                Pre-UTS
                              </span>
                            </div>

                            <h4 className="font-bold text-slate-100 text-sm group-hover:text-emerald-400 transition-colors">
                              {item.name}
                            </h4>
                            <p className="text-xs text-slate-400 mt-1.5 line-clamp-2 leading-relaxed">
                              {activeSub?.description || item.description}
                            </p>
                          </div>

                          <div className="mt-5 pt-4 border-t border-white/5 flex items-center justify-between text-[11px] font-mono text-slate-500">
                            <span className="flex items-center gap-1">
                              <Download size={12} /> {activeSub?.materials_count ?? 8} Berkas
                            </span>
                            <span className="flex items-center gap-1">
                              <BookOpen size={12} /> {activeSub?.explanations_count ?? 8} Bab
                            </span>
                            <span className="flex items-center gap-1">
                              <HelpCircle size={12} /> {activeSub?.questions_count ?? 30} Soal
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
                        className="group cursor-pointer relative flex flex-col justify-between p-5 rounded-2xl bg-white/[0.015] border border-white/10 hover:border-white/20 transition-all"
                      >
                        <div>
                          <div className="flex items-center justify-between mb-3">
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-white/[0.05] text-slate-400 border border-white/10">
                              {item.code || 'D3 TI'}
                            </span>
                            <span className="text-[10px] font-mono text-slate-500">
                              Pre-UTS
                            </span>
                          </div>
                          <h4 className="font-semibold text-slate-200 text-sm group-hover:text-slate-100 transition-colors">
                            {item.name}
                          </h4>
                          <p className="text-xs text-slate-500 mt-1.5 line-clamp-2 leading-relaxed">
                            {item.description}
                          </p>
                        </div>

                        <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-[11px] font-mono text-slate-500">
                          <span className="flex items-center gap-1 text-slate-400">
                            <Clock size={11} /> {item.statusBadge || 'Segera Hadir'}
                          </span>
                          <span className="text-slate-500 group-hover:text-slate-400">Info →</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Sub-Section B: Post-UTS */}
              <div className="space-y-4 pt-4">
                <div className="flex items-center justify-between border-l-4 border-indigo-500 pl-3 py-0.5">
                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-slate-100 flex items-center gap-2">
                      <span>{sem.title} — {sem.postUts.title}</span>
                      <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                        {isSemester1 ? '8 Mata Kuliah Lanjutan (Persiapan UAS)' : 'Materi Akhir Semester'}
                      </span>
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">{sem.postUts.description}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {sem.postUts.items.map(item => {
                    return (
                      <div
                        key={item.id}
                        onClick={() => setActiveNotice({ title: item.name, period: 'Post-UTS' })}
                        className="group cursor-pointer relative flex flex-col justify-between p-5 rounded-2xl bg-[#0b0f1a] border border-indigo-500/15 hover:border-indigo-500/35 transition-all hover:shadow-lg hover:shadow-indigo-950/20"
                      >
                        <div>
                          <div className="flex items-center justify-between mb-3">
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 font-medium">
                              Post-UTS
                            </span>
                            <span className="text-[10px] font-mono text-slate-500">
                              {item.code || 'D3 TI'}
                            </span>
                          </div>

                          <h4 className="font-bold text-slate-200 text-sm group-hover:text-indigo-300 transition-colors">
                            {item.name}
                          </h4>
                          <p className="text-xs text-slate-400 mt-1.5 line-clamp-2 leading-relaxed">
                            {item.description}
                          </p>
                        </div>

                        <div className="mt-5 pt-3 border-t border-white/5 flex items-center justify-between text-[11px] font-mono text-indigo-400/80">
                          <span className="flex items-center gap-1">
                            <Clock size={11} /> {item.statusBadge || 'Materi Post-UTS Segera Hadir'}
                          </span>
                          <span className="text-xs text-indigo-400 group-hover:translate-x-0.5 transition-transform">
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

      {/* Info Modal / Notice Popup for Placeholders */}
      {activeNotice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="max-w-md w-full bg-[#0e1422] border border-white/15 rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2 text-indigo-400 font-semibold text-sm">
                <Info size={16} />
                <span>Status Kurikulum {activeNotice.period}</span>
              </div>
              <button
                onClick={() => setActiveNotice(null)}
                className="p-1 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            <div>
              <h3 className="text-lg font-bold text-slate-100">{activeNotice.title}</h3>
              <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                Materi perkuliahan, rangkuman bab, dan bank soal untuk seksi <strong>{activeNotice.period}</strong> pada mata kuliah ini sedang dalam proses sinkronisasi dan digitalisasi bersama tim dosen.
              </p>
              <div className="mt-3 p-3 rounded-xl bg-white/[0.03] border border-white/5 text-[11px] text-slate-400">
                💡 Untuk saat ini, Anda dapat memanfaatkan seluruh materi aktif <strong>Pre-UTS Semester 1</strong> yang sudah lengkap dengan modul dan kuis CBT.
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setActiveNotice(null)}
                className="px-4 py-2 rounded-xl bg-white/[0.08] hover:bg-white/[0.15] text-slate-200 text-xs font-semibold transition-colors"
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
