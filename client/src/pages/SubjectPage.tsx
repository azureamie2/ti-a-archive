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
  deleteLearningMaterial,
  fetchUserProgress,
  markChapterComplete
} from '../lib/api';
import { ReaderView } from '../components/ReaderView';
import { CBTQuiz } from '../components/CBTQuiz';
import { SQLSandbox } from '../components/SQLSandbox';
import { PHPSandbox } from '../components/PHPSandbox';
import { UploadChapterModal } from '../components/UploadChapterModal';
import { UploadMaterialModal } from '../components/UploadMaterialModal';
import {
  MikuCard,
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
  onOpenAuth?: () => void;
  onPointsEarned?: (newTotalPoints: number) => void;
}

export const SubjectPage: React.FC<SubjectPageProps> = ({
  subjects,
  subjectsLoading = false,
  user,
  onSubjectsChange,
  onOpenAuth,
  onPointsEarned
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
  const [completedChapterIds, setCompletedChapterIds] = useState<string[]>([]);
  const [pointsNotice, setPointsNotice] = useState<string | null>(null);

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
    setPointsNotice(null);
    loadSubjectData(slug);
  }, [slug, loadSubjectData]);

  useEffect(() => {
    if (effectiveUser) {
      fetchUserProgress()
        .then(summary => {
          if (summary) setCompletedChapterIds(summary.completedChapters || []);
        })
        .catch(() => {});
    } else {
      setCompletedChapterIds([]);
    }
  }, [effectiveUser?.id]);

  const handleMarkChapterComplete = async (chapterId: string) => {
    if (!effectiveUser) {
      onOpenAuth?.();
      return;
    }
    try {
      const res = await markChapterComplete(chapterId);
      setCompletedChapterIds(prev => (prev.includes(chapterId) ? prev : [...prev, chapterId]));
      if (res.pointsAdded > 0) {
        setPointsNotice(
          `+${res.pointsAdded} poin Leaderboard ditambahkan. Total poin: ${res.totalPoints}.`
        );
        onPointsEarned?.(res.totalPoints);
      }
    } catch {
      // ignore transient error
    }
  };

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
        <h1 className="sr-only">Mata kuliah tidak ditemukan</h1>
        <MikuStateCard
          kind="empty"
          title="Mata kuliah tidak ditemukan"
          description="Tautan mata kuliah mungkin sudah berubah atau belum tersedia di kurikulum aktif."
        />
        <div className="text-center">
          <Link
            to="/"
            className="miku-press min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-miku-primary text-miku-on-primary text-sm font-semibold hover:opacity-90"
          >
            <ChevronLeft size={16} aria-hidden="true" />
            <span>Kembali ke Beranda</span>
          </Link>
        </div>
      </div>
    );
  }

  const sectionLabel = subject.section === 'post-uts' ? 'Post-UTS' : 'Pre-UTS';

  const filteredMaterials = materials.filter(
    m =>
      m.title.toLowerCase().includes(searchFilter.toLowerCase()) ||
      m.file_format.toLowerCase().includes(searchFilter.toLowerCase()) ||
      m.filename.toLowerCase().includes(searchFilter.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <div className="rounded-lg bg-miku-solid p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/"
            className="miku-press min-h-[44px] inline-flex items-center gap-1.5 px-3.5 rounded-lg bg-miku-chip hover:bg-miku-elevated text-sm font-medium text-miku-text"
          >
            <ChevronLeft size={16} aria-hidden="true" className="text-miku-primary" />
            <span>Beranda</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2 text-[13px] tabular-nums text-miku-muted">
            <span>
              Semester {subject.semester || 1} · {sectionLabel}
            </span>
            {subject.code && (
              <span className="px-2.5 py-0.5 rounded-md bg-miku-chip text-miku-text font-mono font-semibold">
                {subject.code}
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <h1 className="text-2xl sm:text-[28px] font-bold tracking-[-0.02em] text-miku-text leading-tight">
              {subject.name}
            </h1>
            <p className="text-sm sm:text-[15px] text-miku-muted max-w-2xl leading-relaxed">
              {subject.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0 text-[13px] tabular-nums">
            <span className="px-3 py-1.5 rounded-md bg-miku-chip text-miku-text font-medium">
              {materials.length} berkas
            </span>
            <span className="px-3 py-1.5 rounded-md bg-miku-chip text-miku-text font-medium">
              {chapters.length} bab
            </span>
            <span className="px-3 py-1.5 rounded-md bg-miku-primary-container text-miku-on-primary-container font-semibold">
              {questions.length} soal CBT
            </span>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto pb-1">
        <MikuSegmentedControl
          ariaLabel="Pilih bagian pembelajaran mata kuliah"
          options={tabOptions}
          value={currentTab}
          onChange={handleTabChange}
          className="w-full"
        />
      </div>

      {pointsNotice && (
        <div
          role="status"
          className="px-4 py-3 rounded-lg bg-miku-primary-container text-miku-on-primary-container text-sm font-semibold"
        >
          {pointsNotice}
        </div>
      )}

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
          {currentTab === 'materials' && (
            <div className="space-y-4">
              {isAdmin && (
                <MikuCard className="px-4 py-3.5 bg-miku-solid flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="text-sm font-medium text-miku-text">
                    Mode Admin: unggah atau hapus berkas modul mata kuliah ini.
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsMaterialUploadOpen(true)}
                    className="miku-press min-h-[44px] inline-flex items-center justify-center gap-2 px-4 rounded-lg bg-miku-primary text-miku-on-primary text-sm font-semibold hover:opacity-90 shrink-0"
                  >
                    <Upload size={15} aria-hidden="true" />
                    <span>Unggah Bahan Kuliah</span>
                  </button>
                </MikuCard>
              )}

              <MikuCard className="p-3.5 bg-miku-solid flex flex-col sm:flex-row sm:items-center justify-between gap-3">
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
                    className="w-full min-h-[44px] bg-miku-chip rounded-lg pl-10 pr-3.5 py-2 text-sm text-miku-text placeholder:text-miku-muted"
                  />
                </div>
                <span className="text-[13px] tabular-nums text-miku-muted px-2">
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
                      ? 'bg-miku-error-bg text-miku-error'
                      : isPpt
                        ? 'bg-miku-warning-bg text-miku-warning'
                        : 'bg-miku-primary-container text-miku-on-primary-container';

                    return (
                      <div
                        key={mat.id}
                        className={`bg-miku-solid hover:bg-miku-elevated ${radiusClass} p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 transition-colors overflow-hidden`}
                      >
                        <div className="flex items-start sm:items-center gap-3.5 min-w-0 flex-1 overflow-hidden">
                          <span
                            className={`w-11 h-11 rounded-lg flex items-center justify-center font-mono text-xs font-bold shrink-0 ${formatBadgeClass}`}
                          >
                            {mat.file_format}
                          </span>
                          <div className="min-w-0 flex-1 pr-2">
                            <div className="text-[15px] font-semibold text-miku-text break-words leading-snug">
                              {mat.title}
                            </div>
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[13px] tabular-nums text-miku-muted mt-1">
                              <span className="shrink-0">{mat.file_size}</span>
                              <span aria-hidden="true">·</span>
                              <span className="break-all sm:truncate">{mat.filename}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                          <a
                            href={`/api/materials/download/${mat.id}`}
                            download
                            className="miku-press min-h-[44px] inline-flex items-center gap-2 px-4 rounded-lg bg-miku-primary-container hover:bg-miku-primary text-miku-on-primary-container hover:text-miku-on-primary text-sm font-semibold"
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
                              className="miku-press w-11 h-11 rounded-lg bg-miku-chip hover:bg-miku-error-bg text-miku-muted hover:text-miku-error inline-flex items-center justify-center disabled:opacity-40"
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

          {currentTab === 'explanations' && (
            <div className="space-y-4">
              {isAdmin && (
                <MikuCard className="px-4 py-3.5 bg-miku-solid flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="text-sm font-medium text-miku-text">
                    Mode Admin: unggah atau perbarui berkas ringkasan bab (.md).
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsUploadModalOpen(true)}
                    className="miku-press min-h-[44px] inline-flex items-center justify-center gap-2 px-4 rounded-lg bg-miku-primary text-miku-on-primary text-sm font-semibold hover:opacity-90 shrink-0"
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
                completedChapterIds={completedChapterIds}
                onMarkChapterComplete={handleMarkChapterComplete}
                isLoggedIn={Boolean(effectiveUser)}
                onOpenAuth={onOpenAuth}
              />
            </div>
          )}

          <div className={currentTab === 'quiz' ? 'block' : 'hidden'}>
            <CBTQuiz
              subjectSlug={subject.slug}
              subjectName={subject.name}
              questions={questions}
              onFinish={() => handleTabChange('materials')}
              onPointsEarned={onPointsEarned}
            />
          </div>

          {currentTab === 'sandbox' && isAlpro && (
            <PHPSandbox user={effectiveUser} onPointsEarned={onPointsEarned} />
          )}
          {currentTab === 'sql' && isBasdat && (
            <SQLSandbox
              user={effectiveUser}
              onOpenAuth={onOpenAuth}
              onPointsEarned={onPointsEarned}
            />
          )}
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
