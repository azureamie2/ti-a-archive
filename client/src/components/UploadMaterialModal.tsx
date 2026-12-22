import React, { useState, useRef, useEffect } from 'react';
import { X, Upload, FileText, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { uploadLearningMaterial } from '../lib/api';
import type { Material } from '../types';

interface UploadMaterialModalProps {
  isOpen: boolean;
  onClose: () => void;
  subjectSlug: string;
  subjectName: string;
  onUploadSuccess: (material: Material) => void;
}

const ACCEPTED_EXTENSIONS =
  '.pdf,.ppt,.pptx,.doc,.docx,.xls,.xlsx,.zip,.rar,.pkt,.txt,.md,.png,.jpg,.jpeg';

function formatClientBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

export const UploadMaterialModal: React.FC<UploadMaterialModalProps> = ({
  isOpen,
  onClose,
  subjectSlug,
  subjectName,
  onUploadSuccess
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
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

  const handleSelectFile = (file: File) => {
    setErrorMessage(null);
    setSuccessMessage(null);
    setSelectedFile(file);
    const cleanedTitle = file.name
      .replace(/\.[^/.]+$/, '')
      .replace(/[-_]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!title.trim()) {
      setTitle(cleanedTitle);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setErrorMessage('Pilih berkas materi terlebih dahulu.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const result = await uploadLearningMaterial({
        subject_slug: subjectSlug,
        title: title.trim() || undefined,
        file: selectedFile
      });
      setSuccessMessage(result.message);
      onUploadSuccess(result.material);
      setTimeout(() => {
        onClose();
      }, 700);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Gagal mengunggah berkas materi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="upload-material-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg bg-miku-solid rounded-lg shadow-xl overflow-hidden flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-miku-border">
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 rounded-md bg-miku-primary-container text-miku-on-primary-container inline-flex items-center justify-center">
              <Upload size={16} aria-hidden="true" />
            </span>
            <div>
              <h3 id="upload-material-title" className="text-base font-bold text-miku-text">
                Unggah Bahan Kuliah
              </h3>
              <p className="text-xs text-miku-muted font-mono">
                {subjectName} ({subjectSlug})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup jendela unggah materi"
            className="miku-press w-11 h-11 rounded-lg text-miku-muted hover:text-miku-text hover:bg-miku-chip inline-flex items-center justify-center"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <input
            ref={fileInputRef}
            type="file"
            accept={ACCEPTED_EXTENSIONS}
            className="hidden"
            onChange={e => {
              if (e.target.files?.[0]) handleSelectFile(e.target.files[0]);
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
              if (e.dataTransfer.files?.[0]) handleSelectFile(e.dataTransfer.files[0]);
            }}
            onClick={() => fileInputRef.current?.click()}
            className={`w-full border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
              isDragging
                ? 'border-miku-primary bg-miku-primary-container/30'
                : 'border-miku-border-strong bg-miku-chip hover:border-miku-primary'
            }`}
          >
            <div className="flex flex-col items-center gap-2">
              <FileText
                size={28}
                aria-hidden="true"
                className={selectedFile ? 'text-miku-primary' : 'text-miku-muted'}
              />
              {selectedFile ? (
                <div>
                  <p className="text-sm font-semibold text-miku-primary break-all">
                    {selectedFile.name}
                  </p>
                  <p className="text-[13px] text-miku-muted tabular-nums mt-0.5">
                    {formatClientBytes(selectedFile.size)} · Klik untuk ganti berkas
                  </p>
                </div>
              ) : (
                <div>
                  <p className="text-sm font-semibold text-miku-text">
                    Geser berkas ke sini atau klik untuk memilih
                  </p>
                  <p className="text-[13px] text-miku-muted mt-1">
                    PDF, PPT, PPTX, DOC, DOCX, XLS, ZIP, PKT, gambar (maks. 50MB)
                  </p>
                </div>
              )}
            </div>
          </button>

          {errorMessage && (
            <div
              role="alert"
              className="flex items-center gap-2.5 p-3.5 rounded-lg bg-miku-error-bg text-miku-error text-[13px]"
            >
              <AlertCircle size={16} aria-hidden="true" className="shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div
              role="status"
              className="flex items-center gap-2.5 p-3.5 rounded-lg bg-miku-mint-bg text-miku-mint text-[13px]"
            >
              <CheckCircle2 size={16} aria-hidden="true" className="shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          <div>
            <label htmlFor="mat-title" className="block text-[13px] font-semibold text-miku-text mb-1.5">
              Judul materi (opsional)
            </label>
            <input
              id="mat-title"
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Otomatis dari nama berkas jika dikosongkan"
              className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-miku-chip text-miku-text text-sm"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-miku-border">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="miku-press min-h-[44px] px-4 rounded-lg bg-miku-chip hover:bg-miku-elevated text-miku-text text-sm font-semibold"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !selectedFile}
              className="miku-press min-h-[44px] inline-flex items-center gap-2 px-5 rounded-lg bg-miku-primary text-miku-on-primary font-semibold text-sm hover:opacity-90 disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={15} aria-hidden="true" className="animate-spin" />
                  <span>Mengunggah...</span>
                </>
              ) : (
                <>
                  <Upload size={15} aria-hidden="true" />
                  <span>Unggah Materi</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
