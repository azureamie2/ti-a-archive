import React, { useState } from 'react';
import { X, Save, Plus, AlertCircle, Loader2 } from 'lucide-react';
import { createSubject, updateSubject } from '../lib/api';
import { SUBJECT_ICON_MAP, SUBJECT_ACCENT_STYLES } from './SubjectBadge';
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
  'Sparkles',
  'Layers'
];

const ACCENT_OPTIONS = [
  'emerald',
  'cyan',
  'violet',
  'amber',
  'teal',
  'rose',
  'red',
  'indigo',
  'blue'
];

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
  const [icon, setIcon] = useState(editingSubject?.icon || 'Code2');
  const [accent, setAccent] = useState(editingSubject?.accent || 'emerald');
  const [isAvailable, setIsAvailable] = useState<boolean>(
    editingSubject ? (editingSubject.is_available !== false) : true
  );
  const [statusBadge, setStatusBadge] = useState(editingSubject?.status_badge || '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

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
    } catch (err: any) {
      setErrorMessage(err.message || 'Gagal menyimpan mata kuliah.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-xl bg-slate-900/95 border border-white/10 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-slate-900/80">
          <div>
            <h3 className="text-base font-semibold text-slate-100">
              {isEdit ? 'Edit Mata Kuliah' : 'Tambah Mata Kuliah Baru'}
            </h3>
            <p className="text-xs text-slate-400 font-mono">
              Semester {semester} • {section === 'post-uts' ? 'Post-UTS' : 'Pre-UTS'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto flex-1">
          {errorMessage && (
            <div className="flex items-center gap-2.5 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
              <AlertCircle size={16} className="shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-mono text-slate-400 mb-1.5 uppercase tracking-wider">
                Nama Mata Kuliah
              </label>
              <input
                type="text"
                value={name}
                onChange={e => handleNameChange(e.target.value)}
                placeholder="Contoh: Pemrograman Web"
                className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-slate-200 text-sm focus:border-emerald-500/60 focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1.5 uppercase tracking-wider">
                Kode MK
              </label>
              <input
                type="text"
                value={code}
                onChange={e => setCode(e.target.value)}
                placeholder="TI101"
                className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-slate-200 text-sm font-mono focus:border-emerald-500/60 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1.5 uppercase tracking-wider">
                Slug URL
              </label>
              <input
                type="text"
                value={slug}
                onChange={e => { setSlugTouched(true); setSlug(e.target.value); }}
                disabled={isEdit}
                placeholder="pemrograman-web"
                className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-slate-200 text-sm font-mono focus:border-emerald-500/60 focus:outline-none disabled:opacity-50"
                required
              />
            </div>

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
                Bagian
              </label>
              <select
                value={section}
                onChange={e => setSection(e.target.value === 'post-uts' ? 'post-uts' : 'pre-uts')}
                className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-slate-200 text-sm focus:border-emerald-500/60 focus:outline-none"
              >
                <option value="pre-uts">Pre-UTS</option>
                <option value="post-uts">Post-UTS</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-400 mb-1.5 uppercase tracking-wider">
              Deskripsi Singkat
            </label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              rows={3}
              placeholder="Ringkasan topik mata kuliah..."
              className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-slate-200 text-sm focus:border-emerald-500/60 focus:outline-none resize-none"
            />
          </div>

          {/* Icon & Accent Pickers */}
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1.5 uppercase tracking-wider">
                Ikon
              </label>
              <div className="flex flex-wrap gap-1.5">
                {ICON_OPTIONS.map(iconName => {
                  const IconComp = SUBJECT_ICON_MAP[iconName];
                  const active = icon === iconName;
                  const activeAccentStyle = SUBJECT_ACCENT_STYLES[accent] || SUBJECT_ACCENT_STYLES.emerald;
                  return (
                    <button
                      key={iconName}
                      type="button"
                      onClick={() => setIcon(iconName)}
                      title={iconName}
                      className={`p-2 rounded-lg border transition-all ${
                        active
                          ? `${activeAccentStyle.bg} ${activeAccentStyle.color} ${activeAccentStyle.selectedSwatch}`
                          : 'bg-black/30 border-white/10 text-slate-400 hover:text-white hover:border-white/25'
                      }`}
                    >
                      <IconComp size={15} />
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1.5 uppercase tracking-wider">
                Warna Aksen
              </label>
              <div className="flex flex-wrap gap-1.5">
                {ACCENT_OPTIONS.map(colorName => {
                  const style = SUBJECT_ACCENT_STYLES[colorName];
                  const active = accent === colorName;
                  return (
                    <button
                      key={colorName}
                      type="button"
                      onClick={() => setAccent(colorName)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-mono border capitalize transition-all ${style.bg} ${style.color} ${
                        active ? style.selectedSwatch : style.border
                      }`}
                    >
                      {colorName}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Availability toggle */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl bg-black/30 border border-white/10">
            <label className="flex items-center gap-2.5 cursor-pointer text-xs text-slate-200">
              <input
                type="checkbox"
                checked={isAvailable}
                onChange={e => setIsAvailable(e.target.checked)}
                className="w-4 h-4 rounded accent-emerald-500"
              />
              <span>
                <strong>Aktif & Bisa Dibuka</strong> (tampilkan halaman materi, bab, & kuis CBT)
              </span>
            </label>
          </div>

          {!isAvailable && (
            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1.5 uppercase tracking-wider">
                Label Status (Jika Belum Aktif)
              </label>
              <input
                type="text"
                value={statusBadge}
                onChange={e => setStatusBadge(e.target.value)}
                placeholder="Contoh: Kurikulum Segera Hadir"
                className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-slate-200 text-sm focus:border-emerald-500/60 focus:outline-none"
              />
            </div>
          )}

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
                  {isEdit ? <Save size={14} /> : <Plus size={14} />}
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
