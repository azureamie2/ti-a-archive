import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { Chapter } from '../types';
import { BookOpen, Copy, Check, Sparkles, Play, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';

interface ReaderViewProps {
  chapters: Chapter[];
  subjectSlug: string;
  onStartQuizTopic?: (topic: string) => void;
}

export const ReaderView: React.FC<ReaderViewProps> = ({
  chapters,
  onStartQuizTopic
}) => {
  const [activeChapterIndex, setActiveChapterIndex] = useState(0);
  const [copiedCodeId, setCopiedCodeId] = useState<string | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  if (!chapters || chapters.length === 0) {
    return (
      <div className="p-12 text-center border border-dashed border-white/10 rounded-2xl bg-white/[0.01]">
        <BookOpen size={36} className="mx-auto text-slate-500 mb-3" />
        <h3 className="text-base font-semibold text-slate-300">Materi Bacaan Belum Tersedia</h3>
        <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
          Ringkasan materi untuk mata kuliah ini sedang dalam penyusunan oleh tim dosen dan asisten.
        </p>
      </div>
    );
  }

  const currentChapter = chapters[activeChapterIndex] || chapters[0];

  const handleSelectChapter = (idx: number) => {
    setActiveChapterIndex(idx);
    setIsMobileMenuOpen(false);
    const container = document.getElementById('reader-content-top');
    if (container) {
      container.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCodeId(id);
    setTimeout(() => setCopiedCodeId(null), 2000);
  };

  return (
    <div id="reader-content-top" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Table of Contents Sidebar: static/relative on mobile so it stays in place and does not cover text, sticky on desktop */}
      <div className="lg:col-span-4 relative lg:sticky lg:top-24 bg-white dark:bg-[#0e1422] border border-slate-200 dark:border-white/10 rounded-2xl p-4 shadow-xl space-y-2 self-start transition-colors">
        <div className="flex items-center justify-between px-2 py-1">
          <div className="flex items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            <BookOpen size={14} className="text-emerald-500 dark:text-emerald-400" />
            <span>Daftar Bab Pembelajaran</span>
          </div>

          {/* Toggle for mobile screens */}
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="lg:hidden flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20 text-xs font-medium"
          >
            <span>{isMobileMenuOpen ? 'Tutup' : `Bab ${activeChapterIndex + 1}/${chapters.length}`}</span>
            <ChevronDown size={13} className={`transition-transform duration-200 ${isMobileMenuOpen ? 'rotate-180' : ''}`} />
          </button>
        </div>

        {/* Chapter list: collapsible on mobile, always visible on desktop */}
        <div className={`space-y-1 ${isMobileMenuOpen ? 'block' : 'hidden lg:block'}`}>
          {chapters.map((chap, idx) => (
            <button
              key={chap.id}
              onClick={() => handleSelectChapter(idx)}
              className={`w-full text-left px-3 py-2.5 rounded-xl text-xs transition-all flex items-start gap-2.5 group ${
                activeChapterIndex === idx
                  ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-800 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-500/30 font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.03] border border-transparent'
              }`}
            >
              <span className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 font-mono text-[10px] ${
                activeChapterIndex === idx
                  ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-400 font-bold'
                  : 'bg-slate-100 dark:bg-white/[0.05] text-slate-500 dark:text-slate-400'
              }`}>
                {idx + 1}
              </span>
              <span className="line-clamp-2">{chap.topic_title}</span>
            </button>
          ))}
        </div>

        {/* Mobile quick indicator when collapsed */}
        <div className={`lg:hidden ${isMobileMenuOpen ? 'hidden' : 'block'} pt-1`}>
          <div className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="truncate text-[11px]">
              <strong className="text-slate-900 dark:text-slate-200 font-medium">Bab {activeChapterIndex + 1}:</strong> {currentChapter.topic_title}
            </span>
          </div>
        </div>
      </div>

      {/* Main Chapter Content Container */}
      <div className="lg:col-span-8 bg-white dark:bg-[#0e1422] border border-slate-200 dark:border-white/10 rounded-2xl p-6 sm:p-10 shadow-xl transition-colors">
        <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-white/10 mb-6">
          <span className="text-xs font-mono text-slate-500 uppercase tracking-wider">
            Bab {activeChapterIndex + 1} dari {chapters.length}
          </span>
          <div className="flex items-center gap-1.5 text-xs text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-200 dark:border-emerald-500/20">
            <Sparkles size={12} />
            <span>Materi UTS Terstandar Lengkap</span>
          </div>
        </div>

        <div className="prose-content text-slate-800 dark:text-slate-300">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              h1: ({ children }) => (
                <h1 className="font-serif text-3xl sm:text-4xl font-normal tracking-tight text-slate-900 dark:text-slate-100 mt-6 mb-4 border-b border-slate-200 dark:border-white/10 pb-3">
                  {children}
                </h1>
              ),
              h2: ({ children }) => (
                <h2 className="font-serif text-xl sm:text-2xl font-normal tracking-tight text-slate-900 dark:text-slate-100 mt-8 mb-3 border-l-2 border-slate-400 pl-3">
                  {children}
                </h2>
              ),
              h3: ({ children }) => (
                <h3 className="text-sm sm:text-base font-bold text-emerald-700 dark:text-emerald-400 mt-5 mb-2 font-mono">
                  {children}
                </h3>
              ),
              p: ({ children }) => (
                <p className="text-xs sm:text-sm leading-relaxed text-slate-800 dark:text-slate-300 my-2.5">
                  {children}
                </p>
              ),
              strong: ({ children }) => (
                <strong className="font-bold text-slate-950 dark:text-slate-100">
                  {children}
                </strong>
              ),
              em: ({ children }) => (
                <em className="italic text-slate-900 dark:text-slate-200 font-medium">
                  {children}
                </em>
              ),
              ul: ({ children }) => (
                <ul className="list-disc ml-5 space-y-1.5 my-3 text-xs sm:text-sm text-slate-800 dark:text-slate-300">
                  {children}
                </ul>
              ),
              ol: ({ children }) => (
                <ol className="list-decimal ml-5 space-y-1.5 my-3 text-xs sm:text-sm text-slate-800 dark:text-slate-300">
                  {children}
                </ol>
              ),
              li: ({ children }) => (
                <li className="leading-relaxed text-slate-800 dark:text-slate-300">
                  {children}
                </li>
              ),
              blockquote: ({ children }) => (
                <blockquote className="my-4 p-4 rounded-xl bg-amber-50 dark:bg-amber-500/10 border-l-4 border-amber-500 text-amber-950 dark:text-amber-200 text-xs sm:text-sm leading-relaxed font-medium">
                  {children}
                </blockquote>
              ),
              img: ({ src, alt }: any) => (
                <figure className="my-6">
                  <div className="overflow-hidden rounded-xl border border-white/10 bg-[#070a10] shadow-xl p-2 flex items-center justify-center">
                    <img
                      src={src}
                      alt={alt || 'Ilustrasi Materi'}
                      className="max-h-[500px] w-auto max-w-full rounded-lg object-contain"
                      loading="lazy"
                    />
                  </div>
                  {alt && (
                    <figcaption className="mt-2 text-center text-xs font-mono text-slate-400">
                      ▲ {alt}
                    </figcaption>
                  )}
                </figure>
              ),
              table: ({ children }) => (
                <div className="my-6 overflow-x-auto rounded-xl border border-slate-200 dark:border-white/10 shadow-sm bg-white dark:bg-[#0e1422]">
                  <table className="w-full text-left text-xs border-collapse">
                    {children}
                  </table>
                </div>
              ),
              thead: ({ children }) => (
                <thead className="bg-slate-100 dark:bg-[#12192b] border-b border-slate-200 dark:border-white/10 text-slate-900 dark:text-slate-200 font-bold font-mono">
                  {children}
                </thead>
              ),
              th: ({ children }) => (
                <th className="px-4 py-3 border-r border-slate-200 dark:border-white/5 last:border-r-0 text-slate-900 dark:text-slate-200 font-semibold">
                  {children}
                </th>
              ),
              tbody: ({ children }) => (
                <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                  {children}
                </tbody>
              ),
              tr: ({ children }) => (
                <tr className="hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors">
                  {children}
                </tr>
              ),
              td: ({ children }) => (
                <td className="px-4 py-3 text-slate-700 dark:text-slate-300 border-r border-slate-100 dark:border-white/5 last:border-r-0 text-xs leading-relaxed">
                  {children}
                </td>
              ),
              pre: ({ children }: any) => <>{children}</>,
              code: ({ className, children, ...props }: any) => {
                const codeString = String(children).replace(/\n$/, '');
                const langMatch = /language-(\w+)/.exec(className || '');
                const lang = langMatch ? langMatch[1] : '';
                const isInline = !langMatch && !String(children).includes('\n');

                if (isInline) {
                  return (
                    <code className="px-1.5 py-0.5 mx-0.5 rounded bg-emerald-50 dark:bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 font-mono text-[11px] border border-emerald-200 dark:border-emerald-500/20 font-semibold" {...props}>
                      {children}
                    </code>
                  );
                }

                const codeId = `code_${Math.random().toString(36).substring(2, 7)}`;

                return (
                  <div className="my-5 rounded-xl border border-slate-700 dark:border-white/10 bg-[#0d1117] dark:bg-[#070a10] overflow-hidden shadow-lg">
                    <div className="flex items-center justify-between px-4 py-2 border-b border-slate-800 dark:border-white/10 bg-slate-800/50 dark:bg-white/[0.02] text-xs font-mono text-slate-400">
                      <span>{lang || 'text'}</span>
                      <button
                        onClick={() => handleCopy(codeString, codeId)}
                        className="flex items-center gap-1.5 px-2 py-1 rounded bg-white/[0.08] hover:bg-white/[0.14] text-[11px] text-slate-200 transition-colors"
                      >
                        {copiedCodeId === codeId ? (
                          <>
                            <Check size={12} className="text-emerald-400" />
                            <span className="text-emerald-400">Tersalin</span>
                          </>
                        ) : (
                          <>
                            <Copy size={12} />
                            <span>Salin</span>
                          </>
                        )}
                      </button>
                    </div>
                    <pre className="p-4 overflow-x-auto text-xs font-mono leading-relaxed text-slate-100">
                      <code>{children}</code>
                    </pre>
                  </div>
                );
              }
            }}
          >
            {currentChapter.content_markdown}
          </ReactMarkdown>
        </div>

        {/* Navigation between chapters */}
        <div className="mt-10 pt-6 border-t border-white/10 flex items-center justify-between gap-4">
          <button
            onClick={() => handleSelectChapter(activeChapterIndex - 1)}
            disabled={activeChapterIndex === 0}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium transition-all ${
              activeChapterIndex === 0
                ? 'opacity-30 cursor-not-allowed text-slate-500'
                : 'bg-white/[0.04] hover:bg-white/[0.08] text-slate-300 border border-white/10'
            }`}
          >
            <ChevronLeft size={14} />
            <span className="hidden sm:inline">Bab Sebelumnya</span>
            <span className="sm:hidden">Sebelumnya</span>
          </button>

          <span className="text-xs font-mono text-slate-400">
            Bab {activeChapterIndex + 1} dari {chapters.length}
          </span>

          <button
            onClick={() => handleSelectChapter(activeChapterIndex + 1)}
            disabled={activeChapterIndex === chapters.length - 1}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium transition-all ${
              activeChapterIndex === chapters.length - 1
                ? 'opacity-30 cursor-not-allowed text-slate-500'
                : 'bg-white/[0.04] hover:bg-white/[0.08] text-slate-300 border border-white/10'
            }`}
          >
            <span className="hidden sm:inline">Bab Selanjutnya</span>
            <span className="sm:hidden">Selanjutnya</span>
            <ChevronRight size={14} />
          </button>
        </div>

        {/* Bottom CTA to Jump into Quiz */}
        <div className="mt-6 pt-4 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4 bg-white/[0.02] p-4 rounded-xl">
          <div>
            <div className="text-xs font-semibold text-slate-200">Sudah Paham Materi Bab Ini?</div>
            <div className="text-[11px] text-slate-400">Uji daya ingat dan pemahaman Anda lewat latihan soal CBT.</div>
          </div>
          {onStartQuizTopic && (
            <button
              onClick={() => onStartQuizTopic(currentChapter.topic_title)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium transition-all shadow-lg shadow-emerald-900/30 shrink-0"
            >
              <Play size={14} />
              <span>Uji Pemahaman Bab Ini</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
