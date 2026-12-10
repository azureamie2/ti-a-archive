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
  AlertCircle
} from 'lucide-react';
import type { Question, AnswerItem, QuizEvaluationResult } from '../types';
import { evaluateQuiz, fetchQuiz } from '../lib/api';
import { MikuCard, ScallopedBadge, MikuSegmentedControl, MikuStateCard } from './MikuUI';

interface CBTQuizProps {
  subjectSlug: string;
  subjectName: string;
  questions: Question[];
  onFinish?: () => void;
}

export const CBTQuiz: React.FC<CBTQuizProps> = ({
  subjectSlug,
  subjectName,
  questions,
  onFinish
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

  // Fetch practice-mode questions (with correct_index & explanation) when practice mode is selected
  useEffect(() => {
    if (mode !== 'practice') return;
    if (practiceQuestions && practiceQuestions.length > 0) return;
    let cancelled = false;
    fetchQuiz(subjectSlug, 'practice', 40)
      .then(qs => {
        if (!cancelled) setPracticeQuestions(qs);
      })
      .catch(() => {
        // fall back to passed questions
      });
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

  /* Result Screen */
  if (isSubmitted && result) {
    return (
      <div className="space-y-6 max-w-4xl mx-auto">
        <MikuCard className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-miku-border">
            <div className="space-y-1">
              <div className="text-xs font-semibold text-miku-primary">Hasil Evaluasi CBT</div>
              <h2 className="text-2xl font-extrabold text-miku-text tracking-tight">
                {subjectName}
              </h2>
              <p className="text-xs text-miku-muted">
                Mode: {mode === 'exam' ? 'Simulasi Ujian (Timer 60 Menit)' : 'Latihan Mandiri'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <img
                src={result.score >= 70 ? '/images/miku/chibi-cheer.webp' : '/images/miku/chibi-retry.webp'}
                alt={result.score >= 70 ? 'Ilustrasi Miku merayakan kelulusan kuis' : 'Ilustrasi Miku menyemangati latihan ulang'}
                width={112}
                height={63}
                className="w-24 sm:w-28 h-auto rounded-2xl border border-miku-border object-cover shrink-0"
              />
              <div className="text-center px-5 py-3 rounded-2xl bg-miku-chip border border-miku-border">
                <div className="text-xs text-miku-muted">Skor Akhir</div>
                <div
                  className={`text-3xl font-extrabold tabular-nums ${
                    result.score >= 70 ? 'text-miku-mint' : 'text-miku-warning'
                  }`}
                >
                  {result.score}%
                </div>
              </div>
              <div className="text-center px-5 py-3 rounded-2xl bg-miku-chip border border-miku-border">
                <div className="text-xs text-miku-muted">Ketepatan</div>
                <div className="text-xl font-bold text-miku-text tabular-nums mt-1">
                  {result.correctCount} / {result.totalQuestions}
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="p-4 rounded-2xl bg-miku-chip border border-miku-border">
              <span className="text-xs text-miku-muted">Status Kelulusan KKM</span>
              <div className="flex items-center gap-2 mt-1.5">
                {result.isPassed ? (
                  <>
                    <CheckCircle2 size={18} aria-hidden="true" className="text-miku-mint shrink-0" />
                    <span className="font-bold text-miku-mint text-sm">Memenuhi KKM (&ge; 70)</span>
                  </>
                ) : (
                  <>
                    <AlertTriangle size={18} aria-hidden="true" className="text-miku-warning shrink-0" />
                    <span className="font-bold text-miku-warning text-sm">Perlu Latihan (&lt; 70)</span>
                  </>
                )}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-miku-chip border border-miku-border">
              <span className="text-xs text-miku-muted">Durasi Pengerjaan</span>
              <div className="font-mono text-miku-text font-bold text-sm mt-1.5">
                {formatTimer(result.timeSpentSeconds)}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-miku-chip border border-miku-border">
              <span className="text-xs text-miku-muted">Akumulasi Poin</span>
              <div className="font-bold text-miku-text text-sm mt-1.5 tabular-nums">
                {result.earnedPoints} / {result.totalPoints} poin
              </div>
            </div>
          </div>

          {result.weakTopics && result.weakTopics.length > 0 && (
            <div className="p-4 rounded-2xl bg-miku-warning-bg border border-miku-warning/35 space-y-2">
              <div className="flex items-center gap-2 text-miku-warning font-bold text-xs sm:text-sm">
                <AlertTriangle size={16} aria-hidden="true" />
                <span>Topik yang perlu diulang sebelum ujian:</span>
              </div>
              <div className="space-y-1.5">
                {result.weakTopics.map(w => (
                  <div
                    key={w.topic}
                    className="flex flex-wrap items-center justify-between gap-2 text-xs text-miku-text"
                  >
                    <span>{w.topic}</span>
                    <span className="font-mono text-miku-warning font-semibold">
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
              className="min-h-[44px] inline-flex items-center gap-2 px-4 rounded-2xl bg-miku-chip hover:bg-miku-elevated border border-miku-border-strong text-sm font-semibold text-miku-text transition-colors"
            >
              <RotateCcw size={15} aria-hidden="true" />
              <span>Ulangi Kuis</span>
            </button>
            {onFinish && (
              <button
                type="button"
                onClick={onFinish}
                className="min-h-[44px] inline-flex items-center gap-2 px-5 rounded-2xl bg-miku-primary text-miku-on-primary text-sm font-bold hover:opacity-90 transition-opacity"
              >
                <span>Kembali ke Bahan Kuliah</span>
              </button>
            )}
          </div>
        </MikuCard>

        {/* Full Breakdown */}
        <MikuCard className="p-6 sm:p-8 space-y-5">
          <div className="flex items-center justify-between border-b border-miku-border pb-4">
            <h3 className="font-bold text-miku-text text-base">Pembahasan Tiap Soal</h3>
            <span className="text-xs font-mono text-miku-muted">
              {result.breakdown.length} soal dinilai
            </span>
          </div>

          <div className="space-y-4">
            {result.breakdown.map((item, idx) => {
              const origQ = activeQuestions.find(q => q.id === item.questionId);
              return (
                <div
                  key={item.questionId}
                  className={`p-5 rounded-2xl border space-y-3 ${
                    item.isCorrect
                      ? 'bg-miku-elevated border-miku-mint/40'
                      : 'bg-miku-elevated border-miku-error/40'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`w-7 h-7 rounded-full flex items-center justify-center font-mono text-xs font-bold shrink-0 ${
                          item.isCorrect
                            ? 'bg-miku-mint-bg text-miku-mint'
                            : 'bg-miku-error-bg text-miku-error'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <span className="text-xs font-medium text-miku-muted truncate">
                        {item.subtopic}
                      </span>
                    </div>
                    <span
                      className={`text-xs font-semibold px-2.5 py-1 rounded-full shrink-0 ${
                        item.isCorrect
                          ? 'bg-miku-mint-bg text-miku-mint'
                          : 'bg-miku-error-bg text-miku-error'
                      }`}
                    >
                      {item.isCorrect ? 'Benar (+10)' : 'Salah (0)'}
                    </span>
                  </div>

                  <p className="text-sm font-semibold text-miku-text leading-relaxed">
                    {item.questionText}
                  </p>

                  {item.codeSnippet && (
                    <pre className="p-3.5 rounded-xl bg-miku-code border border-miku-border font-mono text-xs text-[#DDE4E1] overflow-x-auto">
                      <code>{item.codeSnippet}</code>
                    </pre>
                  )}

                  {origQ && (
                    <div className="space-y-1.5">
                      {origQ.options.map((opt, oIdx) => {
                        const isChosen = item.selectedOptionIndex === oIdx;
                        const isTheCorrectOne = item.correctIndex === oIdx;

                        let style = 'bg-miku-card border-miku-border text-miku-muted';
                        if (isTheCorrectOne) {
                          style = 'bg-miku-mint-bg border-miku-mint/50 text-miku-mint font-semibold';
                        } else if (isChosen && !item.isCorrect) {
                          style = 'bg-miku-error-bg border-miku-error/50 text-miku-error font-semibold';
                        }

                        return (
                          <div
                            key={oIdx}
                            className={`px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm flex items-center justify-between gap-2 ${style}`}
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

                  <div className="p-3.5 rounded-xl bg-miku-card border border-miku-border text-xs sm:text-sm text-miku-text leading-relaxed">
                    <span className="font-bold text-miku-primary">Pembahasan: </span>
                    <span>{item.explanation}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </MikuCard>
      </div>
    );
  }

  /* Start Screen */
  if (!isStarted && !isSubmitted) {
    return (
      <div className="max-w-3xl mx-auto">
        <MikuCard className="p-6 sm:p-8 space-y-6">
          <div className="flex items-start gap-4">
            <ScallopedBadge variant="primary" size="lg">
              <HelpCircle size={22} />
            </ScallopedBadge>
            <div className="space-y-1">
              <div className="text-xs font-semibold text-miku-primary">
                Simulasi Ujian Computer Based Test (CBT)
              </div>
              <h2 className="text-2xl font-extrabold text-miku-text tracking-tight">
                {subjectName}
              </h2>
              <p className="text-sm text-miku-muted leading-relaxed">
                Uji pemahaman materi dengan bank soal kurikulum beserta pembahasan untuk setiap butir pertanyaan.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-4 rounded-2xl bg-miku-chip border border-miku-border flex items-center gap-3">
              <HelpCircle size={20} aria-hidden="true" className="text-miku-primary shrink-0" />
              <div>
                <div className="text-xs text-miku-muted">Jumlah soal</div>
                <div className="text-base font-bold text-miku-text">{questions.length} butir</div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-miku-chip border border-miku-border flex items-center gap-3">
              <Clock size={20} aria-hidden="true" className="text-miku-primary shrink-0" />
              <div>
                <div className="text-xs text-miku-muted">Batas waktu</div>
                <div className="text-base font-bold text-miku-text">60 menit</div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-miku-chip border border-miku-border flex items-center gap-3">
              <Award size={20} aria-hidden="true" className="text-miku-primary shrink-0" />
              <div>
                <div className="text-xs text-miku-muted">Standar KKM</div>
                <div className="text-base font-bold text-miku-text">Nilai &ge; 70</div>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="text-sm font-bold text-miku-text">Pilih mode pengerjaan</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                aria-pressed={mode === 'exam'}
                onClick={() => setMode('exam')}
                className={`p-4 rounded-2xl border text-left transition-colors ${
                  mode === 'exam'
                    ? 'bg-miku-primary-container border-miku-primary text-miku-on-primary-container'
                    : 'bg-miku-chip border-miku-border-strong text-miku-text hover:bg-miku-elevated'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-sm">Mode Simulasi Ujian</span>
                  {mode === 'exam' && <CheckCircle2 size={17} aria-hidden="true" />}
                </div>
                <p className="text-xs opacity-90 leading-relaxed">
                  Timer 60 menit berjalan mundur. Skor dan pembahasan ditampilkan setelah kuis dikumpulkan.
                </p>
              </button>

              <button
                type="button"
                aria-pressed={mode === 'practice'}
                onClick={() => setMode('practice')}
                className={`p-4 rounded-2xl border text-left transition-colors ${
                  mode === 'practice'
                    ? 'bg-miku-primary-container border-miku-primary text-miku-on-primary-container'
                    : 'bg-miku-chip border-miku-border-strong text-miku-text hover:bg-miku-elevated'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-sm">Mode Latihan Mandiri</span>
                  {mode === 'practice' && <CheckCircle2 size={17} aria-hidden="true" />}
                </div>
                <p className="text-xs opacity-90 leading-relaxed">
                  Tanpa batas waktu. Anda dapat memeriksa kebenaran dan pembahasan konsep langsung per soal.
                </p>
              </button>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-miku-chip border border-miku-border flex items-start gap-2.5 text-xs text-miku-muted">
            <BookOpen size={16} aria-hidden="true" className="text-miku-primary shrink-0 mt-0.5" />
            <span>
              <strong className="text-miku-text">Bebas pindah tab:</strong> progres jawaban tersimpan selama sesi berlangsung, sehingga Anda tetap bisa menengok ringkasan bab atau modul kuliah.
            </span>
          </div>

          <button
            type="button"
            onClick={() => setIsStarted(true)}
            className="w-full sm:w-auto min-h-[48px] px-7 py-3 rounded-2xl bg-miku-primary text-miku-on-primary font-bold text-sm hover:opacity-90 transition-opacity inline-flex items-center justify-center gap-2"
          >
            <Play size={16} aria-hidden="true" fill="currentColor" />
            <span>Mulai Kuis CBT</span>
          </button>
        </MikuCard>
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

  /* Active Quiz Workspace */
  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Top Quiz Control Bar */}
      <MikuCard className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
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

        <div className="flex items-center justify-between sm:justify-end gap-2.5">
          {mode === 'exam' && (
            <div className="min-h-[44px] inline-flex items-center gap-2 px-3.5 rounded-2xl bg-miku-chip border border-miku-border font-mono text-sm">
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

          <button
            type="button"
            aria-pressed={!!flaggedQuestions[currentQ.id]}
            onClick={() => handleToggleFlag(currentQ.id)}
            className={`min-h-[44px] inline-flex items-center gap-1.5 px-3.5 rounded-2xl text-xs sm:text-sm font-semibold border transition-colors ${
              flaggedQuestions[currentQ.id]
                ? 'bg-miku-warning-bg border-miku-warning text-miku-warning'
                : 'bg-miku-chip border-miku-border-strong text-miku-text hover:bg-miku-elevated'
            }`}
          >
            <Bookmark size={15} aria-hidden="true" />
            <span>{flaggedQuestions[currentQ.id] ? 'Ditandai' : 'Tandai Soal'}</span>
          </button>
        </div>
      </MikuCard>

      {submitError && (
        <div
          role="alert"
          className="p-4 rounded-2xl bg-miku-error-bg border border-miku-error/40 text-miku-error text-xs sm:text-sm flex items-center gap-2.5"
        >
          <AlertCircle size={16} aria-hidden="true" className="shrink-0" />
          <span>{submitError}</span>
        </div>
      )}

      {/* Question Card */}
      <MikuCard className="p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-miku-border">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-miku-primary-container text-miku-on-primary-container">
              Soal {currentIndex + 1} / {activeQuestions.length}
            </span>
            <span className="text-xs text-miku-muted">{currentQ.subtopic}</span>
          </div>
          <span className="text-xs font-mono font-semibold text-miku-primary">
            +{currentQ.points} poin
          </span>
        </div>

        <div className="text-base sm:text-[17px] font-semibold text-miku-text leading-relaxed">
          {currentQ.question_text}
        </div>

        {currentQ.code_snippet && (
          <pre className="p-4 rounded-2xl bg-miku-code border border-miku-border font-mono text-xs sm:text-[13px] text-[#DDE4E1] overflow-x-auto leading-relaxed">
            <code>{currentQ.code_snippet}</code>
          </pre>
        )}

        <div className="space-y-2.5">
          {currentQ.options.map((opt, oIdx) => {
            const isChosen = selectedAnswers[currentQ.id] === oIdx;
            const isPracticeMode = mode === 'practice';
            const showRationale = isPracticeMode && showPracticeRationale[currentQ.id];
            const isCorrectAnswer = currentQ.correct_index === oIdx;

            let tileClasses =
              'bg-miku-elevated border-miku-border-strong hover:border-miku-primary text-miku-text';
            let letterClasses = 'bg-miku-chip text-miku-text';

            if (isChosen && !showRationale) {
              tileClasses =
                'bg-miku-primary-container border-miku-primary text-miku-on-primary-container font-semibold';
              letterClasses = 'bg-miku-primary text-miku-on-primary font-bold';
            } else if (showRationale) {
              if (isCorrectAnswer) {
                tileClasses =
                  'bg-miku-mint-bg border-miku-mint text-miku-mint font-semibold';
                letterClasses = 'bg-miku-mint text-miku-on-primary font-bold';
              } else if (isChosen && !isCorrectAnswer) {
                tileClasses =
                  'bg-miku-error-bg border-miku-error text-miku-error font-semibold';
                letterClasses = 'bg-miku-error text-miku-on-primary font-bold';
              }
            }

            return (
              <button
                key={oIdx}
                type="button"
                aria-pressed={isChosen}
                onClick={() => handleSelectOption(currentQ.id, oIdx)}
                className={`w-full min-h-[52px] text-left p-4 rounded-2xl border text-sm transition-colors flex items-center justify-between gap-3 ${tileClasses}`}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`w-7 h-7 rounded-full flex items-center justify-center font-mono text-xs shrink-0 ${letterClasses}`}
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
                className="min-h-[44px] px-4 rounded-2xl bg-miku-primary-container hover:bg-miku-primary text-miku-on-primary-container hover:text-miku-on-primary text-xs sm:text-sm font-semibold transition-colors"
              >
                Cek Jawaban &amp; Pembahasan
              </button>
            </div>
          )}

        {mode === 'practice' && showPracticeRationale[currentQ.id] && currentQ.explanation && (
          <div className="p-4 rounded-2xl bg-miku-chip border border-miku-border text-sm text-miku-text leading-relaxed">
            <span className="font-bold text-miku-primary">Pembahasan: </span>
            <span>{currentQ.explanation}</span>
          </div>
        )}

        <div className="flex items-center justify-between gap-3 pt-5 border-t border-miku-border">
          <button
            type="button"
            onClick={() => setCurrentIndex(prev => Math.max(0, prev - 1))}
            disabled={currentIndex === 0}
            className="min-h-[44px] inline-flex items-center gap-1.5 px-4 rounded-2xl bg-miku-chip hover:bg-miku-elevated border border-miku-border-strong text-xs sm:text-sm font-semibold text-miku-text disabled:opacity-35 transition-colors"
          >
            <ChevronLeft size={16} aria-hidden="true" />
            <span>Sebelumnya</span>
          </button>

          {currentIndex < activeQuestions.length - 1 ? (
            <button
              type="button"
              onClick={() => setCurrentIndex(prev => prev + 1)}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-5 rounded-2xl bg-miku-primary text-miku-on-primary text-xs sm:text-sm font-bold hover:opacity-90 transition-opacity"
            >
              <span>Selanjutnya</span>
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmitQuiz}
              disabled={loading}
              className="min-h-[44px] inline-flex items-center gap-2 px-6 rounded-2xl bg-miku-primary text-miku-on-primary text-xs sm:text-sm font-bold hover:opacity-90 disabled:opacity-50 transition-opacity"
            >
              <CheckCircle2 size={16} aria-hidden="true" />
              <span>{loading ? 'Menilai...' : 'Kumpulkan Jawaban'}</span>
            </button>
          )}
        </div>
      </MikuCard>

      {/* Question Navigator */}
      <MikuCard className="p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-miku-muted">
          <span className="font-semibold text-miku-text">Navigasi Nomor Soal</span>
          <span className="font-mono">
            Terjawab {Object.keys(selectedAnswers).length} / {activeQuestions.length}
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {activeQuestions.map((q, idx) => {
            const answered = selectedAnswers[q.id] !== undefined;
            const flagged = flaggedQuestions[q.id];
            const isCurrent = currentIndex === idx;

            let btnClass = 'bg-miku-chip text-miku-muted border-miku-border-strong hover:text-miku-text';
            if (isCurrent) {
              btnClass = 'bg-miku-primary text-miku-on-primary border-miku-primary font-bold';
            } else if (flagged) {
              btnClass = 'bg-miku-warning-bg text-miku-warning border-miku-warning font-semibold';
            } else if (answered) {
              btnClass =
                'bg-miku-primary-container text-miku-on-primary-container border-miku-primary/50 font-semibold';
            }

            return (
              <button
                key={q.id}
                type="button"
                aria-label={`Soal nomor ${idx + 1}`}
                aria-current={isCurrent ? 'step' : undefined}
                onClick={() => setCurrentIndex(idx)}
                className={`w-11 h-11 rounded-2xl border text-xs font-mono transition-colors inline-flex items-center justify-center ${btnClass}`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </MikuCard>
    </div>
  );
};
