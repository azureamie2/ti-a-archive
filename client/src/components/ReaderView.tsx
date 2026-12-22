import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { Chapter } from '../types';
import {
  BookOpen,
  Copy,
  Check,
  CheckCircle2,
  Play,
  ChevronDown,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { MikuStateCard } from './MikuUI';

interface ReaderViewProps {
  chapters: Chapter[];
  subjectSlug: string;
  accentName?: string;
  selectedChapterId?: string | null;
  onChapterChange?: (chapterId: string) => void;
  onStartQuizTopic?: (topic: string) => void;
  completedChapterIds?: string[];
  onMarkChapterComplete?: (chapterId: string) => void;
  isLoggedIn?: boolean;
  onOpenAuth?: () => void;
}

export const ReaderView: React.FC<ReaderViewProps> = ({
  chapters,
  selectedChapterId,
  onChapterChange,
  onStartQuizTopic,
  completedChapterIds = [],
  onMarkChapterComplete,
  isLoggedIn = false,
  onOpenAuth
}) => {
  const [internalIndex, setInternalIndex] = useState(0);
  const [copiedCodeKey, setCopiedCodeKey] = useState<string | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  if (!chapters || chapters.length === 0) {
    return (
      <MikuStateCard
        kind="empty"
        title="Ringkasan materi belum tersedia"
        description="Bab ringkasan untuk mata kuliah ini belum ditambahkan. Anda masih dapat mengunduh berkas kuliah atau berlatih soal CBT."
        actionLabel={onStartQuizTopic ? 'Buka Latihan CBT' : undefined}
        onAction={onStartQuizTopic ? () => onStartQuizTopic('') : undefined}
      />
    );
  }

  const controlledIndex = selectedChapterId
    ? chapters.findIndex(c => c.id === selectedChapterId)
    : -1;
  const activeChapterIndex =
    controlledIndex !== -1
      ? controlledIndex
      : internalIndex < chapters.length
        ? internalIndex
        : 0;

  const currentChapter = chapters[activeChapterIndex] || chapters[0];
  const isCurrentCompleted = completedChapterIds.includes(currentChapter.id);

  const handleSelectChapter = (idx: number) => {
    setInternalIndex(idx);
    if (chapters[idx] && onChapterChange) {
      onChapterChange(chapters[idx].id);
    }
    setIsMobileMenuOpen(false);
    const container = document.getElementById('reader-content-top');
    if (container) {
      container.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCodeKey(key);
    setTimeout(() => setCopiedCodeKey(null), 2000);
  };

  return (
    <div id="reader-content-top" className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <div className="lg:col-span-4 relative lg:sticky lg:top-20 rounded-lg bg-miku-solid p-4 space-y-3">
        <div className="flex items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2 text-sm font-semibold text-miku-primary">
            <BookOpen size={16} aria-hidden="true" />
            <span>Daftar Bab</span>
          </div>

          <button
            type="button"
            aria-expanded={isMobileMenuOpen}
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="lg:hidden miku-press min-h-[44px] inline-flex items-center gap-1.5 px-3.5 rounded-lg bg-miku-chip text-xs font-semibold text-miku-text"
          >
            <span className="tabular-nums">
              {isMobileMenuOpen
                ? 'Tutup Daftar'
                : `Bab ${activeChapterIndex + 1} / ${chapters.length}`}
            </span>
            <ChevronDown
              size={14}
              aria-hidden="true"
              className={`transition-transform duration-150 ${isMobileMenuOpen ? 'rotate-180' : ''}`}
            />
          </button>
        </div>

        <nav
          aria-label="Daftar bab pembahasan"
          className={`space-y-1 ${isMobileMenuOpen ? 'block' : 'hidden lg:block'}`}
        >
          {chapters.map((chap, idx) => {
            const isActive = activeChapterIndex === idx;
            const isDone = completedChapterIds.includes(chap.id);
            return (
              <button
                key={chap.id}
                type="button"
                aria-current={isActive ? 'true' : undefined}
                onClick={() => handleSelectChapter(idx)}
                className={`miku-press w-full min-h-[46px] text-left px-3 py-2.5 rounded-lg text-sm transition-colors flex items-start gap-2.5 ${
                  isActive
                    ? 'bg-miku-primary-container text-miku-on-primary-container font-semibold'
                    : 'text-miku-muted hover:text-miku-text hover:bg-miku-elevated'
                }`}
              >
                <span
                  className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 tabular-nums text-xs font-bold mt-0.5 ${
                    isDone
                      ? 'bg-miku-mint text-miku-on-primary'
                      : isActive
                        ? 'bg-miku-primary text-miku-on-primary'
                        : 'bg-miku-chip text-miku-muted'
                  }`}
                >
                  {isDone ? <CheckCircle2 size={13} aria-hidden="true" /> : idx + 1}
                </span>
                <span className="line-clamp-2 leading-snug">{chap.topic_title}</span>
              </button>
            );
          })}
        </nav>

        {!isMobileMenuOpen && (
          <div className="lg:hidden px-3 py-2.5 rounded-lg bg-miku-chip text-xs text-miku-muted truncate">
            <strong className="text-miku-text font-semibold">
              Bab {activeChapterIndex + 1}:
            </strong>{' '}
            {currentChapter.topic_title}
          </div>
        )}
      </div>

      <div className="lg:col-span-8 rounded-lg bg-miku-solid p-5 sm:p-8 lg:p-10 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-miku-border mb-6">
          <span className="text-[13px] tabular-nums font-semibold text-miku-primary">
            Bab {activeChapterIndex + 1} dari {chapters.length}
          </span>
          <span className="text-[13px] font-medium px-2.5 py-0.5 rounded-md bg-miku-chip text-miku-muted">
            Ringkasan Materi
          </span>
        </div>

        <article className="max-w-none text-miku-text">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              h1: ({ children }) => (
                <h2 className="text-xl sm:text-2xl font-bold tracking-[-0.02em] text-miku-text mt-2 mb-4 pb-3 border-b border-miku-border leading-snug">
                  {children}
                </h2>
              ),
              h2: ({ children }) => (
                <h3 className="text-lg sm:text-xl font-bold tracking-tight text-miku-text mt-8 mb-3 leading-snug">
                  {children}
                </h3>
              ),
              h3: ({ children }) => (
                <h4 className="text-base font-bold text-miku-primary mt-6 mb-2">
                  {children}
                </h4>
              ),
              p: ({ children }) => (
                <p className="text-[15px] sm:text-base leading-[1.75] text-miku-text my-3.5">
                  {children}
                </p>
              ),
              strong: ({ children }) => (
                <strong className="font-semibold text-miku-text">{children}</strong>
              ),
              em: ({ children }) => <em className="italic text-miku-text">{children}</em>,
              ul: ({ children }) => (
                <ul className="list-disc ml-5 space-y-2 my-3.5 text-[15px] sm:text-base leading-[1.7] text-miku-text">
                  {children}
                </ul>
              ),
              ol: ({ children }) => (
                <ol className="list-decimal ml-5 space-y-2 my-3.5 text-[15px] sm:text-base leading-[1.7] text-miku-text">
                  {children}
                </ol>
              ),
              li: ({ children }) => <li className="leading-[1.7]">{children}</li>,
              blockquote: ({ children }) => (
                <blockquote className="my-5 p-4 rounded-lg bg-miku-chip text-miku-text text-[15px] leading-relaxed">
                  {children}
                </blockquote>
              ),
              img: ({ src, alt }) => (
                <figure className="my-6">
                  <div className="overflow-hidden rounded-lg bg-[#16171C] p-2 flex items-center justify-center">
                    <img
                      src={src}
                      alt={alt || 'Ilustrasi materi pembelajaran'}
                      width={800}
                      height={450}
                      className="max-h-[480px] w-auto max-w-full h-auto rounded-md object-contain"
                      loading="lazy"
                    />
                  </div>
                  {alt && (
                    <figcaption className="mt-2 text-center text-[13px] text-miku-muted">
                      {alt}
                    </figcaption>
                  )}
                </figure>
              ),
              table: ({ children }) => (
                <div className="my-6 overflow-x-auto">
                  <table className="w-full text-left text-sm border-collapse">{children}</table>
                </div>
              ),
              thead: ({ children }) => (
                <thead className="border-b border-miku-border text-miku-muted font-medium text-[13px]">
                  {children}
                </thead>
              ),
              th: ({ children }) => (
                <th className="py-2.5 px-3 first:pl-0 last:pr-0 font-semibold">{children}</th>
              ),
              tbody: ({ children }) => (
                <tbody className="divide-y divide-miku-border">{children}</tbody>
              ),
              tr: ({ children }) => (
                <tr className="hover:bg-miku-elevated/60 transition-colors">{children}</tr>
              ),
              td: ({ children }) => (
                <td className="py-3 px-3 first:pl-0 last:pr-0 text-miku-text leading-relaxed">
                  {children}
                </td>
              ),
              pre: ({ children }) => <>{children}</>,
              code: ({ className, children, ...props }) => {
                const codeString = String(children).replace(/\n$/, '');
                const langMatch = /language-(\w+)/.exec(className || '');
                const lang = langMatch ? langMatch[1] : '';
                const isInline = !langMatch && !String(children).includes('\n');

                if (isInline) {
                  return (
                    <code
                      className="px-1.5 py-0.5 mx-0.5 rounded-md bg-miku-primary-container text-miku-on-primary-container font-mono text-[13px] font-medium"
                      {...props}
                    >
                      {children}
                    </code>
                  );
                }

                const codeKey = `${lang}-${codeString.slice(0, 24)}`;

                return (
                  <div className="my-5 rounded-lg bg-[#16171C] overflow-hidden">
                    <div className="flex items-center justify-between px-4 py-1.5 border-b border-[#2A2C35] bg-[#1E2027] text-xs font-mono text-[#B0B4BF]">
                      <span>{lang || 'kode'}</span>
                      <button
                        type="button"
                        onClick={() => handleCopy(codeString, codeKey)}
                        className="miku-press min-h-[44px] inline-flex items-center gap-1.5 px-3 rounded-md hover:bg-[#262830] text-xs text-[#E2E4E9]"
                      >
                        {copiedCodeKey === codeKey ? (
                          <>
                            <Check size={13} aria-hidden="true" className="text-[#82D5C8]" />
                            <span className="text-[#82D5C8]">Tersalin</span>
                          </>
                        ) : (
                          <>
                            <Copy size={13} aria-hidden="true" />
                            <span>Salin</span>
                          </>
                        )}
                      </button>
                    </div>
                    <pre className="p-4 overflow-x-auto text-[13px] font-mono leading-relaxed text-[#E2E4E9]">
                      <code>{children}</code>
                    </pre>
                  </div>
                );
              }
            }}
          >
            {currentChapter.content_markdown}
          </ReactMarkdown>
        </article>

        <div className="mt-10 pt-6 border-t border-miku-border flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => handleSelectChapter(activeChapterIndex - 1)}
            disabled={activeChapterIndex === 0}
            className="miku-press min-h-[44px] inline-flex items-center gap-1.5 px-4 rounded-lg bg-miku-chip hover:bg-miku-elevated text-sm font-semibold text-miku-text disabled:opacity-35"
          >
            <ChevronLeft size={16} aria-hidden="true" />
            <span className="hidden sm:inline">Bab Sebelumnya</span>
            <span className="sm:hidden">Sebelumnya</span>
          </button>

          <span className="text-[13px] tabular-nums text-miku-muted">
            {activeChapterIndex + 1} / {chapters.length}
          </span>

          <button
            type="button"
            onClick={() => handleSelectChapter(activeChapterIndex + 1)}
            disabled={activeChapterIndex === chapters.length - 1}
            className="miku-press min-h-[44px] inline-flex items-center gap-1.5 px-4 rounded-lg bg-miku-chip hover:bg-miku-elevated text-sm font-semibold text-miku-text disabled:opacity-35"
          >
            <span className="hidden sm:inline">Bab Selanjutnya</span>
            <span className="sm:hidden">Selanjutnya</span>
            <ChevronRight size={16} aria-hidden="true" />
          </button>
        </div>

        <div className="mt-6 p-4 sm:p-5 rounded-lg bg-miku-chip flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-sm font-semibold text-miku-text">
              Sudah selesai membaca bab ini?
            </div>
            <p className="text-[13px] text-miku-muted mt-0.5">
              {isLoggedIn
                ? 'Tandai bab selesai untuk menambah +25 poin Leaderboard, lalu lanjut latihan CBT.'
                : 'Masuk akun untuk klaim +25 poin Leaderboard per bab, atau langsung uji diri di kuis CBT.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {isCurrentCompleted ? (
              <span className="min-h-[44px] inline-flex items-center gap-1.5 px-4 rounded-lg bg-miku-mint-bg text-miku-mint text-sm font-semibold">
                <CheckCircle2 size={15} aria-hidden="true" />
                <span>Selesai (+25)</span>
              </span>
            ) : isLoggedIn && onMarkChapterComplete ? (
              <button
                type="button"
                onClick={() => onMarkChapterComplete(currentChapter.id)}
                className="miku-press min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 rounded-lg bg-miku-primary-container hover:bg-miku-primary text-miku-on-primary-container hover:text-miku-on-primary text-sm font-semibold"
              >
                <CheckCircle2 size={15} aria-hidden="true" />
                <span>Tandai Selesai (+25 Poin)</span>
              </button>
            ) : onOpenAuth ? (
              <button
                type="button"
                onClick={onOpenAuth}
                className="miku-press min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 rounded-lg bg-miku-solid hover:bg-miku-elevated text-miku-primary text-sm font-semibold"
              >
                <span>Masuk (+25 Poin)</span>
              </button>
            ) : null}

            {onStartQuizTopic && (
              <button
                type="button"
                onClick={() => onStartQuizTopic(currentChapter.topic_title)}
                className="miku-press min-h-[44px] inline-flex items-center justify-center gap-2 px-5 rounded-lg bg-miku-primary text-miku-on-primary text-sm font-semibold hover:opacity-90"
              >
                <Play size={14} aria-hidden="true" />
                <span>Latihan Soal CBT</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
