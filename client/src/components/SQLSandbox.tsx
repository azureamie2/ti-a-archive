import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  Terminal,
  BookOpen,
  CheckCircle2,
  XCircle,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Lightbulb,
  Eye,
  EyeOff,
  Table2,
  Send,
  X,
  RotateCcw,
  Code2,
  Copy,
  Check,
  MessageSquare,
  Lock,
  LogIn
} from 'lucide-react';
import {
  executeSqlQuery,
  fetchSqlSchema,
  fetchSqlQuestions,
  checkSqlExamAnswer,
  clearSqlTerminalHistory,
  resetSqlSandbox,
  fetchUserProgress,
  markSqlModuleComplete,
  type SqlSchemaResponse,
  type SqlExamQuestion,
  type SqlCheckResponse,
  type SqlTerminalHistoryItem
} from '../lib/api';
import { MikuCard, MikuSegmentedControl, MikuStateCard } from './MikuUI';
import { SqlCurriculumView } from './sql/SqlCurriculumView';
import { SqlSchemaExplorer } from './sql/SqlSchemaExplorer';
import {
  evaluateMariaDbInput,
  formatAsciiTable,
  formatSeconds
} from './sql/mariadbTerminal';
import type { User } from '../types';

const TOPICS = [
  'Semua',
  'INNER JOIN',
  'LEFT JOIN',
  'RIGHT JOIN',
  'VIEW',
  'SUBQUERY',
  'Kombinasi'
];

function getDifficultyBadgeClass(difficulty: SqlExamQuestion['difficulty']): string {
  switch (difficulty) {
    case 'Dasar':
      return 'bg-miku-primary-container text-miku-on-primary-container';
    case 'Menengah':
      return 'bg-miku-chip text-miku-primary';
    case 'Lanjut':
      return 'bg-miku-warning-bg text-miku-warning';
    case 'Ujian Live':
      return 'bg-miku-error-bg text-miku-error';
  }
}

function isGradableSqlCommand(command: string): boolean {
  const stripped = command
    .replace(/--[^\n]*/g, '')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .trim();
  if (!stripped) return false;
  return /\b(SELECT|WITH|CREATE\s+(?:OR\s+REPLACE\s+)?VIEW|ALTER\s+VIEW)\b/i.test(stripped);
}

interface SQLSandboxProps {
  user?: User | null;
  onOpenAuth?: () => void;
  onPointsEarned?: (newTotalPoints: number) => void;
}

