import React, { useState, useRef } from 'react';
import { X, Upload, FileText, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { uploadExplanationChapter } from '../lib/api';
import type { Chapter } from '../types';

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
  const [section, setSection] = useState<'pre-uts' | 'post-uts'>('pre-uts');
  const [chapterOrder, setChapterOrder] = useState<number>(() => {
    return existingChapters.length > 0
      ? Math.max(...existingChapters.map(c => c.chapter_order)) + 1
      : 1;
  });
  const [topicTitle, setTopicTitle] = useState('');
  const [content, setContent] = useState('');
  const [fileName, setFileName] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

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

      // Extract metadata from frontmatter or filename
      const fmMatch = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
      let detectedTitle = '';
      let detectedOrder: number | null = null;
      let detectedSem: number | null = null;
      let detectedSec: 'pre-uts' | 'post-uts' | null = null;

      if (fmMatch) {
        const rawFm = fmMatch[1];
        const lines = rawFm.split(/\r?\n/);
        for (const line of lines) {
          const colonIdx = line.indexOf(':');
          if (colonIdx === -1) continue;
          const k = line.slice(0, colonIdx).trim();
          let v = line.slice(colonIdx + 1).trim();
          if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
            v = v.slice(1, -1);
          }

          if (k === 'topic_title' || k === 'title') detectedTitle = v;
          if (k === 'chapter_order' || k === 'order') detectedOrder = parseInt(v, 10);
          if (k === 'semester') detectedSem = parseInt(v, 10);
          if (k === 'section') detectedSec = v.toLowerCase() as any;
        }
      }

      // If no title found in frontmatter, look for first markdown heading (# Title)
      if (!detectedTitle) {
        const headingMatch = text.match(/^#+\s+(.+)$/m);
        if (headingMatch) {
          detectedTitle = headingMatch[1].trim();
        }
      }

      // If no order detected, check filename prefix like "01-name.md"
      if (!detectedOrder) {
        const orderMatch = file.name.match(/^(\d+)[\-_]/);
        if (orderMatch) {
          detectedOrder = parseInt(orderMatch[1], 10);
        }
      }

      if (detectedTitle) setTopicTitle(detectedTitle);
      if (detectedOrder) setChapterOrder(detectedOrder);
      if (detectedSem && detectedSem >= 1 && detectedSem <= 4) setSemester(detectedSem);
      if (detectedSec && ['pre-uts', 'post-uts'].includes(detectedSec)) setSection(detectedSec);
    } catch (err: any) {
      setErrorMessage(`Gagal membaca berkas: ${err.message}`);
    }
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = () => {
    setIsDragging(false);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const isOverwrite = existingChapters.some(
    c => c.chapter_order === chapterOrder &&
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
    } catch (err: any) {
      setErrorMessage(err.message || 'Gagal mengunggah bab penjelasan.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
      <div
        className="relative w-full max-w-2xl bg-slate-900 border border-white/10 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-slate-900/60">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <Upload size={16} />
            </div>
            <div>
              <h3 className="text-base font-semibold text-slate-100">
                Unggah Bab Penjelasan (.md)
              </h3>
              <p className="text-xs text-slate-400 font-mono">
                {subjectName} ({subjectSlug})
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto flex-1">
          {/* File Dropzone */}
          <div
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
            onDrop={onDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-all ${
              isDragging
                ? 'border-emerald-400 bg-emerald-500/10'
                : 'border-white/15 bg-white/[0.02] hover:border-emerald-500/40 hover:bg-white/[0.04]'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".md,.markdown"
              className="hidden"
              onChange={e => {
                if (e.target.files && e.target.files[0]) {
                  handleFile(e.target.files[0]);
                }
              }}
            />
            <div className="flex flex-col items-center justify-center gap-2">
              <FileText size={26} className={fileName ? 'text-emerald-400' : 'text-slate-400'} />
              {fileName ? (
                <div>
                  <p className="text-sm font-medium text-emerald-300">{fileName}</p>
                  <p className="text-xs text-slate-400 mt-0.5">Klik atau geser berkas lain untuk mengganti</p>
                </div>
              ) : (
                <div>
                  <p className="text-sm font-medium text-slate-200">
                    Geser berkas <span className="font-mono text-emerald-400">.md</span> ke sini atau klik untuk memilih
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">Mendukung format Markdown murni atau Markdown ber-frontmatter YAML</p>
                </div>
              )}
            </div>
          </div>

          {/* Overwrite Warning */}
          {isOverwrite && (
            <div className="flex items-center gap-2.5 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs">
              <AlertCircle size={16} className="shrink-0" />
              <span>
                <strong>Mode Overwrite:</strong> Bab {chapterOrder} sudah ada. Mengunggah akan menggantikan berkas dan isi penjelasan lama pada nomor urut ini.
              </span>
            </div>
          )}

          {/* Error & Success Messages */}
          {errorMessage && (
            <div className="flex items-center gap-2.5 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
              <AlertCircle size={16} className="shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div className="flex items-center gap-2.5 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs">
              <CheckCircle2 size={16} className="shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* Metadata Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1.5 uppercase tracking-wider">
                Semester
              </label>
              <select
                value={semester}
                onChange={e => setSemester(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-slate-200 text-sm focus:border-emerald-500/60 focus:outline-none"
              >
                <option value={1}>Semester 1</option>
                <option value={2}>Semester 2</option>
                <option value={3}>Semester 3</option>
                <option value={4}>Semester 4</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1.5 uppercase tracking-wider">
                Bagian Ujian
              </label>
              <select
                value={section}
                onChange={e => setSection(e.target.value as any)}
                className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-slate-200 text-sm focus:border-emerald-500/60 focus:outline-none"
              >
                <option value="pre-uts">Pre-UTS (Pertemuan 1 - 7)</option>
                <option value="post-uts">Post-UTS (Pertemuan 8 - 14 / UAS)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1.5 uppercase tracking-wider">
                Nomor Urut Bab (Order)
              </label>
              <input
                type="number"
                min={1}
                value={chapterOrder}
                onChange={e => setChapterOrder(parseInt(e.target.value, 10) || 1)}
                className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-slate-200 text-sm focus:border-emerald-500/60 focus:outline-none font-mono"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1.5 uppercase tracking-wider">
                Judul Bab (Topic Title)
              </label>
              <input
                type="text"
                value={topicTitle}
                onChange={e => setTopicTitle(e.target.value)}
                placeholder="Contoh: Modul I: Konsep Dasar..."
                className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-slate-200 text-sm focus:border-emerald-500/60 focus:outline-none"
                required
              />
            </div>
          </div>

          {/* Content Preview/Editor */}
          <div>
            <label className="block text-xs font-mono text-slate-400 mb-1.5 uppercase tracking-wider">
              Pratinjau Isi Markdown
            </label>
            <textarea
              value={content}
              onChange={e => setContent(e.target.value)}
              rows={8}
              placeholder="# Modul...\n\nTulis atau unggah berkas .md..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/10 text-slate-200 text-xs font-mono leading-relaxed focus:border-emerald-500/60 focus:outline-none resize-y"
              required
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 rounded-xl border border-white/10 text-slate-300 text-xs font-medium hover:bg-white/5 transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center gap-2 px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-xs transition-colors shadow-lg shadow-emerald-500/20 disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  <span>Menyimpan...</span>
                </>
              ) : (
                <>
                  <Upload size={14} />
                  <span>{isOverwrite ? 'Timpa & Simpan Bab' : 'Simpan Bab Baru'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
