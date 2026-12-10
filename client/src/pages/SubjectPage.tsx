import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import {
  Download,
  BookOpen,
  HelpCircle,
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
import { getSubjectMeta } from '../components/SubjectBadge';
import { ReaderView } from '../components/ReaderView';
import { CBTQuiz } from '../components/CBTQuiz';
import { SQLSandbox } from '../components/SQLSandbox';
import { PHPSandbox } from '../components/PHPSandbox';
import { UploadChapterModal } from '../components/UploadChapterModal';
import { UploadMaterialModal } from '../components/UploadMaterialModal';
import {
  MikuCard,
  ScallopedBadge,
  MikuSegmentedControl,
  MikuStateCard,
  getGroupRadiusClass,
  getPositionForIndex,
  type SegmentedOption
} from '../components/MikuUI';

interface SubjectPageProps {
  subjects: Subject[];
  subjectsLoading?: boolean;
  user?: User | null;
  onSubjectsChange?: () => void;
}

export const SubjectPage: React.FC<SubjectPageProps> = ({
  subjects,
  subjectsLoading = false,
  user,
  onSubjectsChange
}) => {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const currentTab = searchParams.get('tab') || 'materials';

  const [materials, setMaterials] = useState<Material[]>([]);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [contentLoading, setContentLoading] = useState(true);
  const [contentError, setContentError] = useState<string | null>(null);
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
  const activeChapterId =
    selectedChapter && selectedChapter.slug === slug ? selectedChapter.id : null;

  const loadSubjectData = useCallback(async (subjectSlug: string) => {
    setContentLoading(true);
    setContentError(null);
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
      setContentError(
        err instanceof Error ? err.message : 'Gagal memuat materi dan soal dari server.'
      );
    } finally {
      setContentLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!slug) return;
    setSearchFilter('');
    loadSubjectData(slug);
  }, [slug, loadSubjectData]);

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
    } catch (err) {
      window.alert(err instanceof Error ? err.message : 'Gagal menghapus berkas materi.');
    } finally {
      setDeletingMaterialId(null);
    }
  };

  const tabOptions = useMemo<SegmentedOption<string>[]>(() => {
    const opts: SegmentedOption<string>[] = [
      {
        value: 'materials',
        label: 'Bahan Kuliah',
        shortLabel: 'Berkas',
        badge: materials.length,
        icon: <Download size={15} />
      },
      {
        value: 'explanations',
        label: 'Ringkasan Bab',
        shortLabel: 'Bab',
        badge: chapters.length,
        icon: <BookOpen size={15} />
      },
      {
        value: 'quiz',
        label: 'Kuis CBT',
        shortLabel: 'CBT',
        badge: questions.length,
        icon: <HelpCircle size={15} />
      }
    ];
    if (isAlpro) {
      opts.push({
        value: 'sandbox',
        label: 'PHP Training',
        shortLabel: 'PHP',
        icon: <Code2 size={15} />
      });
    }
    if (isBasdat) {
      opts.push({
        value: 'sql',
        label: 'SQL Sandbox',
        shortLabel: 'SQL',
        icon: <Database size={15} />
      });
    }
    return opts;
  }, [materials.length, chapters.length, questions.length, isAlpro, isBasdat]);

  if (subjectsLoading && !subject) {
    return (
      <div className="py-10 max-w-xl mx-auto">
        <MikuStateCard
          kind="loading"
          title="Memuat mata kuliah..."
          description="Menyiapkan berkas modul, ringkasan bab, dan bank soal."
        />
      </div>
    );
  }

  if (!subject) {
    return (
      <div className="py-10 max-w-xl mx-auto space-y-4">
        <MikuStateCard
          kind="empty"
          title="Mata kuliah tidak ditemukan"
          description="Tautan mata kuliah mungkin sudah berubah atau belum tersedia di kurikulum aktif."
        />
        <div className="text-center">
          <Link
            to="/"
            className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-miku-primary text-miku-on-primary text-sm font-bold hover:opacity-90"
          >
            <ChevronLeft size={16} aria-hidden="true" />
            <span>Kembali ke Beranda</span>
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

  const filteredMaterials = materials.filter(
    m =>
      m.title.toLowerCase().includes(searchFilter.toLowerCase()) ||
      m.file_format.toLowerCase().includes(searchFilter.toLowerCase()) ||
      m.filename.toLowerCase().includes(searchFilter.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Back navigation */}
      <div>
        <Link
          to="/"
          className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 rounded-full bg-miku-card hover:bg-miku-elevated border border-miku-border-strong text-xs sm:text-sm font-medium text-miku-text transition-colors"
        >
          <ChevronLeft size={16} aria-hidden="true" className="text-miku-primary" />
          <span>Kembali ke Beranda</span>
        </Link>
      </div>

      {/* Subject Overview Card */}
      <MikuCard className="p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-start gap-4 min-w-0">
          <ScallopedBadge variant="primary" size="lg">
            <Icon size={22} />
          </ScallopedBadge>
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-miku-primary font-semibold">
              <span>Semester {subject.semester || 1} • {sectionLabel}</span>
              {subject.code && (
                <span className="font-mono px-2 py-0.5 rounded-full bg-miku-primary-container text-miku-on-primary-container">
                  {subject.code}
                </span>
              )}
            </div>
            <h1 className="text-[clamp(1.5rem,2.6vw,2.1rem)] font-extrabold tracking-tight text-miku-text leading-tight">
              {subject.name}
            </h1>
            <p className="text-sm text-miku-muted max-w-2xl leading-relaxed">
              {subject.description}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0 text-xs font-mono">
          <span className="px-3 py-1.5 rounded-full bg-miku-chip text-miku-text">
            {materials.length} berkas
          </span>
          <span className="px-3 py-1.5 rounded-full bg-miku-chip text-miku-text">
            {chapters.length} bab
          </span>
          <span className="px-3 py-1.5 rounded-full bg-miku-primary-container text-miku-on-primary-container font-semibold">
            {questions.length} soal CBT
          </span>
        </div>
      </MikuCard>

      {/* Concentric Tab Switcher */}
      <div className="overflow-x-auto pb-1">
        <MikuSegmentedControl
          ariaLabel="Pilih bagian pembelajaran mata kuliah"
          options={tabOptions}
          value={currentTab}
          onChange={handleTabChange}
          className="w-full"
        />
      </div>

      {/* Content Loading / Error Wrapper */}
      {contentLoading ? (
        <MikuStateCard
          kind="loading"
          title={`Memuat konten ${subject.name}...`}
          description="Mengambil daftar berkas modul, ringkasan bab, dan soal latihan."
        />
      ) : contentError ? (
        <MikuStateCard
          kind="error"
          title="Gagal memuat konten mata kuliah"
          description={contentError}
          actionLabel="Coba Lagi"
          onAction={() => slug && loadSubjectData(slug)}
        />
      ) : (
        <>
          {/* Tab 1: Materials Download */}
          {currentTab === 'materials' && (
            <div className="space-y-4">
              {isAdmin && (
                <MikuCard className="px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="text-xs sm:text-sm font-medium text-miku-text">
                    Mode Admin: unggah atau hapus berkas modul mata kuliah ini.
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsMaterialUploadOpen(true)}
                    className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 rounded-2xl bg-miku-primary text-miku-on-primary text-xs sm:text-sm font-bold hover:opacity-90 transition-opacity shrink-0"
                  >
                    <Upload size={15} aria-hidden="true" />
                    <span>Unggah Bahan Kuliah</span>
                  </button>
                </MikuCard>
              )}

              {/* Filter bar */}
              <MikuCard className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative w-full sm:w-96">
                  <Search
                    size={16}
                    aria-hidden="true"
                    className="absolute left-3.5 top-3.5 text-miku-muted"
                  />
                  <label htmlFor="material-search" className="sr-only">
                    Cari berkas bahan kuliah
                  </label>
                  <input
                    id="material-search"
                    type="text"
                    placeholder="Cari nama berkas, modul, atau format (PDF, PPT)..."
                    value={searchFilter}
                    onChange={e => setSearchFilter(e.target.value)}
                    className="w-full min-h-[44px] bg-miku-chip border border-miku-border-strong rounded-2xl pl-10 pr-3.5 py-2 text-sm text-miku-text placeholder:text-miku-muted focus:border-miku-primary"
                  />
                </div>
                <span className="text-xs font-mono text-miku-muted px-2">
                  Menampilkan {filteredMaterials.length} dari {materials.length} berkas
                </span>
              </MikuCard>

              {materials.length === 0 ? (
                <MikuStateCard
                  kind="empty"
                  title="Belum ada berkas bahan kuliah"
                  description="Berkas slide atau modul PDF untuk mata kuliah ini belum diunggah ke server."
                  actionLabel={isAdmin ? 'Unggah Berkas Pertama' : undefined}
                  onAction={isAdmin ? () => setIsMaterialUploadOpen(true) : undefined}
                />
              ) : filteredMaterials.length === 0 ? (
                <MikuStateCard
                  kind="empty"
                  title={`Tidak ada berkas yang cocok dengan "${searchFilter}"`}
                  description="Periksa ejaan kata kunci atau bersihkan filter pencarian untuk melihat seluruh berkas."
                  actionLabel="Bersihkan Pencarian"
                  onAction={() => setSearchFilter('')}
                />
              ) : (
                <div className="flex flex-col gap-1">
                  {filteredMaterials.map((mat, idx) => {
                    const isPdf = mat.file_format === 'PDF';
                    const isPpt = ['PPT', 'PPTX'].includes(mat.file_format);
                    const radiusClass = getGroupRadiusClass(
                      getPositionForIndex(idx, filteredMaterials.length)
                    );

                    const formatBadgeClass = isPdf
                      ? 'bg-miku-error-bg text-miku-error border-miku-error/30'
                      : isPpt
                        ? 'bg-miku-warning-bg text-miku-warning border-miku-warning/30'
                        : 'bg-miku-primary-container text-miku-on-primary-container border-miku-border';

                    return (
                      <div
                        key={mat.id}
                        className={`bg-miku-card hover:bg-miku-elevated border border-miku-border ${radiusClass} p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 transition-colors`}
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <span
                            className={`w-11 h-11 rounded-2xl border flex items-center justify-center font-mono text-xs font-bold shrink-0 ${formatBadgeClass}`}
                          >
                            {mat.file_format}
                          </span>
                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-miku-text truncate">
                              {mat.title}
                            </div>
                            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs font-mono text-miku-muted mt-0.5">
                              <span>{mat.file_size}</span>
                              <span aria-hidden="true">•</span>
                              <span className="truncate">{mat.filename}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                          <a
                            href={`/api/materials/download/${mat.id}`}
                            download
                            className="min-h-[44px] inline-flex items-center gap-2 px-4 rounded-2xl bg-miku-primary-container hover:bg-miku-primary text-miku-on-primary-container hover:text-miku-on-primary text-xs sm:text-sm font-semibold transition-colors"
                          >
                            <Download size={15} aria-hidden="true" />
                            <span>Unduh</span>
                          </a>

                          {isAdmin && (
                            <button
                              type="button"
                              disabled={deletingMaterialId === mat.id}
                              onClick={() => handleDeleteMaterial(mat)}
                              aria-label={`Hapus materi ${mat.title}`}
                              title="Hapus materi"
                              className="w-11 h-11 rounded-2xl bg-miku-chip hover:bg-miku-error-bg text-miku-muted hover:text-miku-error border border-miku-border-strong inline-flex items-center justify-center transition-colors disabled:opacity-40"
                            >
                              <Trash2 size={15} aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Tab 2: Explanations Reader */}
          {currentTab === 'explanations' && (
            <div className="space-y-4">
              {isAdmin && (
                <MikuCard className="px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="text-xs sm:text-sm font-medium text-miku-text">
                    Mode Admin: unggah atau perbarui berkas ringkasan bab (.md).
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsUploadModalOpen(true)}
                    className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 rounded-2xl bg-miku-primary text-miku-on-primary text-xs sm:text-sm font-bold hover:opacity-90 transition-opacity shrink-0"
                  >
                    <Upload size={15} aria-hidden="true" />
                    <span>Unggah Bab (.md)</span>
                  </button>
                </MikuCard>
              )}

              <ReaderView
                key={subject.slug}
                chapters={chapters}
                subjectSlug={subject.slug}
                accentName={subject.accent}
                selectedChapterId={activeChapterId}
                onChapterChange={chapterId =>
                  setSelectedChapter({ slug: subject.slug, id: chapterId })
                }
                onStartQuizTopic={() => handleTabChange('quiz')}
              />
            </div>
          )}

          {/* Tab 3: CBT Quiz (kept mounted so active quiz session persists across tab switches) */}
          <div className={currentTab === 'quiz' ? 'block' : 'hidden'}>
            <CBTQuiz
              subjectSlug={subject.slug}
              subjectName={subject.name}
              questions={questions}
              onFinish={() => handleTabChange('materials')}
            />
          </div>

          {currentTab === 'sandbox' && isAlpro && <PHPSandbox />}
          {currentTab === 'sql' && isBasdat && <SQLSandbox />}
        </>
      )}

      {isUploadModalOpen && (
        <UploadChapterModal
          isOpen={isUploadModalOpen}
          onClose={() => setIsUploadModalOpen(false)}
          subjectSlug={subject.slug}
          subjectName={subject.name}
          existingChapters={chapters}
          onUploadSuccess={newChapter => {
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