export const SQLSandbox: React.FC<SQLSandboxProps> = ({
  user = null,
  onOpenAuth,
  onPointsEarned
}) => {
  const [mode, setMode] = useState<'terminal' | 'learn'>('terminal');
  const [schemaData, setSchemaData] = useState<SqlSchemaResponse | null>(null);
  const [schemaLoading, setSchemaLoading] = useState(false);
  const [schemaError, setSchemaError] = useState<string | null>(null);
  const [activeDb, setActiveDb] = useState<string | null>(null);

  const [solvedIds, setSolvedIds] = useState<number[]>([]);
  const [completedModuleIds, setCompletedModuleIds] = useState<string[]>([]);

  const [history, setHistory] = useState<SqlTerminalHistoryItem[]>([]);
  const [bufferedLines, setBufferedLines] = useState<string[]>([]);
  const [continuationPrompt, setContinuationPrompt] = useState('    -> ');
  const [input, setInput] = useState('');
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyCursor, setHistoryCursor] = useState(-1);

  const [executing, setExecuting] = useState(false);
  const [checking, setChecking] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);

  const [questions, setQuestions] = useState<SqlExamQuestion[]>([]);
  const [questionsLoading, setQuestionsLoading] = useState(true);
  const [questionsError, setQuestionsError] = useState<string | null>(null);
  const [topicFilter, setTopicFilter] = useState('Semua');
  const [selectedQuestionId, setSelectedQuestionId] = useState(1);
  const [checkResult, setCheckResult] = useState<SqlCheckResponse | null>(null);
  const [hintLevel, setHintLevel] = useState(0);
  const [showSolution, setShowSolution] = useState(false);
  const [showSchema, setShowSchema] = useState(false);
  const [soalCollapsed, setSoalCollapsed] = useState(false);
  const [copiedSolution, setCopiedSolution] = useState(false);

  const terminalScrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const scrollTerminalToBottom = useCallback(() => {
    requestAnimationFrame(() => {
      if (terminalScrollRef.current) {
        terminalScrollRef.current.scrollTop = terminalScrollRef.current.scrollHeight;
      }
    });
  }, []);

  const focusTerminalInput = useCallback(() => {
    requestAnimationFrame(() => {
      inputRef.current?.focus({ preventScroll: true });
    });
  }, []);

  const loadQuestions = useCallback(async () => {
    setQuestionsLoading(true);
    setQuestionsError(null);
    try {
      const list = await fetchSqlQuestions();
      setQuestions(list);
      if (list.length > 0) {
        setSelectedQuestionId(prev => (list.some(q => q.id === prev) ? prev : list[0].id));
      }
    } catch (err) {
      setQuestionsError(err instanceof Error ? err.message : 'Gagal memuat daftar soal latihan SQL.');
    } finally {
      setQuestionsLoading(false);
    }
  }, []);

  const loadSchema = useCallback(
    async (inspectDb?: string, hydrateHistory = false) => {
      if (!user) return;
      setSchemaLoading(true);
      setSchemaError(null);
      try {
        const res = await fetchSqlSchema(`user_${user.id}`, inspectDb);
        setSchemaData(res);
        setActiveDb(res.activeDb);
        if (Array.isArray(res.solvedIds)) {
          setSolvedIds(res.solvedIds);
        }
        if (hydrateHistory && Array.isArray(res.terminalHistory)) {
          setHistory(res.terminalHistory);
          setCommandHistory(res.terminalHistory.map(item => item.command).filter(Boolean));
          scrollTerminalToBottom();
        }
      } catch (err) {
        setSchemaError(err instanceof Error ? err.message : 'Gagal memuat workspace SQL.');
      } finally {
        setSchemaLoading(false);
      }
    },
    [user, scrollTerminalToBottom]
  );

  useEffect(() => {
    loadQuestions();
  }, [loadQuestions]);

  useEffect(() => {
    if (user) {
      loadSchema(undefined, true);
      fetchUserProgress()
        .then(summary => {
          if (summary) setCompletedModuleIds(summary.completedSqlModules || []);
        })
        .catch(() => {});
    } else {
      setSchemaData(null);
      setActiveDb(null);
      setHistory([]);
      setBufferedLines([]);
      setContinuationPrompt('    -> ');
      setCommandHistory([]);
      setSolvedIds([]);
      setCompletedModuleIds([]);
      setCheckResult(null);
    }
  }, [user?.id, loadSchema]);

  useEffect(() => {
    const el = inputRef.current;
    if (el) {
      el.style.height = 'auto';
      el.style.height = `${Math.min(el.scrollHeight, 220)}px`;
    }
  }, [input]);

  useEffect(() => {
    if (mode === 'terminal' && user) {
      scrollTerminalToBottom();
    }
  }, [mode, user, history.length, bufferedLines.length, scrollTerminalToBottom]);

  useEffect(() => {
    if (mode === 'terminal' && user && !executing) {
      focusTerminalInput();
    }
  }, [mode, user, executing, focusTerminalInput]);

  const filteredQuestions = useMemo(
    () => (topicFilter === 'Semua' ? questions : questions.filter(q => q.topic === topicFilter)),
    [questions, topicFilter]
  );

  const currentQuestion = useMemo(
    () =>
      questions.find(q => q.id === selectedQuestionId) ||
      filteredQuestions[0] ||
      questions[0] ||
      null,
    [questions, filteredQuestions, selectedQuestionId]
  );

  const currentIndex = currentQuestion
    ? filteredQuestions.findIndex(q => q.id === currentQuestion.id)
    : -1;
  const prevQuestion = currentIndex > 0 ? filteredQuestions[currentIndex - 1] : null;
  const nextQuestion =
    currentIndex >= 0 && currentIndex < filteredQuestions.length - 1
      ? filteredQuestions[currentIndex + 1]
      : null;

  const latestGradableEntry = useMemo(() => {
    for (let i = history.length - 1; i >= 0; i--) {
      const entry = history[i];
      if (entry.success && isGradableSqlCommand(entry.command)) {
        return entry;
      }
    }
    return null;
  }, [history]);

  const selectQuestion = (id: number) => {
    setSelectedQuestionId(id);
    setCheckResult(null);
    setHintLevel(0);
    setShowSolution(false);
    setSoalCollapsed(false);
    setCopiedSolution(false);
  };

  const handleClearTerminal = async () => {
    setHistory([]);
    setBufferedLines([]);
    setContinuationPrompt('    -> ');
    setInput('');
    setHistoryCursor(-1);
    setCheckResult(null);
    setBannerMessage(null);
    if (user) {
      try {
        await clearSqlTerminalHistory();
      } catch {
        // Ignore clear sync failure
      }
    }
    scrollTerminalToBottom();
    focusTerminalInput();
  };

  const runSqlCommand = async (rawSql: string): Promise<SqlTerminalHistoryItem | null> => {
    if (!user) {
      onOpenAuth?.();
      return null;
    }
    const trimmed = rawSql.trim();
    if (!trimmed) return null;

    const prevDb = activeDb;
    setExecuting(true);
    setBannerMessage(null);
    setCommandHistory(prev => [...prev.slice(-49), trimmed]);
    setHistoryCursor(-1);

    try {
      const res = await executeSqlQuery(trimmed, `user_${user.id}`);
      if (res.cleared) {
        setHistory([]);
        return null;
      }

      const entry: SqlTerminalHistoryItem = {
        id: `cmd_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        promptDb: res.promptDb === undefined ? prevDb : res.promptDb,
        command: trimmed,
        success: res.success,
        activeDb: res.activeDb,
        error: res.error,
        warnings: res.warnings,
        elapsedMs: res.elapsedMs ?? 0,
        results:
          res.results && res.results.length > 0
            ? res.results
            : [
                {
                  success: res.success,
                  statement: trimmed,
                  isSelect: res.isSelect,
                  columns: res.columns,
                  rows: res.rows,
                  count: res.count,
                  changes: res.changes,
                  message: res.message,
                  error: res.error
                }
              ]
      };

      setHistory(prev => [...prev.slice(-39), entry]);
      setActiveDb(res.activeDb);
      scrollTerminalToBottom();

      if (res.success) {
        if (res.pointsAwarded && res.pointsAwarded > 0) {
          setBannerMessage(
            `+${res.pointsAwarded} poin Leaderboard. VIEW '${res.viewCreated}' berhasil disimpan permanen di akunmu.`
          );
          if (res.totalPoints !== undefined) onPointsEarned?.(res.totalPoints);
        }
        loadSchema(res.activeDb || schemaData?.inspectedDb || 'db_toko', false);
      }

      return entry;
    } catch (err) {
      const errEntry: SqlTerminalHistoryItem = {
        id: `err_${Date.now()}`,
        promptDb: prevDb,
        command: trimmed,
        success: false,
        activeDb,
        error: err instanceof Error ? err.message : 'Gagal menjalankan perintah SQL.',
        results: []
      };
      setHistory(prev => [...prev.slice(-39), errEntry]);
      scrollTerminalToBottom();
      return errEntry;
    } finally {
      setExecuting(false);
      focusTerminalInput();
    }
  };

  const handleSubmitExamAnswer = async () => {
    if (!user) {
      onOpenAuth?.();
      return;
    }
    if (!currentQuestion) return;

    setChecking(true);
    setCheckResult(null);
    setBannerMessage(null);

    try {
      let queryToCheck = latestGradableEntry?.command || '';

      if (bufferedLines.length > 0 || input.trim()) {
        const evalRes = evaluateMariaDbInput(bufferedLines, input);
        if (evalRes.kind === 'continue') {
          setCheckResult({
            passed: false,
            error:
              'Perintah SQL di terminal belum diakhiri titik koma (;). Ketik ; lalu tekan Enter di terminal terlebih dahulu.'
          });
          setChecking(false);
          focusTerminalInput();
          return;
        }
        if (evalRes.kind === 'execute') {
          setBufferedLines([]);
          setContinuationPrompt('    -> ');
          setInput('');
          const ran = await runSqlCommand(evalRes.sql);
          if (!ran) {
            setChecking(false);
            return;
          }
          if (!ran.success) {
            setCheckResult({
              passed: false,
              error: ran.error || 'Query gagal dieksekusi di terminal.'
            });
            setChecking(false);
            return;
          }
          if (isGradableSqlCommand(ran.command)) {
            queryToCheck = ran.command;
          }
        }
      }

      const result = await checkSqlExamAnswer(
        currentQuestion.id,
        queryToCheck,
        `user_${user.id}`,
        true
      );
      setCheckResult(result);

      if (result.passed) {
        setSolvedIds(prev => (prev.includes(currentQuestion.id) ? prev : [...prev, currentQuestion.id]));
        if (result.pointsAwarded && result.pointsAwarded > 0) {
          setBannerMessage(
            `Lulus Soal #${currentQuestion.id}. +${result.pointsAwarded} poin Leaderboard ditambahkan ke akunmu.`
          );
          if (result.totalPoints !== undefined) onPointsEarned?.(result.totalPoints);
        }
        await loadSchema(result.activeDb || 'db_toko', false);
      }
    } catch (err) {
      setCheckResult({
        passed: false,
        error: err instanceof Error ? err.message : 'Gagal memeriksa jawaban.'
      });
    } finally {
      setChecking(false);
    }
  };

  const handleResetDatabase = async () => {
    if (!user) return;
    setResetting(true);
    setBannerMessage(null);
    setCheckResult(null);
    setBufferedLines([]);
    setContinuationPrompt('    -> ');
    try {
      const res = await resetSqlSandbox(`user_${user.id}`, false);
      setActiveDb(res.activeDb);
      setBannerMessage(res.message);
      await loadSchema('db_toko', false);
    } catch (err) {
      setBannerMessage(err instanceof Error ? err.message : 'Gagal mereset database.');
    } finally {
      setResetting(false);
      focusTerminalInput();
    }
  };

  const handleCompleteModule = async (moduleId: string, title: string) => {
    if (!user) {
      onOpenAuth?.();
      return;
    }
    try {
      const res = await markSqlModuleComplete(moduleId, title);
      setCompletedModuleIds(prev => (prev.includes(moduleId) ? prev : [...prev, moduleId]));
      if (res.pointsAdded > 0) {
        setBannerMessage(`+${res.pointsAdded} poin Leaderboard. Modul "${title}" ditandai selesai.`);
        onPointsEarned?.(res.totalPoints);
      }
    } catch (err) {
      setBannerMessage(err instanceof Error ? err.message : 'Gagal menyimpan progres modul.');
    }
  };

  const loadSqlIntoTerminal = (sql: string, autoRun = false) => {
    setMode('terminal');
    if (!user) {
      onOpenAuth?.();
      return;
    }
    setBufferedLines([]);
    setContinuationPrompt('    -> ');
    const cleaned = sql.trim();
    if (autoRun) {
      setInput('');
      runSqlCommand(cleaned);
    } else {
      setInput(cleaned);
      setTimeout(() => focusTerminalInput(), 40);
    }
  };

  const handleTerminalKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.ctrlKey && !e.metaKey && e.key.toLowerCase() === 'c') {
      const selection = window.getSelection();
      if (!selection || selection.toString().length === 0) {
        if (bufferedLines.length > 0 || input.length > 0) {
          e.preventDefault();
          const cancelledLines = [...bufferedLines, `${input}^C`];
          const cancelEntry: SqlTerminalHistoryItem = {
            id: `cancel_${Date.now()}`,
            promptDb: activeDb,
            command: cancelledLines.join('\n'),
            success: true,
            activeDb,
            elapsedMs: 0,
            results: []
          };
          setHistory(prev => [...prev.slice(-39), cancelEntry]);
          setBufferedLines([]);
          setContinuationPrompt('    -> ');
          setInput('');
          setHistoryCursor(-1);
          scrollTerminalToBottom();
          focusTerminalInput();
        }
        return;
      }
    }

    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (executing) return;
      const evalRes = evaluateMariaDbInput(bufferedLines, input);
      if (evalRes.kind === 'empty') {
        scrollTerminalToBottom();
        focusTerminalInput();
        return;
      }
      if (evalRes.kind === 'clear') {
        handleClearTerminal();
        return;
      }
      if (evalRes.kind === 'help') {
        const helpEntry: SqlTerminalHistoryItem = {
          id: `help_${Date.now()}`,
          promptDb: activeDb,
          command: evalRes.command,
          success: true,
          activeDb,
          elapsedMs: 0,
          results: [
            {
              success: true,
              statement: evalRes.command,
              isSelect: false,
              message: `List of all MariaDB commands:
  SHOW DATABASES;          List available databases
  USE <db>                 Use another database (works with or without ;)
  SHOW TABLES;             List tables and views in active database
  SHOW FULL TABLES;        List tables with BASE TABLE / VIEW type
  DESC <table>;            Show columns and keys of a table
  clear / cls              Clear terminal screen
  \\c                       Clear the current input statement
  ; or \\g                  Execute buffered SQL statement`
            }
          ]
        };
        setHistory(prev => [...prev.slice(-39), helpEntry]);
        setCommandHistory(prev => [...prev.slice(-49), evalRes.command]);
        setBufferedLines([]);
        setContinuationPrompt('    -> ');
        setInput('');
        setHistoryCursor(-1);
        scrollTerminalToBottom();
        focusTerminalInput();
        return;
      }
      if (evalRes.kind === 'cancel') {
        const cancelEntry: SqlTerminalHistoryItem = {
          id: `cancel_${Date.now()}`,
          promptDb: activeDb,
          command: evalRes.lines.join('\n'),
          success: true,
          activeDb,
          elapsedMs: 0,
          results: []
        };
        setHistory(prev => [...prev.slice(-39), cancelEntry]);
        setBufferedLines([]);
        setContinuationPrompt('    -> ');
        setInput('');
        setHistoryCursor(-1);
        scrollTerminalToBottom();
        focusTerminalInput();
        return;
      }
      if (evalRes.kind === 'continue') {
        setBufferedLines(evalRes.bufferedLines);
        setContinuationPrompt(evalRes.continuationPrompt);
        setInput('');
        setHistoryCursor(-1);
        scrollTerminalToBottom();
        focusTerminalInput();
        return;
      }

      setBufferedLines([]);
      setContinuationPrompt('    -> ');
      setInput('');
      setHistoryCursor(-1);
      runSqlCommand(evalRes.sql);
    } else if (e.key === 'ArrowUp' && bufferedLines.length === 0 && commandHistory.length > 0) {
      const target = e.currentTarget;
      if (!target.value.slice(0, target.selectionStart).includes('\n')) {
        e.preventDefault();
        const nextCursor = historyCursor === -1 ? commandHistory.length - 1 : Math.max(0, historyCursor - 1);
        setHistoryCursor(nextCursor);
        setInput(commandHistory[nextCursor]);
      }
    } else if (e.key === 'ArrowDown' && bufferedLines.length === 0 && historyCursor !== -1) {
      const target = e.currentTarget;
      if (!target.value.slice(target.selectionEnd).includes('\n')) {
        e.preventDefault();
        const nextCursor = historyCursor + 1;
        if (nextCursor >= commandHistory.length) {
          setHistoryCursor(-1);
          setInput('');
        } else {
          setHistoryCursor(nextCursor);
          setInput(commandHistory[nextCursor]);
        }
      }
    }
  };

  const modeOptions = useMemo(
    () => [
      {
        value: 'terminal' as const,
        label: 'Terminal SQL & 30 Soal',
        shortLabel: 'Terminal & Soal',
        badge: user ? `${solvedIds.length}/30` : 'Login',
        icon: <Terminal size={15} />
      },
      {
        value: 'learn' as const,
        label: 'Materi & Bedah Sintaks',
        shortLabel: 'Materi',
        badge: 6,
        icon: <BookOpen size={15} />
      }
    ],
    [solvedIds.length, user]
  );

  const promptPrefix = `MariaDB [${activeDb || '(none)'}]>`;

  return (
    <div className="space-y-5">
      <MikuSegmentedControl
        ariaLabel="Pilih mode pembelajaran SQL"
        options={modeOptions}
        value={mode}
        onChange={setMode}
        className="w-full"
      />

      {bannerMessage && (
        <div
          role="status"
          className="px-4 py-3 rounded-lg bg-miku-primary-container text-miku-on-primary-container text-sm font-semibold flex items-center gap-2"
        >
          <CheckCircle2 size={16} aria-hidden="true" className="shrink-0" />
          <span>{bannerMessage}</span>
        </div>
      )}

      {mode === 'learn' && (
        <SqlCurriculumView
          onTryInSandbox={sql => loadSqlIntoTerminal(sql, true)}
          onJumpToExam={() => setMode('terminal')}
          completedModuleIds={completedModuleIds}
          onCompleteModule={handleCompleteModule}
          isLoggedIn={Boolean(user)}
          onOpenAuth={onOpenAuth}
        />
      )}

      {mode === 'terminal' && (
        <>
          {user ? (
            <div className="space-y-4">
              {questionsLoading ? (
                <MikuStateCard
                  kind="loading"
                  title="Memuat 30 soal latihan SQL..."
                  description="Menyiapkan daftar soal ujian live untuk database db_toko."
                />
              ) : questionsError ? (
                <MikuStateCard
                  kind="error"
                  title="Gagal memuat daftar soal"
                  description={questionsError}
                  actionLabel="Coba Lagi"
                  onAction={loadQuestions}
                />
              ) : (
                currentQuestion && (
                  <>
                    <MikuCard className="p-4 sm:p-5 bg-miku-solid space-y-3">
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2 flex-1 min-w-0">
                          <label htmlFor="sql-topic-filter" className="sr-only">
                            Filter topik soal
                          </label>
                          <select
                            id="sql-topic-filter"
                            value={topicFilter}
                            onChange={e => {
                              const nextTopic = e.target.value;
                              setTopicFilter(nextTopic);
                              const list =
                                nextTopic === 'Semua'
                                  ? questions
                                  : questions.filter(q => q.topic === nextTopic);
                              if (list.length > 0 && !list.some(q => q.id === selectedQuestionId)) {
                                selectQuestion(list[0].id);
                              }
                            }}
                            className="min-h-[44px] px-3 rounded-lg bg-miku-chip text-sm font-medium text-miku-text"
                          >
                            {TOPICS.map(topic => (
                              <option key={topic} value={topic}>
                                {topic}
                              </option>
                            ))}
                          </select>

                          <label htmlFor="sql-question-select" className="sr-only">
                            Pilih nomor soal yang ingin dibandingkan
                          </label>
                          <select
                            id="sql-question-select"
                            value={currentQuestion.id}
                            onChange={e => selectQuestion(Number(e.target.value))}
                            className="min-h-[44px] flex-1 min-w-[210px] px-3.5 rounded-lg bg-miku-chip text-sm font-semibold text-miku-text"
                          >
                            {filteredQuestions.map(q => (
                              <option key={q.id} value={q.id}>
                                {solvedIds.includes(q.id) ? '[LULUS] ' : ''}
                                Soal #{q.id} ({q.difficulty}) - {q.title}
                              </option>
                            ))}
                          </select>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              disabled={!prevQuestion}
                              onClick={() => prevQuestion && selectQuestion(prevQuestion.id)}
                              aria-label="Soal sebelumnya"
                              className="miku-press w-11 h-11 rounded-lg bg-miku-chip hover:bg-miku-elevated text-miku-text disabled:opacity-35 inline-flex items-center justify-center"
                            >
                              <ChevronLeft size={16} aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              disabled={!nextQuestion}
                              onClick={() => nextQuestion && selectQuestion(nextQuestion.id)}
                              aria-label="Soal berikutnya"
                              className="miku-press w-11 h-11 rounded-lg bg-miku-chip hover:bg-miku-elevated text-miku-text disabled:opacity-35 inline-flex items-center justify-center"
                            >
                              <ChevronRight size={16} aria-hidden="true" />
                            </button>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <span
                            className={`text-[13px] font-semibold px-2.5 py-1 rounded-md ${getDifficultyBadgeClass(
                              currentQuestion.difficulty
                            )}`}
                          >
                            {currentQuestion.difficulty}
                          </span>
                          <span className="text-[13px] tabular-nums font-bold px-2.5 py-1 rounded-md bg-miku-primary-container text-miku-on-primary-container">
                            +{currentQuestion.points ?? 20} poin
                          </span>
                          <span className="text-[13px] tabular-nums px-2.5 py-1 rounded-md bg-miku-chip text-miku-muted">
                            {solvedIds.length}/30 lulus
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2.5">
                        <div className="flex flex-wrap items-center gap-2">
                          {(() => {
                            const maxHints = currentQuestion.hints?.length || 1;
                            return (
                              <button
                                type="button"
                                aria-expanded={hintLevel > 0}
                                onClick={() => setHintLevel(prev => (prev >= maxHints ? 0 : prev + 1))}
                                className="miku-press min-h-[44px] inline-flex items-center gap-1.5 px-3.5 rounded-lg bg-miku-warning-bg hover:bg-miku-elevated text-[13px] font-semibold text-miku-warning"
                              >
                                <Lightbulb size={14} aria-hidden="true" />
                                <span>
                                  {hintLevel === 0
                                    ? `Petunjuk (0/${maxHints})`
                                    : hintLevel < maxHints
                                      ? `Petunjuk (${hintLevel}/${maxHints})`
                                      : 'Tutup Petunjuk'}
                                </span>
                              </button>
                            );
                          })()}

                          <button
                            type="button"
                            aria-expanded={showSolution}
                            onClick={() => setShowSolution(prev => !prev)}
                            className="miku-press min-h-[44px] inline-flex items-center gap-1.5 px-3.5 rounded-lg bg-miku-chip hover:bg-miku-elevated text-[13px] font-semibold text-miku-text"
                          >
                            {showSolution ? (
                              <EyeOff size={14} aria-hidden="true" className="text-miku-primary" />
                            ) : (
                              <Eye size={14} aria-hidden="true" className="text-miku-primary" />
                            )}
                            <span>{showSolution ? 'Tutup Kunci' : 'Kunci & Bedah'}</span>
                          </button>

                          <button
                            type="button"
                            aria-expanded={showSchema}
                            onClick={() => setShowSchema(prev => !prev)}
                            className="miku-press min-h-[44px] inline-flex items-center gap-1.5 px-3.5 rounded-lg bg-miku-chip hover:bg-miku-elevated text-[13px] font-semibold text-miku-text"
                          >
                            <Table2 size={14} aria-hidden="true" className="text-miku-primary" />
                            <span>{showSchema ? 'Tutup Skema' : 'Skema 10 DB'}</span>
                          </button>
                        </div>

                        <div className="flex items-center gap-2 text-[13px] text-miku-muted">
                          {currentQuestion.verifyType === 'view' ? (
                            <span>
                              Bandingkan: VIEW{' '}
                              <code className="font-mono text-miku-primary">
                                {currentQuestion.expectedViewName}
                              </code>
                            </span>
                          ) : latestGradableEntry ? (
                            <span className="truncate max-w-[280px]">
                              Query terakhir:{' '}
                              <code className="font-mono text-miku-primary">
                                {latestGradableEntry.command.replace(/\s+/g, ' ').slice(0, 42)}
                                {latestGradableEntry.command.length > 42 ? '...' : ''}
                              </code>
                            </span>
                          ) : (
                            <span>Jalankan query di terminal dulu, lalu Submit</span>
                          )}
                        </div>
                      </div>
                    </MikuCard>

                    <div
                      id="sticky-soal-card"
                      className="sticky top-[68px] z-20 rounded-lg bg-[var(--miku-card-solid)] p-4 space-y-2.5 shadow-md"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2 min-w-0 flex-1">
                          <div className="text-sm sm:text-base font-bold text-miku-text flex items-center gap-2 min-w-0">
                            <span className="truncate sm:whitespace-normal">
                              Soal #{currentQuestion.id}: {currentQuestion.title}
                            </span>
                            {solvedIds.includes(currentQuestion.id) && (
                              <CheckCircle2
                                size={16}
                                aria-hidden="true"
                                className="text-miku-mint shrink-0"
                              />
                            )}
                          </div>
                          {currentQuestion.verifyType === 'view' && currentQuestion.expectedViewName && (
                            <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded-md bg-miku-chip text-miku-primary shrink-0">
                              VIEW: {currentQuestion.expectedViewName}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={handleSubmitExamAnswer}
                            disabled={checking || executing}
                            className="miku-press min-h-[44px] inline-flex items-center gap-1.5 px-4 rounded-lg bg-miku-primary text-miku-on-primary text-sm font-semibold hover:opacity-90 disabled:opacity-50"
                          >
                            <Send size={14} aria-hidden="true" />
                            <span>
                              {checking ? 'Membandingkan...' : `Submit (Soal #${currentQuestion.id})`}
                            </span>
                          </button>

                          <button
                            type="button"
                            aria-expanded={!soalCollapsed}
                            aria-label={soalCollapsed ? 'Tampilkan detail soal' : 'Ringkas tampilan soal'}
                            title={soalCollapsed ? 'Tampilkan detail soal' : 'Ringkas tampilan soal'}
                            onClick={() => setSoalCollapsed(prev => !prev)}
                            className="miku-press w-11 h-11 rounded-lg bg-miku-chip hover:bg-miku-elevated text-miku-text inline-flex items-center justify-center"
                          >
                            {soalCollapsed ? (
                              <ChevronDown size={16} aria-hidden="true" />
                            ) : (
                              <ChevronUp size={16} aria-hidden="true" />
                            )}
                          </button>
                        </div>
                      </div>

                      {!soalCollapsed && (
                        <>
                          <p className="text-sm text-miku-text leading-relaxed">
                            {currentQuestion.prompt}
                          </p>
                          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                            <span className="text-xs font-medium text-miku-muted mr-1">
                              Kolom output:
                            </span>
                            {currentQuestion.requiredColumns.map(col => (
                              <span
                                key={col}
                                className="font-mono text-xs px-2 py-0.5 rounded-md bg-miku-chip text-miku-primary font-semibold"
                              >
                                {col}
                              </span>
                            ))}
                          </div>
                        </>
                      )}

                      {checkResult && (
                        <div
                          role="status"
                          className={`rounded-lg px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${
                            checkResult.passed
                              ? 'bg-miku-primary-container text-miku-on-primary-container'
                              : 'bg-miku-error-bg text-miku-error'
                          }`}
                        >
                          <div className="flex items-start gap-2 min-w-0">
                            {checkResult.passed ? (
                              <CheckCircle2 size={17} aria-hidden="true" className="shrink-0 mt-0.5" />
                            ) : (
                              <XCircle size={17} aria-hidden="true" className="shrink-0 mt-0.5" />
                            )}
                            <div className="text-sm leading-relaxed">
                              <span className="font-semibold mr-1.5">
                                {checkResult.passed
                                  ? `Lulus Soal #${currentQuestion.id}.`
                                  : `Belum Cocok (Soal #${currentQuestion.id}):`}
                              </span>
                              <span>{checkResult.error || checkResult.feedback}</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            {checkResult.passed && nextQuestion && (
                              <button
                                type="button"
                                onClick={() => selectQuestion(nextQuestion.id)}
                                className="miku-press min-h-[44px] inline-flex items-center gap-1 px-3.5 rounded-lg bg-miku-primary text-miku-on-primary text-sm font-semibold hover:opacity-90"
                              >
                                <span>Lanjut #{nextQuestion.id}</span>
                                <ChevronRight size={14} aria-hidden="true" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => setCheckResult(null)}
                              aria-label="Tutup hasil pemeriksaan"
                              className="miku-press w-11 h-11 rounded-lg hover:bg-black/10 inline-flex items-center justify-center"
                            >
                              <X size={15} aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </>
                )
              )}

              <div
                data-ui="mariadb-terminal"
                className="rounded-lg overflow-hidden border border-[#2A2C35] bg-[#16171C]"
              >
                <div className="flex items-center justify-between gap-2 px-3.5 py-2 border-b border-[#2A2C35] bg-[#1E2027] text-xs font-mono text-[#B0B4BF]">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-[#E2E4E9]">mariadb</span>
                    <span className="text-[#8E93A2] truncate">[{activeDb || '(none)'}]</span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={handleClearTerminal}
                      title="Bersihkan layar (atau ketik clear)"
                      className="miku-press min-h-[44px] px-3 rounded-md bg-[#262830] hover:bg-[#31343F] text-xs font-mono text-[#E2E4E9]"
                    >
                      clear
                    </button>
                    <button
                      type="button"
                      onClick={handleResetDatabase}
                      disabled={resetting}
                      title="Reset semua tabel & VIEW ke data awal (progres soal tetap aman)"
                      className="miku-press min-h-[44px] inline-flex items-center gap-1.5 px-3 rounded-md bg-[#262830] hover:bg-[#31343F] text-xs font-mono text-[#E2E4E9] disabled:opacity-50"
                    >
                      <RotateCcw
                        size={12}
                        aria-hidden="true"
                        className={resetting ? 'animate-spin' : ''}
                      />
                      <span>Reset DB</span>
                    </button>
                  </div>
                </div>

                <div
                  ref={terminalScrollRef}
                  onClick={() => {
                    const sel = window.getSelection();
                    if (!sel || sel.toString().length === 0) focusTerminalInput();
                  }}
                  className="bg-[#16171C] text-[#E2E4E9] font-mono [font-variant-ligatures:none] text-[13px] sm:text-sm h-[460px] sm:h-[540px] overflow-y-auto px-4 py-4 leading-[1.45] cursor-text"
                >
                  <div className="whitespace-pre-wrap mb-4">
                    {`Welcome to the MariaDB monitor.  Commands end with ; or \\g.
Server version: 11.8.9-MariaDB StudyHub SQL Sandbox

Type 'help;' or '\\h' for help. Type '\\c' to clear the current input statement.`}
                  </div>

                  {history.map(item => {
                    const cmdLines = item.command.split('\n');
                    const itemPrompt = `MariaDB [${item.promptDb || '(none)'}]>`;
                    const sec = formatSeconds(item.elapsedMs);
                    return (
                      <div key={item.id} className="mb-3">
                        {cmdLines.map((line, lIdx) => (
                          <div key={lIdx} className="whitespace-pre-wrap break-words">
                            <span>{lIdx === 0 ? `${itemPrompt} ` : '    -> '}</span>
                            <span>{line}</span>
                          </div>
                        ))}

                        {item.results && item.results.length > 0 ? (
                          item.results.map((res, rIdx) => {
                            const ascii =
                              res.success && res.isSelect && res.columns && res.rows
                                ? formatAsciiTable(res.columns, res.rows)
                                : null;
                            const rowCount = res.count ?? res.rows?.length ?? 0;
                            const msg = res.message || '';
                            const isDbChanged = /^Database changed/i.test(msg);
                            const isMultiLine = msg.includes('\n');

                            return (
                              <div key={rIdx}>
                                {!res.success && res.error && (
                                  <div className="whitespace-pre-wrap break-words">
                                    {res.error.startsWith('ERROR') ? res.error : `ERROR: ${res.error}`}
                                  </div>
                                )}
                                {res.warning && (
                                  <div className="whitespace-pre-wrap break-words">
                                    Note: {res.warning}
                                  </div>
                                )}
                                {res.success && !res.isSelect && msg && (
                                  <div className="whitespace-pre-wrap break-words">
                                    {isDbChanged
                                      ? 'Database changed'
                                      : isMultiLine
                                        ? msg
                                        : `${msg} (${sec} sec)`}
                                  </div>
                                )}
                                {res.success && res.isSelect && (
                                  <>
                                    {ascii ? (
                                      <>
                                        <pre className="m-0 font-mono text-[13px] sm:text-sm leading-[1.45] whitespace-pre overflow-x-auto">
                                          {ascii}
                                        </pre>
                                        <div>
                                          {rowCount} {rowCount === 1 ? 'row' : 'rows'} in set ({sec} sec)
                                        </div>
                                      </>
                                    ) : (
                                      <div>Empty set ({sec} sec)</div>
                                    )}
                                  </>
                                )}
                              </div>
                            );
                          })
                        ) : item.error ? (
                          <div className="whitespace-pre-wrap break-words">
                            {item.error.startsWith('ERROR') ? item.error : `ERROR: ${item.error}`}
                          </div>
                        ) : null}
                      </div>
                    );
                  })}

                  {bufferedLines.map((line, idx) => (
                    <div key={idx} className="whitespace-pre-wrap break-words">
                      <span>{idx === 0 ? `${promptPrefix} ` : '    -> '}</span>
                      <span>{line}</span>
                    </div>
                  ))}

                  <div className="flex items-start">
                    <label
                      htmlFor="live-sql-terminal-input"
                      className="whitespace-pre select-none shrink-0"
                    >
                      {bufferedLines.length === 0 ? `${promptPrefix} ` : continuationPrompt}
                    </label>
                    <textarea
                      ref={inputRef}
                      id="live-sql-terminal-input"
                      value={input}
                      onChange={e => setInput(e.target.value)}
                      onKeyDown={handleTerminalKeyDown}
                      rows={1}
                      spellCheck={false}
                      autoCapitalize="off"
                      autoCorrect="off"
                      aria-label="Perintah MariaDB"
                      className="flex-1 min-w-0 bg-transparent text-[#E2E4E9] caret-[#E2E4E9] focus:outline-none resize-none overflow-hidden p-0 m-0 border-0 leading-[1.45]"
                    />
                  </div>
                </div>
              </div>

              {currentQuestion && hintLevel > 0 && (
                <div className="rounded-lg bg-miku-solid p-4 sm:p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-sm font-semibold text-miku-warning flex items-center gap-1.5">
                      <Lightbulb size={15} aria-hidden="true" />
                      <span>
                        Petunjuk Bertahap Soal #{currentQuestion.id} ({hintLevel}/
                        {currentQuestion.hints?.length || 1})
                      </span>
                    </div>
                    {(currentQuestion.hints?.length || 1) > hintLevel && (
                      <button
                        type="button"
                        onClick={() => setHintLevel(prev => prev + 1)}
                        className="miku-press min-h-[44px] px-3.5 rounded-lg bg-miku-warning-bg text-miku-warning text-[13px] font-semibold hover:opacity-90"
                      >
                        Buka Tingkat {hintLevel + 1}
                      </button>
                    )}
                  </div>

                  <div className="space-y-2">
                    {(currentQuestion.hints || [currentQuestion.hint])
                      .slice(0, hintLevel)
                      .map((hintText, idx) => {
                        const label =
                          idx === 0
                            ? 'Tingkat 1: Arah Konsep'
                            : idx === 1
                              ? 'Tingkat 2: Kerangka Query'
                              : 'Tingkat 3: Detail & Jebakan';
                        const isSkeleton = idx === 1 && hintText.startsWith('Kerangka:');
                        return (
                          <div key={idx} className="rounded-lg bg-miku-chip p-3.5 space-y-1.5">
                            <div className="text-xs font-semibold text-miku-primary">{label}</div>
                            {isSkeleton ? (
                              <pre className="p-3 rounded-lg bg-[#16171C] text-[#E2E4E9] font-mono text-[13px] overflow-x-auto whitespace-pre-wrap leading-relaxed">
                                <code>{hintText.replace(/^Kerangka:\s*/, '')}</code>
                              </pre>
                            ) : (
                              <p className="text-sm text-miku-text leading-relaxed">{hintText}</p>
                            )}
                          </div>
                        );
                      })}
                  </div>
                </div>
              )}

              {currentQuestion && showSolution && (
                <div className="rounded-lg bg-miku-solid p-5 sm:p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-miku-border">
                    <div className="flex items-center gap-2 text-base font-bold text-miku-text">
                      <Code2 size={17} aria-hidden="true" className="text-miku-primary" />
                      <span>Kunci Jawaban &amp; Bedah Sintaks Soal #{currentQuestion.id}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(currentQuestion.solutionSql);
                          setCopiedSolution(true);
                          setTimeout(() => setCopiedSolution(false), 1800);
                        }}
                        className="miku-press min-h-[44px] inline-flex items-center gap-1.5 px-3.5 rounded-lg bg-miku-chip hover:bg-miku-elevated text-[13px] font-semibold text-miku-text"
                      >
                        {copiedSolution ? (
                          <Check size={14} aria-hidden="true" className="text-miku-mint" />
                        ) : (
                          <Copy size={14} aria-hidden="true" />
                        )}
                        <span>{copiedSolution ? 'Tersalin' : 'Salin'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => loadSqlIntoTerminal(currentQuestion.solutionSql, false)}
                        className="miku-press min-h-[44px] inline-flex items-center gap-1.5 px-4 rounded-lg bg-miku-primary text-miku-on-primary text-[13px] font-semibold hover:opacity-90"
                      >
                        <span>Isi ke Terminal</span>
                      </button>
                    </div>
                  </div>

                  <pre className="p-4 rounded-lg bg-[#16171C] text-[#E2E4E9] font-mono text-[13px] sm:text-sm overflow-x-auto leading-relaxed">
                    <code>{currentQuestion.solutionSql}</code>
                  </pre>

                  <div className="space-y-2">
                    <div className="text-[13px] font-semibold text-miku-primary">
                      Bedah Sintaks Per Bagian:
                    </div>
                    <div className="space-y-2">
                      {currentQuestion.syntaxBreakdown.map((item, idx) => (
                        <div
                          key={idx}
                          className="rounded-lg bg-miku-chip p-3.5 flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-4"
                        >
                          <code className="font-mono text-[13px] font-semibold text-miku-primary sm:w-64 shrink-0 break-words">
                            {item.clause}
                          </code>
                          <p className="text-sm text-miku-text leading-relaxed">
                            {item.explanation}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-lg bg-miku-primary-container p-4 space-y-1.5 text-miku-on-primary-container">
                    <div className="text-[13px] font-semibold flex items-center gap-1.5">
                      <MessageSquare size={14} aria-hidden="true" />
                      <span>Persiapan Lisan (Kalau Dosen Tanya Saat Live Coding):</span>
                    </div>
                    <p className="text-sm leading-relaxed">{currentQuestion.oralDefense}</p>
                  </div>
                </div>
              )}

              {showSchema && (
                <>
                  {schemaLoading && !schemaData ? (
                    <MikuStateCard
                      kind="loading"
                      title="Memuat skema 10 database..."
                      description="Mengambil daftar tabel, VIEW, relasi FK, dan cuplikan data."
                    />
                  ) : schemaError ? (
                    <MikuStateCard
                      kind="error"
                      title="Gagal memuat skema database"
                      description={schemaError}
                      actionLabel="Coba Lagi"
                      onAction={() => loadSchema(undefined, false)}
                    />
                  ) : (
                    schemaData && (
                      <SqlSchemaExplorer
                        schemaData={schemaData}
                        onInspectDb={db => loadSchema(db, false)}
                        onRunQuickSql={sql => runSqlCommand(sql)}
                      />
                    )
                  )}
                </>
              )}
            </div>
          ) : (
            <MikuCard className="p-7 sm:p-10 text-center space-y-5 max-w-2xl mx-auto">
              <div className="flex justify-center">
                <span
                  className="w-12 h-12 rounded-lg bg-miku-primary-container text-miku-on-primary-container inline-flex items-center justify-center"
                  aria-hidden="true"
                >
                  <Lock size={22} />
                </span>
              </div>
              <div className="space-y-2">
                <h2 className="text-xl sm:text-2xl font-bold text-miku-text">
                  Masuk Akun untuk Membuka Terminal SQL Pribadi
                </h2>
                <p className="text-sm sm:text-[15px] text-miku-muted leading-relaxed max-w-lg mx-auto">
                  Setiap mahasiswa mendapatkan terminal MariaDB pribadi yang terisolasi dengan 10 database dari praktikum, riwayat perintah sendiri, penyimpanan VIEW &amp; tabel permanen, serta penilaian 30 soal ujian live agar database antar pengguna tidak saling bertabrakan.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="miku-press min-h-[44px] inline-flex items-center gap-2 px-6 rounded-lg bg-miku-primary text-miku-on-primary text-sm font-semibold hover:opacity-90"
                >
                  <LogIn size={16} aria-hidden="true" />
                  <span>Masuk / Daftar Akun</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMode('learn')}
                  className="miku-press min-h-[44px] inline-flex items-center gap-2 px-5 rounded-lg bg-miku-chip hover:bg-miku-elevated text-sm font-semibold text-miku-text"
                >
                  <BookOpen size={16} aria-hidden="true" className="text-miku-primary" />
                  <span>Baca Materi &amp; Sintaks Dulu</span>
                </button>
              </div>
            </MikuCard>
          )}
        </>
      )}
    </div>
  );
};
