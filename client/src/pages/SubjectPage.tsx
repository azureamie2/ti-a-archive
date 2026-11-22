import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import {
  Download,
  BookOpen,
  HelpCircle,
  HardDrive,
  Search,
  ChevronLeft,
  Code2,
  Database,
  Upload,
  Trash2
} from 'lucide-react';
import type { Subject, Material, Chapter, Question, User } from '../types';
import {
  fetchMaterials,
  fetchExplanations,
  fetchQuiz,
  getStoredUser,
  deleteLearningMaterial
} from '../lib/api';
import { SubjectBadge, getSubjectMeta } from '../components/SubjectBadge';
import { ReaderView } from '../components/ReaderView';
import { CBTQuiz } from '../components/CBTQuiz';
import { SQLSandbox } from '../components/SQLSandbox';
import { PHPSandbox } from '../components/PHPSandbox';
import { UploadChapterModal } from '../components/UploadChapterModal';
import { UploadMaterialModal } from '../components/UploadMaterialModal';
import SpotlightCard from '../components/SpotlightCard';
import GlareHover from '../components/GlareHover';

interface SubjectPageProps {
  subjects: Subject[];
  user?: User | null;
  onSubjectsChange?: () => void;
}

export const SubjectPage: React.FC<SubjectPageProps> = ({ subjects, user, onSubjectsChange }) => {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const currentTab = searchParams.get('tab') || 'materials';

  const [materials, setMaterials] = useState<Material[]>([]);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [searchFilter, setSearchFilter] = useState('');
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isMaterialUploadOpen, setIsMaterialUploadOpen] = useState(false);
  const [deletingMaterialId, setDeletingMaterialId] = useState<string | null>(null);
  const [selectedChapter, setSelectedChapter] = useState<{ slug: string; id: string } | null>(null);

  const subject = subjects.find(s => s.slug === slug);
  const isBasdat = slug === 'basdat';
  const isAlpro = slug === 'alpro';
  const effectiveUser = user !== undefined ? user : getStoredUser();
  const isAdmin = effectiveUser?.role === 'admin';
  const activeChapterId = selectedChapter && selectedChapter.slug === slug ? selectedChapter.id : null;

  const loadSubjectData = async (subjectSlug: string) => {
    try {
      const [mats, exps, qs] = await Promise.all([
        fetchMaterials(subjectSlug),
        fetchExplanations(subjectSlug),
        fetchQuiz(subjectSlug, 'exam', 40)
      ]);
      setMaterials(mats);
      setChapters(exps);
      setQuestions(qs);
    } catch (err) {
      console.error('Failed to load subject content:', err);
    }
  };

  useEffect(() => {
    if (!slug) return;
    loadSubjectData(slug);
  }, [slug]);

  const handleTabChange = (tabName: string) => {
    setSearchParams({ tab: tabName });
  };

  const handleDeleteMaterial = async (mat: Material) => {
    const confirmed = window.confirm(`Hapus berkas materi "${mat.title}" (${mat.filename})?`);
    if (!confirmed) return;

    setDeletingMaterialId(mat.id);
    try {
      await deleteLearningMaterial(mat.id);
      if (slug) await loadSubjectData(slug);
      onSubjectsChange?.();
    } catch (err: any) {
      window.alert(err.message || 'Gagal menghapus berkas materi.');
    } finally {
      setDeletingMaterialId(null);
    }
  };

  if (!subject) {
    return (
      <div className="py-20 text-center">
        <div className="inline-block p-8 rounded-2xl bg-[#080c14]/75 border border-white/10 backdrop-blur-md">
          <h2 className="text-xl font-bold text-slate-100">Mata Kuliah Tidak Ditemukan</h2>
          <Link to="/" className="text-xs text-emerald-400 hover:underline mt-2 inline-block">
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    );
  }

  const meta = getSubjectMeta(subject.slug, {
    icon: subject.icon,
    accent: subject.accent,
    name: subject.name
  });
  const Icon = meta.icon;
  const sectionLabel = subject.section === 'post-uts' ? 'Post-UTS' : 'Pre-UTS';

  const filteredMaterials = materials.filter(m =>
    m.title.toLowerCase().includes(searchFilter.toLowerCase()) ||
    m.file_format.toLowerCase().includes(searchFilter.toLowerCase()) ||
    m.filename.toLowerCase().includes(searchFilter.toLowerCase())
  );

  return (
    <div className="space-y-8 py-6">
      <div>
        <Link
          to="/"
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#080c14]/75 border ${meta.cardBorder} ${meta.hoverBorder} backdrop-blur-md text-xs text-slate-300 hover:text-white transition-colors mb-4`}
        >
          <ChevronLeft size={14} />
          <span>Kembali ke Beranda</span>
        </Link>

        {/* Hero Card — Interactive Spotlight Glass with Subject Accent Edge */}
        <SpotlightCard
          spotlightColor={meta.hex}
          intensity={0.18}
          spotlightSize={320}
          borderGlow={0.85}
          proximity={110}
          className="p-6 sm:p-8 rounded-3xl shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-6 backdrop-blur-md"
          style={
            {
              '--spotlight-card-surface': 'rgba(8, 12, 20, 0.55)',
              '--spotlight-card-border': meta.borderHex
            } as React.CSSProperties
          }
        >
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <div className={`p-2.5 rounded-xl border ${meta.bg} ${meta.border} ${meta.color}`}>
                <Icon size={24} />
              </div>
              <div>
                <span className="text-xs font-mono text-slate-300 uppercase tracking-wider">
                  Mata Kuliah Semester {subject.semester || 1} • {sectionLabel}
                </span>
                <h1 className="font-serif text-3xl sm:text-4xl font-normal text-slate-100 tracking-tight">
                  {subject.name}
                </h1>
              </div>
            </div>
            <p className="text-xs sm:text-sm text-slate-200/90 max-w-2xl leading-relaxed">
              {subject.description}
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <SubjectBadge
              slug={subject.slug}
              iconName={subject.icon}
              accentName={subject.accent}
              size="lg"
            />
          </div>
        </SpotlightCard>
      </div>

      {/* Tabs Bar — Interactive Spotlight Frosted Container tinted with Subject Accent Color */}
      <SpotlightCard
        spotlightColor={meta.hex}
        intensity={0.16}
        spotlightSize={280}
        borderGlow={0.85}
        proximity={95}
        className="p-2 rounded-2xl backdrop-blur-xl shadow-lg"
        style={
          {
            '--spotlight-card-surface': 'rgba(8, 12, 20, 0.8)',
            '--spotlight-card-border': meta.borderHex
          } as React.CSSProperties
        }
      >
        <div className="flex items-center gap-2 overflow-x-auto">
          <button
            onClick={() => handleTabChange('materials')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium transition-all whitespace-nowrap border ${
              currentTab === 'materials'
                ? `${meta.activeTab} font-semibold shadow-sm`
                : 'text-slate-300 hover:text-white hover:bg-white/[0.07] border-transparent'
            }`}
          >
            <Download size={15} />
            <span>1. Bahan Kuliah & Unduhan ({materials.length})</span>
          </button>

          <button
            onClick={() => handleTabChange('explanations')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium transition-all whitespace-nowrap border ${
              currentTab === 'explanations'
                ? `${meta.activeTab} font-semibold shadow-sm`
                : 'text-slate-300 hover:text-white hover:bg-white/[0.07] border-transparent'
            }`}
          >
            <BookOpen size={15} />
            <span>2. Ringkasan & Pembahasan ({chapters.length} Bab)</span>
          </button>

          <button
            onClick={() => handleTabChange('quiz')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium transition-all whitespace-nowrap border ${
              currentTab === 'quiz'
                ? `${meta.activeTab} font-semibold shadow-sm`
                : 'text-slate-300 hover:text-white hover:bg-white/[0.07] border-transparent'
            }`}
          >
            <HelpCircle size={15} />
            <span>3. Latihan Kuis CBT ({questions.length} Soal)</span>
          </button>

          {isAlpro && (
            <button
              onClick={() => handleTabChange('sandbox')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium transition-all whitespace-nowrap border ${
                currentTab === 'sandbox'
                  ? `${meta.activeTab} font-semibold shadow-sm`
                  : 'text-slate-300 hover:text-emerald-300 hover:bg-emerald-500/10 border-transparent'
              }`}
            >
              <Code2 size={15} />
              <span>4. PHP Training</span>
            </button>
          )}

          {isBasdat && (
            <button
              onClick={() => handleTabChange('sql')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium transition-all whitespace-nowrap border ${
                currentTab === 'sql'
                  ? `${meta.activeTab} font-semibold shadow-sm`
                  : 'text-slate-300 hover:text-cyan-300 hover:bg-cyan-500/10 border-transparent'
              }`}
            >
              <Database size={15} />
              <span>4. Sandbox SQL & Skema Restoran</span>
            </button>
          )}
        </div>
      </SpotlightCard>

      {/* Tab: Materials Download */}
      {currentTab === 'materials' && (
        <div className="space-y-5">
          {isAdmin && (
            <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-[#080c14]/75 border ${meta.cardBorder} backdrop-blur-md`}>
              <div className="flex items-center gap-2 text-xs text-slate-200">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                <span className="font-mono">Admin Mode: Kelola Bahan Kuliah & Unduhan</span>
              </div>
              <button
                type="button"
                onClick={() => setIsMaterialUploadOpen(true)}
                className="inline-flex items-center justify-center gap-2 px-3.5 py-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/35 text-xs font-semibold transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                <Upload size={14} />
                <span>Upload Materi Kuliah</span>
              </button>
            </div>
          )}

          {/* Search & Count Strip — Frosted Glass for crisp legibility */}
          <div className={`flex flex-col sm:flex-row items-center justify-between gap-4 p-3 rounded-2xl bg-[#080c14]/75 border ${meta.cardBorder} backdrop-blur-md`}>
            <div className="relative w-full sm:w-80">
              <Search size={16} className="absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                placeholder="Cari nama berkas, modul, atau format..."
                value={searchFilter}
                onChange={e => setSearchFilter(e.target.value)}
                className={`w-full bg-slate-950/60 border border-white/10 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-100 placeholder-slate-400 focus:outline-none ${meta.focusBorder}`}
              />
            </div>
            <span className="text-xs font-mono text-slate-300 px-2">
              Menampilkan {filteredMaterials.length} dari {materials.length} berkas
            </span>
          </div>

          {filteredMaterials.length === 0 ? (
            <div className={`p-12 text-center border border-dashed ${meta.cardBorder} rounded-2xl bg-[#080c14]/55 backdrop-blur-md`}>
              <HardDrive size={36} className="mx-auto text-slate-400 mb-3" />
              <h3 className="text-sm font-semibold text-slate-200">Belum Ada Berkas Bahan Kuliah</h3>
              <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                Berkas untuk mata kuliah ini belum diunggah atau disinkronkan ke server.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {filteredMaterials.map(mat => {
                const isPdf = mat.file_format === 'PDF';
                const isPpt = ['PPT', 'PPTX'].includes(mat.file_format);

                return (
                  <GlareHover
                    key={mat.id}
                    width="100%"
                    glareColor={meta.hex}
                    glareOpacity={0.28}
                    borderRadius="12px"
                    borderColor={meta.borderHex}
                    background="rgba(8, 12, 20, 0.55)"
                    className="w-full block backdrop-blur-md transition-transform duration-200 hover:-translate-y-0.5"
                  >
                    <div className="p-4 w-full flex items-center justify-between gap-4 group">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center font-mono text-xs font-bold shrink-0 ${
                        isPdf
                          ? 'bg-rose-500/15 text-rose-400 border border-rose-500/25'
                          : isPpt
                          ? 'bg-amber-500/15 text-amber-400 border border-amber-500/25'
                          : 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/25'
                      }`}>
                        {mat.file_format}
                      </div>
                      <div className="min-w-0">
                        <div className={`text-xs font-semibold text-slate-100 ${meta.hoverText} transition-colors truncate`}>
                          {mat.title}
                        </div>
                        <div className="flex items-center gap-3 text-[11px] font-mono text-slate-400 mt-1">
                          <span>{mat.file_size}</span>
                          <span>•</span>
                          <span className="truncate">{mat.filename}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <a
                        href={`/api/materials/download/${mat.id}`}
                        download
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.08] hover:bg-emerald-600 hover:text-white text-xs font-medium text-slate-200 border border-white/10 transition-all"
                      >
                        <Download size={13} />
                        <span className="hidden sm:inline">Unduh</span>
                      </a>

                      {isAdmin && (
                        <button
                          type="button"
                          disabled={deletingMaterialId === mat.id}
                          onClick={() => handleDeleteMaterial(mat)}
                          title="Hapus Materi"
                          className="p-1.5 rounded-lg bg-white/[0.05] hover:bg-rose-500/25 text-slate-400 hover:text-rose-300 border border-white/10 transition-colors disabled:opacity-40"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                  </GlareHover>
                );
              })}
            </div>
          )}
        </div>
      )}

      {currentTab === 'explanations' && (
        <div className="space-y-4">
          {isAdmin && (
            <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-[#080c14]/75 border ${meta.cardBorder} backdrop-blur-md`}>
              <div className="flex items-center gap-2 text-xs text-slate-200">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="font-mono">Admin Mode: Kelola Berkas Markdown Bab</span>
              </div>
              <button
                onClick={() => setIsUploadModalOpen(true)}
                className="inline-flex items-center justify-center gap-2 px-3.5 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/35 text-xs font-semibold transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                <Upload size={14} />
                <span>Upload .md Bab</span>
              </button>
            </div>
          )}
          <ReaderView
            key={subject.slug}
            chapters={chapters}
            subjectSlug={subject.slug}
            accentName={subject.accent}
            selectedChapterId={activeChapterId}
            onChapterChange={(chapterId) => setSelectedChapter({ slug: subject.slug, id: chapterId })}
            onStartQuizTopic={() => handleTabChange('quiz')}
          />
        </div>
      )}

      <div className={currentTab === 'quiz' ? 'block' : 'hidden'}>
        <CBTQuiz
          subjectSlug={subject.slug}
          subjectName={subject.name}
          questions={questions}
          onFinish={() => handleTabChange('materials')}
        />
      </div>

      {currentTab === 'sandbox' && isAlpro && (
        <PHPSandbox />
      )}

      {currentTab === 'sql' && isBasdat && (
        <SQLSandbox />
      )}

      {isUploadModalOpen && (
        <UploadChapterModal
          isOpen={isUploadModalOpen}
          onClose={() => setIsUploadModalOpen(false)}
          subjectSlug={subject.slug}
          subjectName={subject.name}
          existingChapters={chapters}
          onUploadSuccess={(newChapter) => {
            if (slug) {
              setSelectedChapter({ slug, id: newChapter.id });
              loadSubjectData(slug);
              onSubjectsChange?.();
            }
          }}
        />
      )}

      {isMaterialUploadOpen && (
        <UploadMaterialModal
          isOpen={isMaterialUploadOpen}
          onClose={() => setIsMaterialUploadOpen(false)}
          subjectSlug={subject.slug}
          subjectName={subject.name}
          onUploadSuccess={() => {
            if (slug) loadSubjectData(slug);
            onSubjectsChange?.();
          }}
        />
      )}
    </div>
  );
};
