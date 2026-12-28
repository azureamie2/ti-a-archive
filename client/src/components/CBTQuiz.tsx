import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import {
  Timer,
  CheckCircle2,
  XCircle,
  HelpCircle,
  ChevronRight,
  ChevronLeft,
  RotateCcw,
  Bookmark,
  Award,
  AlertTriangle,
  Play,
  Clock,
  BookOpen,
  AlertCircle,
  Lightbulb,
  Scissors,
  Trophy,
  Flag,
  X
} from 'lucide-react';
import type { Question, AnswerItem, QuizEvaluationResult } from '../types';
import {
  evaluateQuiz,
  fetchQuiz,
  fetchQuizHint,
  reportQuizQuestion,
  type CbtHint
} from '../lib/api';
import { MikuSegmentedControl, MikuStateCard } from './MikuUI';

interface CBTQuizProps {
  subjectSlug: string;
  subjectName: string;
  questions: Question[];
  onFinish?: () => void;
  onPointsEarned?: (newTotalPoints: number) => void;
}

export const CBTQuiz: React.FC<CBTQuizProps> = ({
  subjectSlug,
  subjectName,
  questions,
  onFinish,
  onPointsEarned
}) => {
  const STORAGE_KEY = `studyhub_cbt_${subjectSlug}`;
  const TOTAL_TIME = 60 * 60;

  const [mode, setMode] = useState<'exam' | 'practice'>('exam');
  const [practiceQuestions, setPracticeQuestions] = useState<Question[] | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [flaggedQuestions, setFlaggedQuestions] = useState<Record<string, boolean>>({});
  const [timeLeft, setTimeLeft] = useState(TOTAL_TIME);
  const [isStarted, setIsStarted] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [result, setResult] = useState<QuizEvaluationResult | null>(null);
  const [showPracticeRationale, setShowPracticeRationale] = useState<Record<string, boolean>>({});
  const [hintsByQuestion, setHintsByQuestion] = useState<Record<string, CbtHint>>({});
  const [hintLevels, setHintLevels] = useState<Record<string, number>>({});
  const [loadingHintId, setLoadingHintId] = useState<string | null>(null);
  const [reportTarget, setReportTarget] = useState<Question | null>(null);
  const [reportReason, setReportReason] = useState('');
  const [reportSubmitting, setReportSubmitting] = useState(false);
  const [reportError, setReportError] = useState<string | null>(null);
  const [reportedQuestions, setReportedQuestions] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (mode !== 'practice') return;
    if (practiceQuestions && practiceQuestions.length > 0) return;
    let cancelled = false;
    fetchQuiz(subjectSlug, 'practice', 40)
      .then(qs => {
        if (!cancelled) setPracticeQuestions(qs);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [mode, subjectSlug, practiceQuestions]);

  const activeQuestions =
    mode === 'practice' && practiceQuestions && practiceQuestions.length > 0
      ? practiceQuestions
      : questions;

  useEffect(() => {
    try {
      const savedRaw = sessionStorage.getItem(STORAGE_KEY);
      if (!savedRaw) return;
      const saved = JSON.parse(savedRaw);
      if (saved && saved.isStarted) {
        setMode(saved.mode || 'exam');
        setCurrentIndex(saved.currentIndex || 0);
        setSelectedAnswers(saved.selectedAnswers || {});
        setFlaggedQuestions(saved.flaggedQuestions || {});
        setIsSubmitted(!!saved.isSubmitted);
        setResult(saved.result || null);
        setIsStarted(true);

        if (saved.mode === 'exam' && !saved.isSubmitted) {
          const elapsed = Math.floor((Date.now() - (saved.timestamp || Date.now())) / 1000);
          const remaining = Math.max(0, (saved.timeLeft || TOTAL_TIME) - elapsed);
          setTimeLeft(remaining);
        } else {
          setTimeLeft(saved.timeLeft || TOTAL_TIME);
        }
      }
    } catch {
      // ignore storage parse error
    }
  }, [subjectSlug, STORAGE_KEY, TOTAL_TIME]);

  useEffect(() => {
    if (!isStarted) return;
    try {
      sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          isStarted,
          mode,
          currentIndex,
          selectedAnswers,
          flaggedQuestions,
          timeLeft,
          isSubmitted,
          result,
          timestamp: Date.now()
        })
      );
    } catch {
      // ignore storage quota
    }
  }, [
    isStarted,
    mode,
    currentIndex,
    selectedAnswers,
    flaggedQuestions,
    timeLeft,
    isSubmitted,
    result,
    STORAGE_KEY
  ]);

  useEffect(() => {
    if (!isStarted || mode !== 'exam' || isSubmitted) return;

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmitQuiz();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isStarted, mode, isSubmitted]);

  const formatTimer = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    if (hours > 0) {
      return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSelectOption = (questionId: string, optionIndex: number) => {
    if (isSubmitted) return;
    setSelectedAnswers(prev => ({ ...prev, [questionId]: optionIndex }));
  };

  const handleRevealRationale = (questionId: string) => {
    setShowPracticeRationale(prev => ({ ...prev, [questionId]: true }));
  };

  const handleToggleFlag = (questionId: string) => {
    setFlaggedQuestions(prev => ({ ...prev, [questionId]: !prev[questionId] }));
  };

  const handleRequestHint = async (questionId: string) => {
    const currentLevel = hintLevels[questionId] || 0;
    if (currentLevel >= 2) return;

    if (hintsByQuestion[questionId]) {
      setHintLevels(prev => ({ ...prev, [questionId]: Math.min(2, currentLevel + 1) }));
      return;
    }

    setLoadingHintId(questionId);
    try {
      const hintData = await fetchQuizHint(questionId);
      setHintsByQuestion(prev => ({ ...prev, [questionId]: hintData }));
      setHintLevels(prev => ({ ...prev, [questionId]: 1 }));
    } catch {
      // ignore hint error
    } finally {
      setLoadingHintId(null);
    }
  };

  const openReportQuestion = (question: Question) => {
    setReportTarget(question);
    setReportReason('');
    setReportError(null);
  };

  const closeReportQuestion = () => {
    if (reportSubmitting) return;
    setReportTarget(null);
    setReportReason('');
    setReportError(null);
  };

  useEffect(() => {
    if (!reportTarget) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !reportSubmitting) {
        setReportTarget(null);
        setReportReason('');
        setReportError(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [reportTarget, reportSubmitting]);

  const handleSubmitReport = async () => {
    if (!reportTarget || reportSubmitting) return;
    const trimmedReason = reportReason.trim();
    if (!trimmedReason) {
      setReportError('Tuliskan alasan laporan terlebih dahulu.');
      return;
    }
    setReportSubmitting(true);
    setReportError(null);
    try {
      await reportQuizQuestion(reportTarget.id, trimmedReason);
      setReportedQuestions(prev => ({ ...prev, [reportTarget.id]: true }));
      setReportTarget(null);
      setReportReason('');
    } catch (err) {
      setReportError(
        err instanceof Error ? err.message : 'Gagal mengirim laporan soal. Coba lagi nanti.'
      );
    } finally {
      setReportSubmitting(false);
    }
  };

  const handleSubmitQuiz = async () => {
    if (isSubmitted || loading) return;
    setLoading(true);
    setSubmitError(null);

    const answersPayload: AnswerItem[] = activeQuestions.map(q => ({
      questionId: q.id,
      selectedOptionIndex: selectedAnswers[q.id] !== undefined ? selectedAnswers[q.id] : -1
    }));

    const timeSpent = TOTAL_TIME - timeLeft;

    try {
      const evaluation = await evaluateQuiz(
        subjectSlug,
        answersPayload,
        mode,
        timeSpent > 0 ? timeSpent : 30
      );
      setResult(evaluation);
      setIsSubmitted(true);

      if (
        evaluation.leaderboardPointsAdded &&
        evaluation.leaderboardPointsAdded > 0 &&
        evaluation.leaderboardTotalPoints !== undefined
      ) {
        onPointsEarned?.(evaluation.leaderboardTotalPoints);
      }

      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (evaluation.score >= 70 && !prefersReduced) {
        confetti({
          particleCount: 65,
          spread: 65,
          origin: { y: 0.65 },
          colors: ['#82D5C8', '#39C5BB', '#DDE4E1']
        });
      }
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Gagal menilai jawaban. Periksa koneksi lalu coba lagi.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setIsSubmitted(false);
    setResult(null);
    setSubmitError(null);
    setSelectedAnswers({});
    setFlaggedQuestions({});
    setShowPracticeRationale({});
    setHintLevels({});
    setCurrentIndex(0);
    setTimeLeft(TOTAL_TIME);
    setIsStarted(false);
  };

  if (!activeQuestions || activeQuestions.length === 0) {
    return (
      <MikuStateCard
        kind="empty"
        title="Bank soal CBT belum tersedia"
        description="Soal latihan untuk mata kuliah ini sedang dipersiapkan. Anda dapat mempelajari modul unduhan atau ringkasan bab terlebih dahulu."
        actionLabel={onFinish ? 'Kembali ke Bahan Kuliah' : undefined}
        onAction={onFinish}
      />
    );
  }

  const currentQ = activeQuestions[currentIndex] || activeQuestions[0];

  if (isSubmitted && result) {
    return (
      <div className="space-y-5 max-w-4xl mx-auto">
        <div className="rounded-lg bg-miku-solid p-5 sm:p-7 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-miku-border">
            <div className="space-y-1">
              <div className="text-[13px] font-semibold text-miku-primary">Hasil Evaluasi CBT</div>
              <h2 className="text-2xl font-bold text-miku-text tracking-[-0.02em]">
                {subjectName}
              </h2>
              <p className="text-[13px] text-miku-muted">
                Mode: {mode === 'exam' ? 'Simulasi Ujian (Timer 60 Menit)' : 'Latihan Mandiri'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <img
                src={result.score >= 70 ? '/images/miku/chibi-cheer.webp' : '/images/miku/chibi-retry.webp'}
                alt={result.score >= 70 ? 'Ilustrasi Miku merayakan kelulusan kuis' : 'Ilustrasi Miku menyemangati latihan ulang'}
                width={112}
                height={63}
                className="w-24 sm:w-28 h-auto rounded-lg object-cover shrink-0"
              />
              <div className="text-center px-5 py-3 rounded-lg bg-miku-chip">
                <div className="text-xs text-miku-muted">Skor Akhir</div>
                <div
                  className={`text-3xl font-bold tabular-nums ${
                    result.score >= 70 ? 'text-miku-mint' : 'text-miku-warning'
                  }`}
                >
                  {result.score}%
                </div>
              </div>
              <div className="text-center px-5 py-3 rounded-lg bg-miku-chip">
                <div className="text-xs text-miku-muted">Ketepatan</div>
                <div className="text-xl font-bold text-miku-text tabular-nums mt-1">
                  {result.correctCount} / {result.totalQuestions}
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-4 rounded-lg bg-miku-chip">
              <span className="text-xs text-miku-muted">Status Kelulusan KKM</span>
              <div className="flex items-center gap-2 mt-1.5">
                {result.isPassed ? (
                  <>
                    <CheckCircle2 size={18} aria-hidden="true" className="text-miku-mint shrink-0" />
                    <span className="font-semibold text-miku-mint text-sm">Memenuhi KKM (&ge; 70)</span>
                  </>
                ) : (
                  <>
                    <AlertTriangle size={18} aria-hidden="true" className="text-miku-warning shrink-0" />
                    <span className="font-semibold text-miku-warning text-sm">Perlu Latihan (&lt; 70)</span>
                  </>
                )}
              </div>
            </div>

            <div className="p-4 rounded-lg bg-miku-chip">
              <span className="text-xs text-miku-muted">Durasi Pengerjaan</span>
              <div className="font-mono text-miku-text font-semibold text-sm mt-1.5 tabular-nums">
                {formatTimer(result.timeSpentSeconds)}
              </div>
            </div>

            <div className="p-4 rounded-lg bg-miku-chip">
              <span className="text-xs text-miku-muted">Akumulasi Poin</span>
              <div className="font-semibold text-miku-text text-sm mt-1.5 tabular-nums">
                {result.earnedPoints} / {result.totalPoints} poin
              </div>
            </div>
          </div>

          {result.leaderboardPointsAdded !== undefined && result.leaderboardPointsAdded > 0 && (
            <div
              role="status"
              className="p-3.5 rounded-lg bg-miku-primary-container text-miku-on-primary-container text-sm font-semibold flex items-center gap-2.5"
            >
              <Trophy size={16} aria-hidden="true" className="shrink-0" />
              <span>
                +{result.leaderboardPointsAdded} poin Leaderboard ditambahkan ke akunmu. Total poin sekarang:{' '}
                <strong className="tabular-nums">{result.leaderboardTotalPoints}</strong>.
              </span>
            </div>
          )}

          {result.weakTopics && result.weakTopics.length > 0 && (
            <div className="p-4 rounded-lg bg-miku-warning-bg space-y-2">
              <div className="flex items-center gap-2 text-miku-warning font-semibold text-sm">
                <AlertTriangle size={16} aria-hidden="true" />
                <span>Topik yang perlu diulang sebelum ujian:</span>
              </div>
              <div className="space-y-1.5">
                {result.weakTopics.map(w => (
                  <div
                    key={w.topic}
                    className="flex flex-wrap items-center justify-between gap-2 text-[13px] text-miku-text"
                  >
                    <span>{w.topic}</span>
                    <span className="tabular-nums text-miku-warning font-semibold">
                      Akurasi {w.accuracy}% ({w.correct}/{w.total})
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-miku-border">
            <button
              type="button"
              onClick={handleReset}
              className="miku-press min-h-[44px] inline-flex items-center gap-2 px-4 rounded-lg bg-miku-chip hover:bg-miku-elevated text-sm font-semibold text-miku-text"
            >
              <RotateCcw size={15} aria-hidden="true" />
              <span>Ulangi Kuis</span>
            </button>
            {onFinish && (
              <button
                type="button"
                onClick={onFinish}
                className="miku-press min-h-[44px] inline-flex items-center gap-2 px-5 rounded-lg bg-miku-primary text-miku-on-primary text-sm font-semibold hover:opacity-90"
              >
                <span>Kembali ke Bahan Kuliah</span>
              </button>
            )}
          </div>
        </div>

        <div className="rounded-lg bg-miku-solid p-5 sm:p-7 space-y-5">
          <div className="flex items-center justify-between border-b border-miku-border pb-4">
            <h3 className="font-bold text-miku-text text-base">Pembahasan Tiap Soal</h3>
            <span className="text-[13px] tabular-nums text-miku-muted">
              {result.breakdown.length} soal dinilai
            </span>
          </div>

          <div className="space-y-4">
            {result.breakdown.map((item, idx) => {
              const origQ = activeQuestions.find(q => q.id === item.questionId);
              return (
                <div
                  key={item.questionId}
                  className="p-5 rounded-lg bg-miku-elevated space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`w-7 h-7 rounded-md flex items-center justify-center tabular-nums text-xs font-bold shrink-0 ${
                          item.isCorrect
                            ? 'bg-miku-mint-bg text-miku-mint'
                            : 'bg-miku-error-bg text-miku-error'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <span className="text-[13px] font-medium text-miku-muted truncate">
                        {item.subtopic}
                      </span>
                    </div>
                    <span
                      className={`text-xs font-semibold px-2.5 py-1 rounded-md shrink-0 tabular-nums ${
                        item.isCorrect
                          ? 'bg-miku-mint-bg text-miku-mint'
                          : 'bg-miku-error-bg text-miku-error'
                      }`}
                    >
                      {item.isCorrect ? 'Benar (+10)' : 'Salah (0)'}
                    </span>
                  </div>

                  <p className="text-[15px] font-semibold text-miku-text leading-relaxed">
                    {item.questionText}
                  </p>

                  {item.codeSnippet && (
                    <pre className="p-3.5 rounded-lg bg-[#16171C] font-mono text-[13px] text-[#E2E4E9] overflow-x-auto">
                      <code>{item.codeSnippet}</code>
                    </pre>
                  )}

                  {origQ && (
                    <div className="space-y-1.5">
                      {origQ.options.map((opt, oIdx) => {
                        const isChosen = item.selectedOptionIndex === oIdx;
                        const isTheCorrectOne = item.correctIndex === oIdx;

                        let style = 'bg-miku-solid text-miku-muted';
                        if (isTheCorrectOne) {
                          style = 'bg-miku-mint-bg text-miku-mint font-semibold';
                        } else if (isChosen && !item.isCorrect) {
                          style = 'bg-miku-error-bg text-miku-error font-semibold';
                        }

                        return (
                          <div
                            key={oIdx}
                            className={`px-3.5 py-2.5 rounded-md text-sm flex items-center justify-between gap-2 ${style}`}
                          >
                            <span>
                              {String.fromCharCode(65 + oIdx)}. {opt}
                            </span>
                            {isTheCorrectOne && (
                              <CheckCircle2 size={15} aria-hidden="true" className="shrink-0" />
                            )}
                            {isChosen && !item.isCorrect && (
                              <XCircle size={15} aria-hidden="true" className="shrink-0" />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <div className="p-3.5 rounded-md bg-miku-solid text-sm text-miku-text leading-relaxed">
                    <span className="font-semibold text-miku-primary">Pembahasan: </span>
                    <span>{item.explanation}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  if (!isStarted && !isSubmitted) {
    return (
      <div className="max-w-3xl mx-auto">
        <div className="rounded-lg bg-miku-solid p-5 sm:p-7 space-y-6">
          <div className="space-y-1.5">
            <div className="text-[13px] font-semibold text-miku-primary">
              Simulasi Ujian Computer Based Test (CBT)
            </div>
            <h2 className="text-2xl font-bold text-miku-text tracking-[-0.02em]">
              {subjectName}
            </h2>
            <p className="text-sm sm:text-[15px] text-miku-muted leading-relaxed">
              Uji pemahaman materi dengan bank soal kurikulum beserta pembahasan untuk setiap butir pertanyaan.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 py-3 border-y border-miku-border text-sm">
            <div className="flex items-center gap-2 text-miku-text">
              <HelpCircle size={16} aria-hidden="true" className="text-miku-primary shrink-0" />
              <span className="text-miku-muted">Jumlah soal:</span>
              <strong className="tabular-nums">{questions.length} butir</strong>
            </div>
            <div className="flex items-center gap-2 text-miku-text">
              <Clock size={16} aria-hidden="true" className="text-miku-primary shrink-0" />
              <span className="text-miku-muted">Batas waktu:</span>
              <strong>60 menit</strong>
            </div>
            <div className="flex items-center gap-2 text-miku-text">
              <Award size={16} aria-hidden="true" className="text-miku-primary shrink-0" />
              <span className="text-miku-muted">Standar KKM:</span>
              <strong>Nilai &ge; 70</strong>
            </div>
          </div>

          <div className="space-y-3">
            <div className="text-sm font-semibold text-miku-text">Pilih mode pengerjaan</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                aria-pressed={mode === 'exam'}
                onClick={() => setMode('exam')}
                className={`miku-press p-4 rounded-lg text-left transition-colors ${
                  mode === 'exam'
                    ? 'bg-miku-primary-container text-miku-on-primary-container ring-1 ring-miku-primary/50'
                    : 'bg-miku-chip text-miku-text hover:bg-miku-elevated'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-semibold text-sm">Mode Simulasi Ujian</span>
                  {mode === 'exam' && <CheckCircle2 size={17} aria-hidden="true" />}
                </div>
                <p className="text-[13px] opacity-90 leading-relaxed">
                  Timer 60 menit berjalan mundur. Skor dan pembahasan ditampilkan setelah kuis dikumpulkan.
                </p>
              </button>

              <button
                type="button"
                aria-pressed={mode === 'practice'}
                onClick={() => setMode('practice')}
                className={`miku-press p-4 rounded-lg text-left transition-colors ${
                  mode === 'practice'
                    ? 'bg-miku-primary-container text-miku-on-primary-container ring-1 ring-miku-primary/50'
                    : 'bg-miku-chip text-miku-text hover:bg-miku-elevated'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-semibold text-sm">Mode Latihan Mandiri</span>
                  {mode === 'practice' && <CheckCircle2 size={17} aria-hidden="true" />}
                </div>
                <p className="text-[13px] opacity-90 leading-relaxed">
                  Tanpa batas waktu. Anda dapat memeriksa kebenaran dan pembahasan konsep langsung per soal.
                </p>
              </button>
            </div>
          </div>

          <div className="p-4 rounded-lg bg-miku-chip flex items-start gap-2.5 text-[13px] text-miku-muted">
            <BookOpen size={16} aria-hidden="true" className="text-miku-primary shrink-0 mt-0.5" />
            <span>
              <strong className="text-miku-text">Bebas pindah tab:</strong> progres jawaban tersimpan selama sesi berlangsung, sehingga Anda tetap bisa menengok ringkasan bab atau modul kuliah.
            </span>
          </div>

          <button
            type="button"
            onClick={() => setIsStarted(true)}
            className="miku-press w-full sm:w-auto min-h-[46px] px-7 py-3 rounded-lg bg-miku-primary text-miku-on-primary font-semibold text-sm hover:opacity-90 inline-flex items-center justify-center gap-2"
          >
            <Play size={16} aria-hidden="true" fill="currentColor" />
            <span>Mulai Kuis CBT</span>
          </button>
        </div>
      </div>
    );
  }

  const switchMode = (newMode: 'exam' | 'practice') => {
    if (newMode === mode) return;
    if (Object.keys(selectedAnswers).length > 0) {
      if (!window.confirm('Mengganti mode akan mengulang kuis dari awal. Lanjutkan?')) return;
    }
    setMode(newMode);
    handleReset();
  };

  const currentHintLevel = hintLevels[currentQ.id] || 0;
  const currentHint = hintsByQuestion[currentQ.id];

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="rounded-lg bg-miku-solid p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <MikuSegmentedControl
          ariaLabel="Mode pengerjaan kuis"
          value={mode}
          onChange={switchMode}
          compact
          options={[
            { value: 'exam', label: 'Simulasi Ujian', shortLabel: 'Ujian' },
            { value: 'practice', label: 'Latihan Mandiri', shortLabel: 'Latihan' }
          ]}
        />

        <div className="flex items-center justify-between sm:justify-end gap-2">
          {mode === 'exam' && (
            <div className="min-h-[44px] inline-flex items-center gap-2 px-3.5 rounded-lg bg-miku-chip font-mono text-sm">
              <Timer size={15} aria-hidden="true" className="text-miku-primary" />
              <span
                className={`font-bold tabular-nums ${
                  timeLeft < 180 ? 'text-miku-error' : 'text-miku-text'
                }`}
              >
                {formatTimer(timeLeft)}
              </span>
            </div>
          )}

          {mode === 'practice' && (
            <button
              type="button"
              disabled={reportedQuestions[currentQ.id]}
              onClick={() => openReportQuestion(currentQ)}
              className={`miku-press min-h-[44px] inline-flex items-center gap-1.5 px-3.5 rounded-lg text-sm font-semibold transition-colors ${
                reportedQuestions[currentQ.id]
                  ? 'bg-miku-mint-bg text-miku-mint'
                  : 'bg-miku-chip text-miku-text hover:bg-miku-elevated'
              }`}
            >
              <Flag size={15} aria-hidden="true" />
              <span>{reportedQuestions[currentQ.id] ? 'Dilaporkan' : 'Laporkan Soal'}</span>
            </button>
          )}

          <button
            type="button"
            aria-pressed={!!flaggedQuestions[currentQ.id]}
            onClick={() => handleToggleFlag(currentQ.id)}
            className={`miku-press min-h-[44px] inline-flex items-center gap-1.5 px-3.5 rounded-lg text-sm font-semibold transition-colors ${
              flaggedQuestions[currentQ.id]
                ? 'bg-miku-warning-bg text-miku-warning'
                : 'bg-miku-chip text-miku-text hover:bg-miku-elevated'
            }`}
          >
            <Bookmark size={15} aria-hidden="true" />
            <span>{flaggedQuestions[currentQ.id] ? 'Ditandai' : 'Tandai Soal'}</span>
          </button>
        </div>
      </div>

      {submitError && (
        <div
          role="alert"
          className="p-4 rounded-lg bg-miku-error-bg text-miku-error text-sm flex items-center gap-2.5"
        >
          <AlertCircle size={16} aria-hidden="true" className="shrink-0" />
          <span>{submitError}</span>
        </div>
      )}

      <div className="rounded-lg bg-miku-solid p-5 sm:p-7 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-miku-border">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[13px] tabular-nums font-semibold px-2.5 py-1 rounded-md bg-miku-primary-container text-miku-on-primary-container">
              Soal {currentIndex + 1} / {activeQuestions.length}
            </span>
            <span className="text-[13px] text-miku-muted">{currentQ.subtopic}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={loadingHintId === currentQ.id || currentHintLevel >= 2}
              onClick={() => handleRequestHint(currentQ.id)}
              className="miku-press min-h-[44px] inline-flex items-center gap-1.5 px-3.5 rounded-lg bg-miku-warning-bg text-miku-warning text-[13px] font-semibold hover:opacity-90 disabled:opacity-50"
            >
              {currentHintLevel === 0 ? (
                <>
                  <Lightbulb size={14} aria-hidden="true" />
                  <span>{loadingHintId === currentQ.id ? 'Memuat...' : 'Petunjuk (1/2)'}</span>
                </>
              ) : currentHintLevel === 1 ? (
                <>
                  <Scissors size={14} aria-hidden="true" />
                  <span>Eliminasi 1 Opsi (2/2)</span>
                </>
              ) : (
                <>
                  <Lightbulb size={14} aria-hidden="true" />
                  <span>Petunjuk Aktif (2/2)</span>
                </>
              )}
            </button>

            <span className="text-[13px] tabular-nums font-semibold text-miku-primary">
              +{currentQ.points} poin
            </span>
          </div>
        </div>

        {currentHintLevel >= 1 && currentHint && (
          <div className="p-4 rounded-lg bg-miku-warning-bg text-sm space-y-1.5">
            <div className="font-semibold text-miku-warning flex items-center gap-1.5">
              <Lightbulb size={15} aria-hidden="true" />
              <span>Petunjuk Konsep (Tanpa Spoiler)</span>
            </div>
            <p className="text-miku-text leading-relaxed">{currentHint.conceptHint}</p>
            {currentHintLevel >= 2 && currentHint.eliminatedOptionIndex >= 0 && (
              <p className="text-[13px] font-semibold text-miku-warning pt-1">
                Petunjuk 2/2: Opsi {String.fromCharCode(65 + currentHint.eliminatedOptionIndex)} sudah dicoret karena bukan jawaban yang tepat.
              </p>
            )}
          </div>
        )}

        <div className="text-base sm:text-[17px] font-semibold text-miku-text leading-relaxed">
          {currentQ.question_text}
        </div>

        {currentQ.code_snippet && (
          <pre className="p-4 rounded-lg bg-[#16171C] font-mono text-[13px] text-[#E2E4E9] overflow-x-auto leading-relaxed">
            <code>{currentQ.code_snippet}</code>
          </pre>
        )}

        <div className="space-y-2.5">
          {currentQ.options.map((opt, oIdx) => {
            const isChosen = selectedAnswers[currentQ.id] === oIdx;
            const showRationale = mode === 'practice' && showPracticeRationale[currentQ.id];
            const isCorrectAnswer = currentQ.correct_index === oIdx;
            const isEliminated =
              currentHintLevel >= 2 &&
              currentHint?.eliminatedOptionIndex === oIdx &&
              !showRationale;

            let tileClasses = 'bg-miku-elevated hover:bg-miku-chip text-miku-text';
            let letterClasses = 'bg-miku-chip text-miku-text';

            if (isEliminated) {
              tileClasses = 'bg-miku-chip text-miku-muted opacity-55 line-through';
              letterClasses = 'bg-miku-solid text-miku-muted';
            } else if (isChosen && !showRationale) {
              tileClasses =
                'bg-miku-primary-container text-miku-on-primary-container font-semibold ring-1 ring-miku-primary/50';
              letterClasses = 'bg-miku-primary text-miku-on-primary font-bold';
            } else if (showRationale) {
              if (isCorrectAnswer) {
                tileClasses = 'bg-miku-mint-bg text-miku-mint font-semibold';
                letterClasses = 'bg-miku-mint text-miku-on-primary font-bold';
              } else if (isChosen && !isCorrectAnswer) {
                tileClasses = 'bg-miku-error-bg text-miku-error font-semibold';
                letterClasses = 'bg-miku-error text-miku-on-primary font-bold';
              }
            }

            return (
              <button
                key={oIdx}
                type="button"
                aria-pressed={isChosen}
                onClick={() => handleSelectOption(currentQ.id, oIdx)}
                className={`miku-press w-full min-h-[52px] text-left p-4 rounded-lg text-[15px] transition-colors flex items-center justify-between gap-3 ${tileClasses}`}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`w-7 h-7 rounded-md flex items-center justify-center font-mono text-xs shrink-0 ${letterClasses}`}
                  >
                    {String.fromCharCode(65 + oIdx)}
                  </span>
                  <span className="pt-0.5 leading-relaxed">{opt}</span>
                </div>
                {showRationale && isCorrectAnswer && (
                  <CheckCircle2 size={18} aria-hidden="true" className="shrink-0" />
                )}
                {showRationale && isChosen && !isCorrectAnswer && (
                  <XCircle size={18} aria-hidden="true" className="shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {mode === 'practice' &&
          selectedAnswers[currentQ.id] !== undefined &&
          !showPracticeRationale[currentQ.id] && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => handleRevealRationale(currentQ.id)}
                className="miku-press min-h-[44px] px-4 rounded-lg bg-miku-primary-container hover:bg-miku-primary text-miku-on-primary-container hover:text-miku-on-primary text-sm font-semibold"
              >
                Cek Jawaban &amp; Pembahasan
              </button>
            </div>
          )}

        {mode === 'practice' && showPracticeRationale[currentQ.id] && currentQ.explanation && (
          <div className="p-4 rounded-lg bg-miku-chip text-sm text-miku-text leading-relaxed">
            <span className="font-semibold text-miku-primary">Pembahasan: </span>
            <span>{currentQ.explanation}</span>
          </div>
        )}

        <div className="flex items-center justify-between gap-3 pt-5 border-t border-miku-border">
          <button
            type="button"
            onClick={() => setCurrentIndex(prev => Math.max(0, prev - 1))}
            disabled={currentIndex === 0}
            className="miku-press min-h-[44px] inline-flex items-center gap-1.5 px-4 rounded-lg bg-miku-chip hover:bg-miku-elevated text-sm font-semibold text-miku-text disabled:opacity-35"
          >
            <ChevronLeft size={16} aria-hidden="true" />
            <span>Sebelumnya</span>
          </button>

          {currentIndex < activeQuestions.length - 1 ? (
            <button
              type="button"
              onClick={() => setCurrentIndex(prev => prev + 1)}
              className="miku-press min-h-[44px] inline-flex items-center gap-1.5 px-5 rounded-lg bg-miku-primary text-miku-on-primary text-sm font-semibold hover:opacity-90"
            >
              <span>Selanjutnya</span>
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmitQuiz}
              disabled={loading}
              className="miku-press min-h-[44px] inline-flex items-center gap-2 px-6 rounded-lg bg-miku-primary text-miku-on-primary text-sm font-semibold hover:opacity-90 disabled:opacity-50"
            >
              <CheckCircle2 size={16} aria-hidden="true" />
              <span>{loading ? 'Menilai...' : 'Kumpulkan Jawaban'}</span>
            </button>
          )}
        </div>
      </div>

      <div className="rounded-lg bg-miku-solid p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[13px] text-miku-muted">
          <span className="font-semibold text-miku-text">Navigasi Nomor Soal</span>
          <span className="tabular-nums">
            Terjawab {Object.keys(selectedAnswers).length} / {activeQuestions.length}
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {activeQuestions.map((q, idx) => {
            const answered = selectedAnswers[q.id] !== undefined;
            const flagged = flaggedQuestions[q.id];
            const isCurrent = currentIndex === idx;

            let btnClass = 'bg-miku-chip text-miku-muted hover:text-miku-text hover:bg-miku-elevated';
            if (isCurrent) {
              btnClass = 'bg-miku-primary text-miku-on-primary font-bold';
            } else if (flagged) {
              btnClass = 'bg-miku-warning-bg text-miku-warning font-semibold';
            } else if (answered) {
              btnClass = 'bg-miku-primary-container text-miku-on-primary-container font-semibold';
            }

            return (
              <button
                key={q.id}
                type="button"
                aria-label={`Soal nomor ${idx + 1}`}
                aria-current={isCurrent ? 'step' : undefined}
                onClick={() => setCurrentIndex(idx)}
                className={`miku-press w-11 h-11 rounded-lg text-sm tabular-nums transition-colors inline-flex items-center justify-center ${btnClass}`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </div>

      {reportTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60"
          role="dialog"
          aria-modal="true"
          aria-labelledby="report-question-title"
          onClick={closeReportQuestion}
        >
          <div
            className="w-full max-w-md rounded-lg bg-miku-solid p-5 sm:p-6 space-y-4"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 id="report-question-title" className="font-bold text-miku-text">
                  Laporkan Soal
                </h3>
                <p className="text-[13px] text-miku-muted mt-0.5">
                  {reportTarget.subtopic}
                </p>
              </div>
              <button
                type="button"
                onClick={closeReportQuestion}
                aria-label="Tutup dialog laporan"
                className="miku-press min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg bg-miku-chip text-miku-text hover:bg-miku-elevated"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>

            <p className="text-sm text-miku-text line-clamp-3">{reportTarget.question_text}</p>

            <div className="space-y-1.5">
              <label htmlFor="report-question-reason" className="text-sm font-semibold text-miku-text">
                Alasan laporan
              </label>
              <textarea
                id="report-question-reason"
                autoFocus
                value={reportReason}
                onChange={e => setReportReason(e.target.value)}
                rows={4}
                maxLength={1000}
                placeholder="Contoh: kunci jawaban tidak sesuai dengan pembahasan."
                className="w-full rounded-lg bg-miku-elevated text-miku-text text-sm p-3 outline-none focus:ring-1 focus:ring-miku-primary"
              />
            </div>

            {reportError && (
              <div role="alert" className="text-sm text-miku-error flex items-center gap-2">
                <AlertCircle size={15} aria-hidden="true" className="shrink-0" />
                <span>{reportError}</span>
              </div>
            )}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={closeReportQuestion}
                disabled={reportSubmitting}
                className="miku-press min-h-[44px] px-4 rounded-lg bg-miku-chip hover:bg-miku-elevated text-sm font-semibold text-miku-text disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleSubmitReport}
                disabled={reportSubmitting}
                className="miku-press min-h-[44px] px-5 rounded-lg bg-miku-primary text-miku-on-primary text-sm font-semibold hover:opacity-90 disabled:opacity-50"
              >
                {reportSubmitting ? 'Mengirim...' : 'Kirim Laporan'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
