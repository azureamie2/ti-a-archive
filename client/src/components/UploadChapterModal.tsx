import React, { useState, useRef, useEffect } from 'react';
import { X, Upload, FileText, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { uploadExplanationChapter } from '../lib/api';
import { parseExamSection, parseUploadedChapterMetadata } from '../lib/markdown';
import type { Chapter, ExamSection } from '../types';

interface UploadChapterModalProps {
  isOpen: boolean;
  onClose: () => void;
  subjectSlug: string;
  subjectName: string;
  existingChapters: Chapter[];
  onUploadSuccess: (newChapter: Chapter) => void;
}

export const UploadChapterModal: React.FC<UploadChapterModalProps> = ({
  isOpen,
  onClose,
  subjectSlug,
  subjectName,
  existingChapters,
  onUploadSuccess
}) => {
  const [semester, setSemester] = useState<number>(1);
  const [section, setSection] = useState<ExamSection>('pre-uts');
  const [chapterOrder, setChapterOrder] = useState<number>(() =>
    existingChapters.length > 0
      ? Math.max(...existingChapters.map(c => c.chapter_order)) + 1
      : 1
  );
  const [topicTitle, setTopicTitle] = useState('');
  const [content, setContent] = useState('');
  const [fileName, setFileName] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleFile = async (file: File) => {
    if (!file.name.endsWith('.md') && !file.name.endsWith('.markdown')) {
      setErrorMessage('Berkas harus berekstensi .md atau .markdown');
      return;
    }

    setErrorMessage(null);
    setFileName(file.name);

    try {
      const text = await file.text();
      setContent(text);

      const detected = parseUploadedChapterMetadata(text, file.name);
      if (detected.topicTitle) setTopicTitle(detected.topicTitle);
      if (detected.chapterOrder) setChapterOrder(detected.chapterOrder);
      if (detected.semester) setSemester(detected.semester);
      if (detected.section) setSection(detected.section);
    } catch (err) {
      setErrorMessage(`Gagal membaca berkas: ${err instanceof Error ? err.message : 'error'}`);
    }
  };

  const isOverwrite = existingChapters.some(
    c =>
      c.chapter_order === chapterOrder &&
      (c.semester || 1) === semester &&
      (c.section || 'pre-uts') === section
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) {
      setErrorMessage('Konten Markdown tidak boleh kosong.');
      return;
    }
    if (!topicTitle.trim()) {
      setErrorMessage('Judul bab wajib diisi.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const result = await uploadExplanationChapter({
        subject_slug: subjectSlug,
        semester,
        section,
        chapter_order: chapterOrder,
        topic_title: topicTitle.trim(),
        content
      });

      setSuccessMessage(result.message);
      onUploadSuccess(result.chapter);
      setTimeout(() => {
        onClose();
      }, 900);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Gagal mengunggah bab penjelasan.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="upload-chapter-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70"
    >
      <div
        className="relative w-full max-w-2xl bg-miku-solid border border-miku-border-strong rounded-[28px] shadow-xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-miku-border">
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 rounded-full bg-miku-primary-container text-miku-on-primary-container inline-flex items-center justify-center">
              <Upload size={16} aria-hidden="true" />
            </span>
            <div>
              <h3 id="upload-chapter-title" className="text-base font-bold text-miku-text">
                Unggah Bab Penjelasan (.md)
              </h3>
              <p className="text-xs text-miku-muted font-mono">
                {subjectName} ({subjectSlug})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup jendela unggah bab"
            className="w-11 h-11 rounded-full text-miku-muted hover:text-miku-text hover:bg-miku-chip inline-flex items-center justify-center transition-colors"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto flex-1">
          <input
            ref={fileInputRef}
            type="file"
            accept=".md,.markdown"
            className="hidden"
            onChange={e => {
              if (e.target.files?.[0]) handleFile(e.target.files[0]);
            }}
          />

          <button
            type="button"
            onDragOver={e => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={e => {
              e.preventDefault();
              setIsDragging(false);
              if (e.dataTransfer.files?.[0]) handleFile(e.dataTransfer.files[0]);
            }}
            onClick={() => fileInputRef.current?.click()}
            className={`w-full border-2 border-dashed rounded-2xl p-5 text-center transition-colors ${
              isDragging
                ? 'border-miku-primary bg-miku-primary-container/30'
                : 'border-miku-border-strong bg-miku-chip hover:border-miku-primary'
            }`}
          >
            <div className="flex flex-col items-center justify-center gap-2">
              <FileText
                size={26}
                aria-hidden="true"
                className={fileName ? 'text-miku-primary' : 'text-miku-muted'}
              />
              {fileName ? (
                <div>
                  <p className="text-sm font-semibold text-miku-primary">{fileName}</p>
                  <p className="text-xs text-miku-muted mt-0.5">
                    Klik atau geser berkas lain untuk mengganti
                  </p>
                </div>
              ) : (
                <div>
                  <p className="text-sm font-semibold text-miku-text">
                    Geser berkas .md ke sini atau klik untuk memilih
                  </p>
                  <p className="text-xs text-miku-muted mt-0.5">
                    Mendukung Markdown murni atau ber-frontmatter YAML
                  </p>
                </div>
              )}
            </div>
          </button>

          {isOverwrite && (
            <div className="flex items-center gap-2.5 p-3.5 rounded-2xl bg-miku-warning-bg border border-miku-warning/40 text-miku-warning text-xs">
              <AlertCircle size={16} aria-hidden="true" className="shrink-0" />
              <span>
                <strong>Mode timpa:</strong> Bab {chapterOrder} sudah ada. Mengunggah akan menggantikan isi bab pada nomor urut ini.
              </span>
            </div>
          )}

          {errorMessage && (
            <div
              role="alert"
              className="flex items-center gap-2.5 p-3.5 rounded-2xl bg-miku-error-bg border border-miku-error/40 text-miku-error text-xs"
            >
              <AlertCircle size={16} aria-hidden="true" className="shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div
              role="status"
              className="flex items-center gap-2.5 p-3.5 rounded-2xl bg-miku-mint-bg border border-miku-mint/40 text-miku-mint text-xs"
            >
              <CheckCircle2 size={16} aria-hidden="true" className="shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="chap-semester" className="block text-xs font-semibold text-miku-text mb-1.5">
                Semester
              </label>
              <select
                id="chap-semester"
                value={semester}
                onChange={e => setSemester(Number(e.target.value))}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-2xl bg-miku-chip border border-miku-border-strong text-miku-text text-sm focus:border-miku-primary"
              >
                <option value={1}>Semester 1</option>
                <option value={2}>Semester 2</option>
                <option value={3}>Semester 3</option>
                <option value={4}>Semester 4</option>
              </select>
            </div>

            <div>
              <label htmlFor="chap-section" className="block text-xs font-semibold text-miku-text mb-1.5">
                Bagian ujian
              </label>
              <select
                id="chap-section"
                value={section}
                onChange={e => {
                  const next = parseExamSection(e.target.value);
                  if (next) setSection(next);
                }}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-2xl bg-miku-chip border border-miku-border-strong text-miku-text text-sm focus:border-miku-primary"
              >
                <option value="pre-uts">Pre-UTS (Pertemuan 1 - 7)</option>
                <option value="post-uts">Post-UTS (Pertemuan 8 - 14 / UAS)</option>
              </select>
            </div>

            <div>
              <label htmlFor="chap-order" className="block text-xs font-semibold text-miku-text mb-1.5">
                Nomor urut bab
              </label>
              <input
                id="chap-order"
                type="number"
                min={1}
                value={chapterOrder}
                onChange={e => setChapterOrder(parseInt(e.target.value, 10) || 1)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-2xl bg-miku-chip border border-miku-border-strong text-miku-text text-sm font-mono focus:border-miku-primary"
                required
              />
            </div>

            <div>
              <label htmlFor="chap-title" className="block text-xs font-semibold text-miku-text mb-1.5">
                Judul bab
              </label>
              <input
                id="chap-title"
                type="text"
                value={topicTitle}
                onChange={e => setTopicTitle(e.target.value)}
                placeholder="Modul 1: Konsep Dasar..."
                className="w-full min-h-[44px] px-3.5 py-2 rounded-2xl bg-miku-chip border border-miku-border-strong text-miku-text text-sm focus:border-miku-primary"
                required
              />
            </div>
          </div>

          <div>
            <label htmlFor="chap-content" className="block text-xs font-semibold text-miku-text mb-1.5">
              Isi Markdown
            </label>
            <textarea
              id="chap-content"
              value={content}
              onChange={e => setContent(e.target.value)}
              rows={8}
              placeholder="# Modul 1&#10;&#10;Tulis atau unggah berkas .md..."
              className="w-full px-3.5 py-2.5 rounded-2xl bg-miku-code border border-miku-border-strong text-[#DDE4E1] text-xs font-mono leading-relaxed focus:border-miku-primary resize-y"
              required
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-miku-border">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="min-h-[44px] px-4 rounded-2xl border border-miku-border-strong text-miku-text text-sm font-semibold hover:bg-miku-chip transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="min-h-[44px] inline-flex items-center gap-2 px-5 rounded-2xl bg-miku-primary text-miku-on-primary font-bold text-sm hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={15} aria-hidden="true" className="animate-spin" />
                  <span>Menyimpan...</span>
                </>
              ) : (
                <>
                  <Upload size={15} aria-hidden="true" />
                  <span>{isOverwrite ? 'Timpa & Simpan' : 'Simpan Bab Baru'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
