import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Database, Code2, X } from 'lucide-react';
import type { Subject } from '../types';
import { getSubjectMeta } from './SubjectBadge';
import { MikuChevronBadge } from './MikuUI';

interface CommandMenuProps {
  isOpen: boolean;
  onClose: () => void;
  subjects: Subject[];
}

interface CommandItem {
  id: string;
  label: string;
  subtitle: string;
  path: string;
  group: 'subjects' | 'tools';
  icon: React.ReactNode;
}

export const CommandMenu: React.FC<CommandMenuProps> = ({ isOpen, onClose, subjects }) => {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const navigate = useNavigate();

  const items = useMemo<CommandItem[]>(() => {
    const q = query.trim().toLowerCase();
    const subjectItems: CommandItem[] = subjects
      .filter(
        s =>
          s.is_available !== false &&
          (!q ||
            s.name.toLowerCase().includes(q) ||
            s.slug.toLowerCase().includes(q) ||
            (s.code || '').toLowerCase().includes(q) ||
            s.description.toLowerCase().includes(q))
      )
      .map(s => {
        const meta = getSubjectMeta(s.slug, { icon: s.icon, accent: s.accent, name: s.name });
        const Icon = meta.icon;
        return {
          id: `sub-${s.slug}`,
          label: s.name,
          subtitle: s.description,
          path: `/subject/${s.slug}`,
          group: 'subjects',
          icon: <Icon size={16} aria-hidden="true" />
        };
      });

    const toolItems: CommandItem[] = (
      [
        {
          id: 'tool-php',
          label: 'PHP Training',
          subtitle: 'Editor interaktif dan panduan praktikum PHP 8.5',
          path: '/tools/php',
          group: 'tools' as const,
          icon: <Code2 size={16} aria-hidden="true" />
        },
        {
          id: 'tool-sql',
          label: 'SQL Sandbox & Skema Restoran',
          subtitle: 'Jalankan query SELECT, JOIN, dan agregasi SQLite',
          path: '/tools/sql',
          group: 'tools' as const,
          icon: <Database size={16} aria-hidden="true" />
        }
      ] satisfies CommandItem[]
    ).filter(t => !q || t.label.toLowerCase().includes(q) || t.subtitle.toLowerCase().includes(q));

    return [...subjectItems, ...toolItems];
  }, [subjects, query]);

  const safeActiveIndex = items.length > 0 ? Math.min(activeIndex, items.length - 1) : 0;

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex(prev => (items.length ? (prev + 1) % items.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex(prev => (items.length ? (prev - 1 + items.length) % items.length : 0));
      } else if (e.key === 'Enter' && items[safeActiveIndex]) {
        e.preventDefault();
        navigate(items[safeActiveIndex].path);
        setQuery('');
        setActiveIndex(0);
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, items, safeActiveIndex, navigate, onClose]);

  if (!isOpen) return null;

  const handleClose = () => {
    setQuery('');
    setActiveIndex(0);
    onClose();
  };

  const handleSelect = (path: string) => {
    navigate(path);
    handleClose();
  };

  const subjectMatches = items.filter(i => i.group === 'subjects');
  const toolMatches = items.filter(i => i.group === 'tools');

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Pencarian cepat materi"
      onClick={handleClose}
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-20 px-4 bg-black/70"
    >
      <div
        className="w-full max-w-xl bg-miku-solid border border-miku-border-strong rounded-[24px] shadow-xl overflow-hidden flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center px-4 py-3 border-b border-miku-border gap-3">
          <Search size={18} aria-hidden="true" className="text-miku-primary shrink-0" />
          <label htmlFor="command-search-input" className="sr-only">
            Cari mata kuliah atau sandbox
          </label>
          <input
            id="command-search-input"
            type="text"
            placeholder="Cari mata kuliah, kode MK, atau sandbox..."
            value={query}
            onChange={e => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            autoFocus
            className="w-full bg-transparent text-sm text-miku-text placeholder:text-miku-muted focus:outline-none py-1.5"
          />
          <button
            type="button"
            onClick={handleClose}
            aria-label="Tutup pencarian"
            className="w-11 h-11 rounded-full text-miku-muted hover:text-miku-text hover:bg-miku-chip inline-flex items-center justify-center shrink-0 transition-colors"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-3 space-y-4">
          {items.length === 0 ? (
            <div className="py-10 px-4 text-center space-y-2">
              <p className="text-sm font-semibold text-miku-text">
                Tidak ada hasil untuk &ldquo;{query}&rdquo;
              </p>
              <p className="text-xs text-miku-muted">
                Coba kata kunci lain seperti Basis Data, Algoritma, PHP, atau SQL.
              </p>
            </div>
          ) : (
            <>
              {subjectMatches.length > 0 && (
                <div>
                  <div className="text-xs font-semibold text-miku-primary px-3 py-1.5">
                    Mata Kuliah Aktif
                  </div>
                  <div className="space-y-1">
                    {subjectMatches.map(item => {
                      const flatIdx = items.findIndex(x => x.id === item.id);
                      const isSelected = flatIdx === safeActiveIndex;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onMouseEnter={() => setActiveIndex(flatIdx)}
                          onClick={() => handleSelect(item.path)}
                          className={`group w-full min-h-[48px] flex items-center justify-between gap-3 px-3 py-2.5 rounded-2xl text-left transition-colors ${
                            isSelected
                              ? 'bg-miku-elevated border border-miku-primary'
                              : 'border border-transparent hover:bg-miku-elevated'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="w-9 h-9 rounded-full bg-miku-primary-container text-miku-on-primary-container inline-flex items-center justify-center shrink-0">
                              {item.icon}
                            </span>
                            <div className="min-w-0">
                              <div className="text-sm font-semibold text-miku-text truncate">
                                {item.label}
                              </div>
                              <div className="text-xs text-miku-muted line-clamp-1">
                                {item.subtitle}
                              </div>
                            </div>
                          </div>
                          <MikuChevronBadge />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {toolMatches.length > 0 && (
                <div>
                  <div className="text-xs font-semibold text-miku-primary px-3 py-1.5">
                    Sandbox Praktikum
                  </div>
                  <div className="space-y-1">
                    {toolMatches.map(item => {
                      const flatIdx = items.findIndex(x => x.id === item.id);
                      const isSelected = flatIdx === safeActiveIndex;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onMouseEnter={() => setActiveIndex(flatIdx)}
                          onClick={() => handleSelect(item.path)}
                          className={`group w-full min-h-[48px] flex items-center justify-between gap-3 px-3 py-2.5 rounded-2xl text-left transition-colors ${
                            isSelected
                              ? 'bg-miku-elevated border border-miku-primary'
                              : 'border border-transparent hover:bg-miku-elevated'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="w-9 h-9 rounded-full bg-miku-chip text-miku-primary inline-flex items-center justify-center shrink-0">
                              {item.icon}
                            </span>
                            <div className="min-w-0">
                              <div className="text-sm font-semibold text-miku-text truncate">
                                {item.label}
                              </div>
                              <div className="text-xs text-miku-muted line-clamp-1">
                                {item.subtitle}
                              </div>
                            </div>
                          </div>
                          <MikuChevronBadge />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        <div className="px-4 py-2.5 border-t border-miku-border bg-miku-elevated flex items-center justify-between text-xs text-miku-muted">
          <span>Panah atas/bawah dan Enter untuk memilih</span>
          <span className="font-mono">ESC tutup</span>
        </div>
      </div>
    </div>
  );
};
