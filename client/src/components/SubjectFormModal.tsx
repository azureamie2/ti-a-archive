import React, { useState, useEffect } from 'react';
import { X, Save, Plus, AlertCircle, Loader2 } from 'lucide-react';
import { createSubject, updateSubject } from '../lib/api';
import { SUBJECT_ICON_MAP } from './SubjectBadge';
import type { Subject, ExamSection } from '../types';

interface SubjectFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingSubject: Subject | null;
  defaultSemester?: number;
  defaultSection?: ExamSection;
  onSaved: () => void;
}

const ICON_OPTIONS = [
  'Code2',
  'Database',
  'Network',
  'Cpu',
  'TerminalSquare',
  'BookOpen',
  'ShieldCheck',
  'Binary',
  'Globe',
  'Lock',
  'Smartphone',
  'Cloud',
  'BookMarked',
  'Layers'
];

const ACCENT_OPTIONS = ['emerald', 'teal', 'cyan', 'indigo', 'slate'];

function slugifyClient(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, ' ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export const SubjectFormModal: React.FC<SubjectFormModalProps> = ({
  isOpen,
  onClose,
  editingSubject,
  defaultSemester = 1,
  defaultSection = 'pre-uts',
  onSaved
}) => {
  const isEdit = Boolean(editingSubject);

  const [name, setName] = useState(editingSubject?.name || '');
  const [slug, setSlug] = useState(editingSubject?.slug || '');
  const [slugTouched, setSlugTouched] = useState(isEdit);
  const [code, setCode] = useState(editingSubject?.code || '');
  const [description, setDescription] = useState(editingSubject?.description || '');
  const [semester, setSemester] = useState<number>(editingSubject?.semester || defaultSemester);
  const [section, setSection] = useState<ExamSection>(editingSubject?.section || defaultSection);
  const [icon, setIcon] = useState(
    editingSubject?.icon === 'Sparkles' ? 'BookMarked' : editingSubject?.icon || 'Code2'
  );
  const [accent, setAccent] = useState(editingSubject?.accent || 'emerald');
  const [isAvailable, setIsAvailable] = useState<boolean>(
    editingSubject ? editingSubject.is_available !== false : true
  );
  const [statusBadge, setStatusBadge] = useState(editingSubject?.status_badge || '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleNameChange = (val: string) => {
    setName(val);
    if (!isEdit && !slugTouched) {
      const base = slugifyClient(val);
      setSlug(section === 'post-uts' && base ? `${base}-post` : base);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMessage('Nama mata kuliah wajib diisi.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      if (isEdit && editingSubject) {
        await updateSubject(editingSubject.id, {
          name: name.trim(),
          code: code.trim(),
          description: description.trim(),
          semester,
          section,
          icon,
          accent,
          is_available: isAvailable,
          status_badge: statusBadge.trim()
        });
      } else {
        await createSubject({
          name: name.trim(),
          slug: slug.trim() || slugifyClient(name),
          code: code.trim(),
          description: description.trim(),
          semester,
          section,
          icon,
          accent,
          is_available: isAvailable,
          status_badge: statusBadge.trim()
        });
      }
      onSaved();
      onClose();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Gagal menyimpan mata kuliah.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="subject-form-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-xl bg-miku-solid border border-miku-border-strong rounded-[28px] shadow-xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-miku-border">
          <div>
            <h3 id="subject-form-title" className="text-base font-bold text-miku-text">
              {isEdit ? 'Edit Mata Kuliah' : 'Tambah Mata Kuliah Baru'}
            </h3>
            <p className="text-xs text-miku-muted font-mono">
              Semester {semester} • {section === 'post-uts' ? 'Post-UTS' : 'Pre-UTS'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup form mata kuliah"
            className="w-11 h-11 rounded-full text-miku-muted hover:text-miku-text hover:bg-miku-chip inline-flex items-center justify-center transition-colors"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto flex-1">
          {errorMessage && (
            <div
              role="alert"
              className="flex items-center gap-2.5 p-3.5 rounded-2xl bg-miku-error-bg border border-miku-error/40 text-miku-error text-xs"
            >
              <AlertCircle size={16} aria-hidden="true" className="shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label htmlFor="sub-name" className="block text-xs font-semibold text-miku-text mb-1.5">
                Nama mata kuliah
              </label>
              <input
                id="sub-name"
                type="text"
                value={name}
                onChange={e => handleNameChange(e.target.value)}
                placeholder="Pemrograman Web"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-2xl bg-miku-chip border border-miku-border-strong text-miku-text text-sm focus:border-miku-primary"
                required
              />
            </div>

            <div>
              <label htmlFor="sub-code" className="block text-xs font-semibold text-miku-text mb-1.5">
                Kode MK
              </label>
              <input
                id="sub-code"
                type="text"
                value={code}
                onChange={e => setCode(e.target.value)}
                placeholder="TI101"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-2xl bg-miku-chip border border-miku-border-strong text-miku-text text-sm font-mono focus:border-miku-primary"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="sub-slug" className="block text-xs font-semibold text-miku-text mb-1.5">
                Slug URL
              </label>
              <input
                id="sub-slug"
                type="text"
                value={slug}
                onChange={e => {
                  setSlugTouched(true);
                  setSlug(e.target.value);
                }}
                disabled={isEdit}
                placeholder="pemrograman-web"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-2xl bg-miku-chip border border-miku-border-strong text-miku-text text-sm font-mono focus:border-miku-primary disabled:opacity-50"
                required
              />
            </div>

            <div>
              <label htmlFor="sub-semester" className="block text-xs font-semibold text-miku-text mb-1.5">
                Semester
              </label>
              <select
                id="sub-semester"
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
              <label htmlFor="sub-section" className="block text-xs font-semibold text-miku-text mb-1.5">
                Bagian
              </label>
              <select
                id="sub-section"
                value={section}
                onChange={e => setSection(e.target.value === 'post-uts' ? 'post-uts' : 'pre-uts')}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-2xl bg-miku-chip border border-miku-border-strong text-miku-text text-sm focus:border-miku-primary"
              >
                <option value="pre-uts">Pre-UTS</option>
                <option value="post-uts">Post-UTS</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="sub-desc" className="block text-xs font-semibold text-miku-text mb-1.5">
              Deskripsi singkat
            </label>
            <textarea
              id="sub-desc"
              value={description}
              onChange={e => setDescription(e.target.value)}
              rows={3}
              placeholder="Ringkasan topik mata kuliah..."
              className="w-full px-3.5 py-2.5 rounded-2xl bg-miku-chip border border-miku-border-strong text-miku-text text-sm focus:border-miku-primary resize-none"
            />
          </div>

          <div className="space-y-3">
            <div>
              <span className="block text-xs font-semibold text-miku-text mb-1.5">Ikon</span>
              <div className="flex flex-wrap gap-1.5">
                {ICON_OPTIONS.map(iconName => {
                  const IconComp = SUBJECT_ICON_MAP[iconName];
                  const active = icon === iconName;
                  return (
                    <button
                      key={iconName}
                      type="button"
                      aria-label={`Pilih ikon ${iconName}`}
                      aria-pressed={active}
                      onClick={() => setIcon(iconName)}
                      className={`w-10 h-10 rounded-2xl border inline-flex items-center justify-center transition-colors ${
                        active
                          ? 'bg-miku-primary text-miku-on-primary border-miku-primary'
                          : 'bg-miku-chip border-miku-border-strong text-miku-muted hover:text-miku-text'
                      }`}
                    >
                      <IconComp size={16} aria-hidden="true" />
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="block text-xs font-semibold text-miku-text mb-1.5">Nada warna</span>
              <div className="flex flex-wrap gap-1.5">
                {ACCENT_OPTIONS.map(colorName => {
                  const active = accent === colorName;
                  return (
                    <button
                      key={colorName}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setAccent(colorName)}
                      className={`min-h-[40px] px-3.5 rounded-2xl text-xs font-mono border capitalize transition-colors ${
                        active
                          ? 'bg-miku-primary text-miku-on-primary border-miku-primary font-bold'
                          : 'bg-miku-chip text-miku-text border-miku-border-strong hover:bg-miku-elevated'
                      }`}
                    >
                      {colorName}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-miku-chip border border-miku-border">
            <label htmlFor="sub-available" className="flex items-center gap-3 text-xs sm:text-sm text-miku-text">
              <input
                id="sub-available"
                type="checkbox"
                checked={isAvailable}
                onChange={e => setIsAvailable(e.target.checked)}
                className="w-4 h-4 rounded accent-[var(--miku-primary)]"
              />
              <span>
                <strong>Aktif dan bisa dibuka</strong> (tampilkan halaman materi, bab, dan kuis CBT)
              </span>
            </label>
          </div>

          {!isAvailable && (
            <div>
              <label htmlFor="sub-status" className="block text-xs font-semibold text-miku-text mb-1.5">
                Label status (jika belum aktif)
              </label>
              <input
                id="sub-status"
                type="text"
                value={statusBadge}
                onChange={e => setStatusBadge(e.target.value)}
                placeholder="Segera Hadir"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-2xl bg-miku-chip border border-miku-border-strong text-miku-text text-sm focus:border-miku-primary"
              />
            </div>
          )}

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
                  {isEdit ? <Save size={15} aria-hidden="true" /> : <Plus size={15} aria-hidden="true" />}
                  <span>{isEdit ? 'Simpan Perubahan' : 'Tambah Mata Kuliah'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
