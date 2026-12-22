import React, { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Code2,
  Play,
  AlertTriangle,
  AlertCircle,
  MessageSquare,
  ChevronLeft,
  ChevronRight,
  Terminal
} from 'lucide-react';
import { SQL_CURRICULUM_MODULES, MARIADB_ERROR_GUIDE } from '../../data/sqlCurriculum';
import { MikuCard, getGroupRadiusClass, getPositionForIndex } from '../MikuUI';

interface SqlCurriculumViewProps {
  onTryInSandbox: (sql: string) => void;
  onJumpToExam: () => void;
  completedModuleIds?: string[];
  onCompleteModule?: (moduleId: string, title: string) => void;
  isLoggedIn?: boolean;
  onOpenAuth?: () => void;
}

export const SqlCurriculumView: React.FC<SqlCurriculumViewProps> = ({
  onTryInSandbox,
  onJumpToExam,
  completedModuleIds = [],
  onCompleteModule,
  isLoggedIn = false,
  onOpenAuth
}) => {
  const [activeId, setActiveId] = useState(SQL_CURRICULUM_MODULES[0].id);

  const activeIndex = Math.max(
    0,
    SQL_CURRICULUM_MODULES.findIndex(m => m.id === activeId)
  );
  const currentModule = SQL_CURRICULUM_MODULES[activeIndex] || SQL_CURRICULUM_MODULES[0];
  const prevModule = activeIndex > 0 ? SQL_CURRICULUM_MODULES[activeIndex - 1] : null;
  const nextModule =
    activeIndex < SQL_CURRICULUM_MODULES.length - 1 ? SQL_CURRICULUM_MODULES[activeIndex + 1] : null;
  const isCompleted = completedModuleIds.includes(currentModule.id);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <aside className="lg:col-span-4 space-y-3 lg:sticky lg:top-20">
        <div className="px-1 space-y-1">
          <div className="text-[13px] font-semibold text-miku-primary flex items-center gap-1.5">
            <BookOpen size={14} aria-hidden="true" />
            <span>Kurikulum Ujian Live (Jobsheet 11 - 13)</span>
          </div>
          <p className="text-sm text-miku-muted">
            Pelajari anatomi sintaks, jebakan umum, dan cara menjawab pertanyaan lisan dosen.
          </p>
        </div>

        <div className="flex flex-col gap-1">
          {SQL_CURRICULUM_MODULES.map((mod, idx) => {
            const isSelected = mod.id === currentModule.id;
            const modDone = completedModuleIds.includes(mod.id);
            const radiusClass = getGroupRadiusClass(
              getPositionForIndex(idx, SQL_CURRICULUM_MODULES.length)
            );
            return (
              <button
                key={mod.id}
                type="button"
                aria-current={isSelected ? 'step' : undefined}
                onClick={() => setActiveId(mod.id)}
                className={`miku-press w-full text-left px-4 py-3.5 min-h-[60px] transition-colors ${radiusClass} ${
                  isSelected
                    ? 'bg-miku-primary-container text-miku-on-primary-container'
                    : 'bg-miku-solid hover:bg-miku-elevated text-miku-text'
                }`}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`w-7 h-7 rounded-md text-xs tabular-nums font-bold inline-flex items-center justify-center shrink-0 mt-0.5 ${
                      modDone
                        ? 'bg-miku-mint text-miku-on-primary'
                        : isSelected
                          ? 'bg-miku-primary text-miku-on-primary'
                          : 'bg-miku-chip text-miku-primary'
                    }`}
                  >
                    {modDone ? <CheckCircle2 size={14} aria-hidden="true" /> : mod.order}
                  </span>
                  <div className="min-w-0">
                    <div
                      className={`text-xs font-medium ${
                        isSelected ? 'text-miku-on-primary-container/85' : 'text-miku-primary'
                      }`}
                    >
                      {mod.badge}
                    </div>
                    <div className="text-sm font-semibold leading-snug mt-0.5">{mod.title}</div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <MikuCard className="p-4 space-y-3 bg-miku-solid">
          <div className="text-sm font-semibold text-miku-text flex items-center gap-2">
            <Terminal size={15} aria-hidden="true" className="text-miku-primary" />
            <span>Siap Uji Kemampuan?</span>
          </div>
          <p className="text-sm text-miku-muted leading-relaxed">
            Langsung praktik 30 soal bertahap dari dasar sampai level ujian live di database db_toko dengan pemeriksaan otomatis.
          </p>
          <button
            type="button"
            onClick={onJumpToExam}
            className="miku-press w-full min-h-[44px] px-4 rounded-lg bg-miku-primary text-miku-on-primary text-sm font-semibold hover:opacity-90"
          >
            Buka 30 Soal Ujian Live
          </button>
        </MikuCard>
      </aside>

      <div className="lg:col-span-8 space-y-5 min-w-0">
        <div className="rounded-lg bg-miku-solid p-5 sm:p-7 space-y-5">
          <div className="space-y-1.5">
            <div className="text-[13px] font-semibold text-miku-primary tabular-nums">
              Modul {currentModule.order} dari {SQL_CURRICULUM_MODULES.length} · {currentModule.badge}
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-[-0.02em] text-miku-text leading-tight">
              {currentModule.title}
            </h2>
            <p className="text-sm sm:text-[15px] text-miku-muted leading-relaxed">
              {currentModule.subtitle}
            </p>
          </div>

          <div className="space-y-3 text-sm sm:text-[15px] text-miku-text leading-[1.7]">
            {currentModule.overview.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>

          <div className="rounded-lg bg-miku-chip p-4 space-y-2.5">
            <div className="text-[13px] font-semibold text-miku-primary flex items-center gap-1.5">
              <CheckCircle2 size={15} aria-hidden="true" />
              <span>Aturan Kunci yang Wajib Dikuasai</span>
            </div>
            <ul className="space-y-2 text-sm text-miku-text leading-relaxed">
              {currentModule.keyRules.map((rule, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-md bg-miku-primary-container text-miku-on-primary-container text-xs tabular-nums font-bold inline-flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="rounded-lg bg-miku-solid p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2 text-base font-bold text-miku-text">
            <Code2 size={17} aria-hidden="true" className="text-miku-primary" />
            <span>Pola Sintaks &amp; Bedah Per Klausa</span>
          </div>

          <pre className="p-4 rounded-lg bg-[#16171C] text-[#E2E4E9] font-mono text-[13px] sm:text-sm overflow-x-auto leading-relaxed">
            <code>{currentModule.syntaxPattern}</code>
          </pre>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead className="text-[13px] text-miku-muted border-b border-miku-border">
                <tr>
                  <th className="py-2.5 pr-4 font-medium whitespace-nowrap">Klausa / Sintaks</th>
                  <th className="py-2.5 px-4 font-medium">Fungsi &amp; Cara Kerja</th>
                  <th className="py-2.5 pl-4 font-medium whitespace-nowrap">Contoh</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-miku-border">
                {currentModule.syntaxAnatomy.map((row, idx) => (
                  <tr key={idx} className="hover:bg-miku-elevated/60 transition-colors">
                    <td className="py-3 pr-4 font-mono text-[13px] font-semibold text-miku-primary whitespace-nowrap align-top">
                      {row.clause}
                    </td>
                    <td className="py-3 px-4 text-miku-text leading-relaxed align-top">
                      {row.role}
                    </td>
                    <td className="py-3 pl-4 font-mono text-[13px] text-miku-muted whitespace-nowrap align-top">
                      {row.example}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {currentModule.comparison && (
          <div className="rounded-lg bg-miku-solid p-5 sm:p-6 space-y-3.5">
            <h3 className="text-base font-bold text-miku-text">{currentModule.comparison.title}</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead className="text-[13px] text-miku-muted border-b border-miku-border">
                  <tr>
                    {currentModule.comparison.headers.map(h => (
                      <th key={h} className="py-2.5 px-3 first:pl-0 last:pr-0 font-medium">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-miku-border">
                  {currentModule.comparison.rows.map((row, idx) => (
                    <tr key={idx} className="hover:bg-miku-elevated/60 transition-colors">
                      <td className="py-3 pr-3 font-mono text-[13px] font-semibold text-miku-primary align-top">
                        {row.item}
                      </td>
                      <td className="py-3 px-3 text-miku-text leading-relaxed align-top">{row.colA}</td>
                      <td className="py-3 pl-3 text-miku-muted leading-relaxed align-top">{row.colB}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="rounded-lg bg-miku-solid p-5 sm:p-6 space-y-4">
          <h3 className="text-base font-bold text-miku-text">Contoh Praktik Langsung di db_toko</h3>
          <div className="space-y-4">
            {currentModule.examples.map((ex, idx) => (
              <div key={idx} className="rounded-lg bg-miku-elevated p-4 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div>
                    <h4 className="text-sm sm:text-[15px] font-semibold text-miku-text">{ex.title}</h4>
                    <p className="text-[13px] text-miku-muted mt-0.5">{ex.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onTryInSandbox(ex.sql)}
                    className="miku-press min-h-[44px] inline-flex items-center justify-center gap-2 px-4 rounded-lg bg-miku-primary text-miku-on-primary text-sm font-semibold hover:opacity-90 shrink-0"
                  >
                    <Play size={13} aria-hidden="true" fill="currentColor" />
                    <span>Coba di Sandbox</span>
                  </button>
                </div>
                <pre className="p-3.5 rounded-lg bg-[#16171C] text-[#E2E4E9] font-mono text-[13px] overflow-x-auto leading-relaxed">
                  <code>{ex.sql}</code>
                </pre>
                <p className="text-[13px] text-miku-primary font-medium">{ex.takeaway}</p>
              </div>
            ))}
          </div>
        </div>

        {currentModule.id === 'troubleshooting' && (
          <div className="rounded-lg bg-miku-solid p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2 text-base font-bold text-miku-text">
              <AlertCircle size={17} aria-hidden="true" className="text-miku-error" />
              <span>Kamus 9 Kode Error MariaDB Paling Sering Muncul</span>
            </div>
            <div className="space-y-3">
              {MARIADB_ERROR_GUIDE.map(err => (
                <div key={err.code} className="rounded-lg bg-miku-elevated p-4 space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-md bg-miku-error-bg text-miku-error">
                      {err.code}
                    </span>
                    <span className="text-sm font-semibold text-miku-text">{err.name}</span>
                  </div>
                  <p className="text-sm text-miku-muted leading-relaxed">{err.cause}</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    <div className="rounded-lg bg-[#16171C] p-3 space-y-1">
                      <div className="text-xs font-semibold text-miku-error">Salah (Picu Error):</div>
                      <pre className="font-mono text-xs text-[#E2E4E9] overflow-x-auto whitespace-pre-wrap break-words">
                        <code>{err.wrongSql}</code>
                      </pre>
                    </div>
                    <div className="rounded-lg bg-[#16171C] p-3 space-y-1">
                      <div className="text-xs font-semibold text-miku-mint">Perbaikan Benar:</div>
                      <pre className="font-mono text-xs text-[#E2E4E9] overflow-x-auto whitespace-pre-wrap break-words">
                        <code>{err.fixedSql}</code>
                      </pre>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-lg bg-miku-solid p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-miku-warning">
              <AlertTriangle size={16} aria-hidden="true" />
              <span>Jebakan Umum Saat Praktikum</span>
            </div>
            <div className="space-y-2.5">
              {currentModule.pitfalls.map((pitfall, idx) => (
                <div key={idx} className="rounded-lg bg-miku-chip p-3.5 space-y-1.5 text-sm leading-relaxed">
                  <div className="font-semibold text-miku-error">Jebakan: {pitfall.trap}</div>
                  <div className="text-miku-text">Solusi: {pitfall.fix}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-lg bg-miku-solid p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-miku-primary">
              <MessageSquare size={16} aria-hidden="true" />
              <span>Kalau Dosen Tanya Saat Ujian Live</span>
            </div>
            <div className="space-y-2.5">
              {currentModule.oralQAs.map((qa, idx) => (
                <div key={idx} className="rounded-lg bg-miku-chip p-3.5 space-y-1.5 text-sm leading-relaxed">
                  <div className="font-semibold text-miku-text">Tanya: {qa.question}</div>
                  <div className="text-miku-muted">Jawab: {qa.answer}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-lg bg-miku-solid p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="text-sm font-semibold text-miku-text">
              {isCompleted
                ? `Modul ${currentModule.order} sudah ditandai selesai.`
                : `Sudah memahami Modul ${currentModule.order}: ${currentModule.badge}?`}
            </div>
            <p className="text-[13px] text-miku-muted">
              {isLoggedIn
                ? 'Tandai selesai untuk menyimpan progres dan menambah +15 poin Leaderboard.'
                : 'Masuk akun untuk menyimpan progres belajar dan mendapatkan +15 poin Leaderboard.'}
            </p>
          </div>

          {isCompleted ? (
            <span className="min-h-[44px] inline-flex items-center gap-1.5 px-4 rounded-lg bg-miku-mint-bg text-miku-mint text-sm font-semibold shrink-0">
              <CheckCircle2 size={15} aria-hidden="true" />
              <span>Selesai (+15 poin)</span>
            </span>
          ) : isLoggedIn ? (
            <button
              type="button"
              onClick={() => onCompleteModule?.(currentModule.id, currentModule.title)}
              className="miku-press min-h-[44px] inline-flex items-center justify-center gap-2 px-4 rounded-lg bg-miku-primary text-miku-on-primary text-sm font-semibold hover:opacity-90 shrink-0"
            >
              <CheckCircle2 size={15} aria-hidden="true" />
              <span>Tandai Paham (+15 Poin)</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="miku-press min-h-[44px] inline-flex items-center justify-center gap-2 px-4 rounded-lg bg-miku-chip hover:bg-miku-elevated text-miku-primary text-sm font-semibold shrink-0"
            >
              <span>Masuk untuk Klaim +15 Poin</span>
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          {prevModule ? (
            <button
              type="button"
              onClick={() => setActiveId(prevModule.id)}
              className="miku-press min-h-[44px] inline-flex items-center gap-2 px-4 rounded-lg bg-miku-solid hover:bg-miku-elevated text-sm font-semibold text-miku-text"
            >
              <ChevronLeft size={16} aria-hidden="true" />
              <span>Modul {prevModule.order}: {prevModule.badge}</span>
            </button>
          ) : (
            <span />
          )}

          {nextModule ? (
            <button
              type="button"
              onClick={() => setActiveId(nextModule.id)}
              className="miku-press min-h-[44px] inline-flex items-center gap-2 px-4 rounded-lg bg-miku-primary text-miku-on-primary text-sm font-semibold hover:opacity-90"
            >
              <span>Lanjut Modul {nextModule.order}: {nextModule.badge}</span>
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onJumpToExam}
              className="miku-press min-h-[44px] inline-flex items-center gap-2 px-5 rounded-lg bg-miku-primary text-miku-on-primary text-sm font-semibold hover:opacity-90"
            >
              <span>Mulai 30 Soal Ujian Live</span>
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
