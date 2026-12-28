import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  Edit3,
  Inbox,
  RotateCcw,
  Search
} from 'lucide-react';
import type { Subject } from '../types';

export interface AdminQuestionReport {
  id: string;
  question_id: string;
  subject_slug: string;
  subject_name: string | null;
  reason: string;
  user_id: string | null;
  reporter_name: string | null;
  reporter_nim: string | null;
  created_at: string;
  question_subtopic: string | null;
  question_text: string | null;
  code_snippet: string | null;
  options: string[] | null;
  correct_index: number | null;
  explanation: string | null;
  points: number | null;
}

interface AdminReportsTabProps {
  reports: AdminQuestionReport[];
  subjects: Subject[];
  loading: boolean;
  error: string | null;
  deletingId: string | null;
  onReload: () => void;
  onDeleteReport: (id: string) => void;
  onEditQuestion: (report: AdminQuestionReport) => void;
}

function formatReportDate(value: string): string {
  const normalized = value.includes('T') ? value : `${value.replace(' ', 'T')}Z`;
  const parsed = new Date(normalized);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export const AdminReportsTab: React.FC<AdminReportsTabProps> = ({
  reports,
  subjects,
  loading,
  error,
  deletingId,
  onReload,
  onDeleteReport,
  onEditQuestion
}) => {
  const [subjectFilter, setSubjectFilter] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const filteredReports = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return reports.filter(report => {
      if (subjectFilter && report.subject_slug !== subjectFilter) {
        return false;
      }
      if (!query) return true;
      const haystack = [
        report.reason,
        report.question_text,
        report.question_subtopic,
        report.subject_name,
        report.subject_slug,
        report.reporter_name,
        report.reporter_nim
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(query);
    });
  }, [reports, subjectFilter, searchQuery]);

  const hasActiveFilter = subjectFilter !== '' || searchQuery.trim() !== '';

  return (
    <div className="rounded-lg bg-miku-solid p-5 sm:p-6 space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-miku-border">
        <div className="space-y-1">
          <h2 className="text-base font-bold text-miku-text tabular-nums">
            Laporan Soal ({filteredReports.length}
            {hasActiveFilter ? ` dari ${reports.length}` : ''})
          </h2>
          <p className="text-[13px] text-miku-muted">
            Daftar laporan kesalahan atau kendala soal yang dikirim peserta dari mode Latihan Mandiri.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end gap-2.5">
          <div className="sm:w-52">
            <label
              htmlFor="admin-report-subject"
              className="block text-[13px] font-semibold text-miku-text mb-1"
            >
              Mata kuliah
            </label>
            <select
              id="admin-report-subject"
              value={subjectFilter}
              onChange={e => setSubjectFilter(e.target.value)}
              className="w-full min-h-[44px] bg-miku-chip rounded-lg px-3 py-2 text-sm text-miku-text"
            >
              <option value="">Semua Mata Kuliah</option>
              {subjects.map(s => (
                <option key={s.slug} value={s.slug}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:w-64">
            <label
              htmlFor="admin-report-search"
              className="block text-[13px] font-semibold text-miku-text mb-1"
            >
              Cari laporan
            </label>
            <div className="relative">
              <Search
                size={15}
                aria-hidden="true"
                className="absolute left-3.5 top-3.5 text-miku-muted"
              />
              <input
                id="admin-report-search"
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Alasan, soal, atau pelapor..."
                className="w-full min-h-[44px] bg-miku-chip rounded-lg pl-10 pr-3 py-2 text-sm text-miku-text placeholder:text-miku-muted"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={onReload}
            disabled={loading}
            className="miku-press min-h-[44px] inline-flex items-center justify-center gap-2 px-4 rounded-lg bg-miku-chip hover:bg-miku-elevated text-sm font-semibold text-miku-text disabled:opacity-50 shrink-0"
          >
            <RotateCcw
              size={14}
              aria-hidden="true"
              className={loading ? 'animate-spin' : ''}
            />
            <span>Muat Ulang</span>
          </button>
        </div>
      </div>

      {loading && reports.length === 0 ? (
        <div
          role="status"
          className="py-12 flex flex-col items-center justify-center gap-3 text-center"
        >
          <span
            className="w-6 h-6 rounded-full border-2 border-miku-secondary border-t-miku-primary animate-spin"
            aria-hidden="true"
          />
          <p className="text-sm text-miku-muted">Memuat daftar laporan soal...</p>
        </div>
      ) : error ? (
        <div
          role="alert"
          className="p-5 rounded-lg bg-miku-error-bg text-miku-error flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-2.5 text-sm">
            <AlertCircle size={16} aria-hidden="true" className="shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={onReload}
            className="miku-press min-h-[44px] inline-flex items-center justify-center gap-2 px-4 rounded-lg bg-miku-solid text-miku-text text-sm font-semibold hover:bg-miku-elevated shrink-0"
          >
            <RotateCcw size={14} aria-hidden="true" />
            <span>Coba Lagi</span>
          </button>
        </div>
      ) : reports.length === 0 ? (
        <div className="py-12 flex flex-col items-center justify-center gap-3 text-center max-w-md mx-auto">
          <span
            className="w-10 h-10 rounded-lg bg-miku-chip text-miku-muted inline-flex items-center justify-center"
            aria-hidden="true"
          >
            <Inbox size={20} />
          </span>
          <div className="space-y-1">
            <h3 className="text-base font-semibold text-miku-text">Belum ada laporan soal</h3>
            <p className="text-sm text-miku-muted leading-relaxed">
              Laporan yang dikirim peserta melalui tombol Laporkan Soal di mode Latihan Mandiri akan tampil di sini.
            </p>
          </div>
        </div>
      ) : filteredReports.length === 0 ? (
        <div className="py-10 flex flex-col items-center justify-center gap-3 text-center">
          <p className="text-sm text-miku-muted">
            Tidak ada laporan soal yang cocok dengan filter saat ini.
          </p>
          <button
            type="button"
            onClick={() => {
              setSubjectFilter('');
              setSearchQuery('');
            }}
            className="miku-press min-h-[44px] px-4 rounded-lg bg-miku-chip hover:bg-miku-elevated text-sm font-semibold text-miku-text"
          >
            Reset Filter
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredReports.map(report => {
            const isDeleting = deletingId === report.id;
            const reporterLabel = report.reporter_name
              ? report.reporter_nim
                ? `${report.reporter_name} (${report.reporter_nim})`
                : report.reporter_name
              : 'Tamu (belum masuk)';

            return (
              <article
                key={report.id}
                className="p-4 sm:p-5 rounded-lg bg-miku-elevated space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-[13px]">
                      <span className="font-semibold text-miku-primary">
                        {report.subject_name || report.subject_slug}
                      </span>
                      {report.question_subtopic && (
                        <span className="text-miku-muted">{report.question_subtopic}</span>
                      )}
                    </div>
                    <p className="text-sm sm:text-[15px] font-medium text-miku-text leading-relaxed whitespace-pre-wrap break-words">
                      {report.reason}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {report.question_text && (
                      <button
                        type="button"
                        onClick={() => onEditQuestion(report)}
                        className="miku-press min-h-[44px] inline-flex items-center gap-1.5 px-3.5 rounded-lg bg-miku-chip hover:bg-miku-solid text-sm font-semibold text-miku-text"
                      >
                        <Edit3 size={14} aria-hidden="true" />
                        <span>Edit Soal</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onDeleteReport(report.id)}
                      disabled={isDeleting}
                      className="miku-press min-h-[44px] inline-flex items-center gap-1.5 px-3.5 rounded-lg bg-miku-primary text-miku-on-primary text-sm font-semibold hover:opacity-90 disabled:opacity-50"
                    >
                      <Check size={14} aria-hidden="true" />
                      <span>{isDeleting ? 'Menghapus...' : 'Tandai Selesai'}</span>
                    </button>
                  </div>
                </div>

                {report.question_text ? (
                  <div className="p-3 rounded-lg bg-miku-solid text-[13px] text-miku-muted space-y-1">
                    <div className="text-xs font-semibold text-miku-text">Soal yang dilaporkan</div>
                    <p className="line-clamp-3 leading-relaxed break-words">
                      {report.question_text}
                    </p>
                  </div>
                ) : (
                  <div className="p-3 rounded-lg bg-miku-warning-bg text-[13px] text-miku-warning">
                    Butir soal terkait sudah tidak tersedia di bank soal.
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-miku-muted">
                  <span>Pelapor: {reporterLabel}</span>
                  <time dateTime={report.created_at} className="tabular-nums">
                    {formatReportDate(report.created_at)}
                  </time>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
