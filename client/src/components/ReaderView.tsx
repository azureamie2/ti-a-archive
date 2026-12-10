import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { Chapter } from '../types';
import {
  BookOpen,
  Copy,
  Check,
  Play,
  ChevronDown,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { MikuCard, MikuStateCard } from './MikuUI';

interface ReaderViewProps {
  chapters: Chapter[];
  subjectSlug: string;
  accentName?: string;
  selectedChapterId?: string | null;
  onChapterChange?: (chapterId: string) => void;
  onStartQuizTopic?: (topic: string) => void;
}

export const ReaderView: React.FC<ReaderViewProps> = ({
  chapters,
  selectedChapterId,
  onChapterChange,
  onStartQuizTopic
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
    <div id="reader-content-top" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Chapter Table of Contents */}
      <MikuCard className="lg:col-span-4 relative lg:sticky lg:top-20 p-4 space-y-3">
        <div className="flex items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2 text-sm font-bold text-miku-primary">
            <BookOpen size={16} aria-hidden="true" />
            <span>Daftar Bab</span>
          </div>

          <button
            type="button"
            aria-expanded={isMobileMenuOpen}
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="lg:hidden min-h-[44px] inline-flex items-center gap-1.5 px-3.5 rounded-2xl bg-miku-chip border border-miku-border-strong text-xs font-semibold text-miku-text"
          >
            <span>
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
            return (
              <button
                key={chap.id}
                type="button"
                aria-current={isActive ? 'true' : undefined}
                onClick={() => handleSelectChapter(idx)}
                className={`w-full min-h-[46px] text-left px-3 py-2.5 rounded-2xl text-xs sm:text-sm transition-colors flex items-start gap-2.5 ${
                  isActive
                    ? 'bg-miku-primary-container text-miku-on-primary-container font-semibold'
                    : 'text-miku-muted hover:text-miku-text hover:bg-miku-elevated'
                }`}
              >
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 font-mono text-[11px] font-bold mt-0.5 ${
                    isActive
                      ? 'bg-miku-primary text-miku-on-primary'
                      : 'bg-miku-chip text-miku-muted'
                  }`}
                >
                  {idx + 1}
                </span>
                <span className="line-clamp-2 leading-snug">{chap.topic_title}</span>
              </button>
            );
          })}
        </nav>

        {/* Mobile current chapter summary when collapsed */}
        {!isMobileMenuOpen && (
          <div className="lg:hidden px-3 py-2.5 rounded-2xl bg-miku-chip text-xs text-miku-muted truncate">
            <strong className="text-miku-text font-semibold">
              Bab {activeChapterIndex + 1}:
            </strong>{' '}
            {currentChapter.topic_title}
          </div>
        )}
      </MikuCard>

      {/* Main Chapter Reading Area */}
      <MikuCard className="lg:col-span-8 p-6 sm:p-10 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-miku-border mb-6">
          <span className="text-xs font-mono font-semibold text-miku-primary">
            Bab {activeChapterIndex + 1} dari {chapters.length}
          </span>
          <span className="text-xs font-medium px-3 py-1 rounded-full bg-miku-chip text-miku-muted">
            Ringkasan Materi
          </span>
        </div>

        <article className="max-w-none text-miku-text">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              h1: ({ children }) => (
                <h2 className="text-[clamp(1.45rem,2.4vw,1.9rem)] font-extrabold tracking-tight text-miku-text mt-2 mb-4 pb-3 border-b border-miku-border leading-snug">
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
                <p className="text-sm sm:text-[15px] leading-[1.75] text-miku-text my-3">
                  {children}
                </p>
              ),
              strong: ({ children }) => (
                <strong className="font-bold text-miku-text">{children}</strong>
              ),
              em: ({ children }) => <em className="italic text-miku-text">{children}</em>,
              ul: ({ children }) => (
                <ul className="list-disc ml-5 space-y-2 my-3.5 text-sm sm:text-[15px] leading-[1.7] text-miku-text">
                  {children}
                </ul>
              ),
              ol: ({ children }) => (
                <ol className="list-decimal ml-5 space-y-2 my-3.5 text-sm sm:text-[15px] leading-[1.7] text-miku-text">
                  {children}
                </ol>
              ),
              li: ({ children }) => <li className="leading-[1.7]">{children}</li>,
              blockquote: ({ children }) => (
                <blockquote className="my-5 p-4 rounded-2xl bg-miku-chip border border-miku-border-strong text-miku-text text-sm leading-relaxed">
                  {children}
                </blockquote>
              ),
              img: ({ src, alt }) => (
                <figure className="my-6">
                  <div className="overflow-hidden rounded-2xl border border-miku-border bg-miku-code p-2 flex items-center justify-center">
                    <img
                      src={src}
                      alt={alt || 'Ilustrasi materi pembelajaran'}
                      width={800}
                      height={450}
                      className="max-h-[480px] w-auto max-w-full h-auto rounded-xl object-contain"
                      loading="lazy"
                    />
                  </div>
                  {alt && (
                    <figcaption className="mt-2 text-center text-xs text-miku-muted">
                      {alt}
                    </figcaption>
                  )}
                </figure>
              ),
              table: ({ children }) => (
                <div className="my-6 overflow-x-auto rounded-2xl border border-miku-border bg-miku-elevated">
                  <table className="w-full text-left text-xs sm:text-sm border-collapse">
                    {children}
                  </table>
                </div>
              ),
              thead: ({ children }) => (
                <thead className="bg-miku-chip border-b border-miku-border text-miku-text font-semibold">
                  {children}
                </thead>
              ),
              th: ({ children }) => (
                <th className="px-4 py-3 border-r border-miku-border last:border-r-0 font-semibold">
                  {children}
                </th>
              ),
              tbody: ({ children }) => (
                <tbody className="divide-y divide-miku-border">{children}</tbody>
              ),
              tr: ({ children }) => (
                <tr className="hover:bg-miku-card transition-colors">{children}</tr>
              ),
              td: ({ children }) => (
                <td className="px-4 py-3 text-miku-text border-r border-miku-border last:border-r-0 leading-relaxed">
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
                  <div className="my-5 rounded-2xl border border-miku-border bg-miku-code overflow-hidden">
                    <div className="flex items-center justify-between px-4 py-2 border-b border-[#283634] bg-[#161D1C] text-xs font-mono text-[#BEC9C6]">
                      <span>{lang || 'kode'}</span>
                      <button
                        type="button"
                        onClick={() => handleCopy(codeString, codeKey)}
                        className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#252B2A] hover:bg-[#334B47] text-xs text-[#DDE4E1] transition-colors"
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
                    <pre className="p-4 overflow-x-auto text-xs sm:text-[13px] font-mono leading-relaxed text-[#DDE4E1]">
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

        {/* Chapter Pagination */}
        <div className="mt-10 pt-6 border-t border-miku-border flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => handleSelectChapter(activeChapterIndex - 1)}
            disabled={activeChapterIndex === 0}
            className="min-h-[44px] inline-flex items-center gap-1.5 px-4 rounded-2xl bg-miku-chip hover:bg-miku-elevated border border-miku-border-strong text-xs sm:text-sm font-semibold text-miku-text disabled:opacity-35 transition-colors"
          >
            <ChevronLeft size={16} aria-hidden="true" />
            <span className="hidden sm:inline">Bab Sebelumnya</span>
            <span className="sm:hidden">Sebelumnya</span>
          </button>

          <span className="text-xs font-mono text-miku-muted">
            {activeChapterIndex + 1} / {chapters.length}
          </span>

          <button
            type="button"
            onClick={() => handleSelectChapter(activeChapterIndex + 1)}
            disabled={activeChapterIndex === chapters.length - 1}
            className="min-h-[44px] inline-flex items-center gap-1.5 px-4 rounded-2xl bg-miku-chip hover:bg-miku-elevated border border-miku-border-strong text-xs sm:text-sm font-semibold text-miku-text disabled:opacity-35 transition-colors"
          >
            <span className="hidden sm:inline">Bab Selanjutnya</span>
            <span className="sm:hidden">Selanjutnya</span>
            <ChevronRight size={16} aria-hidden="true" />
          </button>
        </div>

        {/* Quiz CTA */}
        {onStartQuizTopic && (
          <div className="mt-6 p-4 sm:p-5 rounded-[20px] bg-miku-chip border border-miku-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-sm font-bold text-miku-text">
                Sudah selesai membaca bab ini?
              </div>
              <p className="text-xs text-miku-muted mt-0.5">
                Lanjutkan dengan latihan soal CBT untuk mengukur pemahaman materi.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onStartQuizTopic(currentChapter.topic_title)}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 rounded-2xl bg-miku-primary text-miku-on-primary text-xs sm:text-sm font-bold hover:opacity-90 transition-opacity shrink-0"
            >
              <Play size={14} aria-hidden="true" />
              <span>Latihan Soal CBT</span>
            </button>
          </div>
        )}
      </MikuCard>
    </div>
  );
};
