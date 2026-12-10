import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Search,
  User as UserIcon,
  LogOut,
  ChevronDown,
  ShieldAlert,
  Code2,
  Database,
  Wrench,
  Home,
  BookOpen,
  Sun,
  Moon,
  X
} from 'lucide-react';
import type { User, Subject } from '../types';
import type { ThemeMode } from '../lib/theme';
import { getSubjectMeta } from './SubjectBadge';
import { ScallopedBadge, MikuChevronBadge, getGroupRadiusClass, getPositionForIndex } from './MikuUI';
import { setAuthToken, setStoredUser } from '../lib/api';

interface NavbarProps {
  user: User | null;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenAuth: () => void;
  onOpenCommand: () => void;
  subjects: Subject[];
  onUserLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  user,
  theme,
  onToggleTheme,
  onOpenAuth,
  onOpenCommand,
  subjects,
  onUserLogout
}) => {
  const [openMenu, setOpenMenu] = useState<'subjects' | 'tools' | null>(null);
  const [mobileSheet, setMobileSheet] = useState<'subjects' | 'tools' | null>(null);
  const location = useLocation();
  const navRef = useRef<HTMLDivElement>(null);

  const activeSubjects = subjects.filter(s => s.is_available !== false);

  const handleLogout = () => {
    setAuthToken(null);
    setStoredUser(null);
    onUserLogout();
  };

  // Close menus on route change
  useEffect(() => {
    setOpenMenu(null);
    setMobileSheet(null);
  }, [location.pathname, location.search]);

  // Close desktop menus or mobile sheet on Escape / outside click
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setMobileSheet(null);
      }
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    window.addEventListener('keydown', handleKey);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const isHome = location.pathname === '/';
  const isSubject = location.pathname.startsWith('/subject');
  const isTools = location.pathname.startsWith('/tools');

  return (
    <>
      <header className="sticky top-0 z-40 bg-miku-bg border-b border-miku-border">
        <div
          ref={navRef}
          className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3"
        >
          {/* Left: MikuRay Two-Tone Brand Wordmark + Desktop Links */}
          <div className="flex items-center gap-6 min-w-0">
            <Link
              to="/"
              className="inline-flex items-center gap-2.5 min-h-[44px] pr-1 group shrink-0"
              aria-label="StudyHub TI Beranda"
            >
              <img
                src="/miku-favicon.png"
                alt=""
                aria-hidden="true"
                width={36}
                height={36}
                className="w-9 h-9 rounded-full border-2 border-miku-primary object-cover shrink-0"
              />
              <div className="flex items-center gap-1.5">
                <span className="text-base font-bold tracking-tight">
                  <span className="text-miku-primary">Study</span>
                  <span className="text-miku-text">Hub</span>
                </span>
                <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded-full bg-miku-primary-container text-miku-on-primary-container">
                  D3 TI
                </span>
              </div>
            </Link>

            <nav aria-label="Navigasi utama" className="hidden md:flex items-center gap-1.5">
              <Link
                to="/"
                aria-current={isHome ? 'page' : undefined}
                className={`min-h-[44px] inline-flex items-center px-4 rounded-full text-sm transition-colors ${
                  isHome
                    ? 'bg-miku-primary-container text-miku-on-primary-container font-semibold'
                    : 'text-miku-muted hover:text-miku-text hover:bg-miku-card font-medium'
                }`}
              >
                Beranda
              </Link>

              {/* Mata Kuliah Menu */}
              <div className="relative">
                <button
                  type="button"
                  aria-expanded={openMenu === 'subjects'}
                  aria-haspopup="menu"
                  onClick={() => setOpenMenu(prev => (prev === 'subjects' ? null : 'subjects'))}
                  className={`min-h-[44px] inline-flex items-center gap-1.5 px-4 rounded-full text-sm transition-colors ${
                    isSubject || openMenu === 'subjects'
                      ? 'bg-miku-primary-container text-miku-on-primary-container font-semibold'
                      : 'text-miku-muted hover:text-miku-text hover:bg-miku-card font-medium'
                  }`}
                >
                  <span>Mata Kuliah</span>
                  <ChevronDown
                    size={15}
                    aria-hidden="true"
                    className={`transition-transform duration-150 ${openMenu === 'subjects' ? 'rotate-180' : ''}`}
                  />
                </button>

                {openMenu === 'subjects' && (
                  <div
                    role="menu"
                    className="absolute left-0 mt-2 w-80 max-h-[70vh] overflow-y-auto rounded-[24px] bg-miku-solid border border-miku-border-strong shadow-xl p-2 z-50"
                  >
                    <div className="px-3 py-2 text-xs font-semibold text-miku-primary">
                      Mata Kuliah Aktif ({activeSubjects.length})
                    </div>
                    {activeSubjects.length === 0 ? (
                      <div className="px-3 py-4 text-xs text-miku-muted">
                        Belum ada mata kuliah aktif.
                      </div>
                    ) : (
                      <div className="flex flex-col gap-1">
                        {activeSubjects.map(s => {
                          const meta = getSubjectMeta(s.slug, { icon: s.icon, accent: s.accent, name: s.name });
                          const Icon = meta.icon;
                          const isCurrent = location.pathname === `/subject/${s.slug}`;
                          return (
                            <Link
                              key={s.slug}
                              role="menuitem"
                              to={`/subject/${s.slug}`}
                              onClick={() => setOpenMenu(null)}
                              className={`min-h-[44px] flex items-center justify-between gap-2.5 px-3 py-2 rounded-2xl text-xs transition-colors ${
                                isCurrent
                                  ? 'bg-miku-primary-container text-miku-on-primary-container font-semibold'
                                  : 'text-miku-text hover:bg-miku-elevated'
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <span
                                  aria-hidden="true"
                                  className="w-7 h-7 rounded-full bg-miku-chip text-miku-primary inline-flex items-center justify-center shrink-0"
                                >
                                  <Icon size={14} />
                                </span>
                                <span className="truncate font-medium">{s.name}</span>
                              </div>
                              <span className="text-[11px] font-mono text-miku-muted shrink-0">
                                {s.code || `S${s.semester || 1}`}
                              </span>
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Sandbox Menu */}
              <div className="relative">
                <button
                  type="button"
                  aria-expanded={openMenu === 'tools'}
                  aria-haspopup="menu"
                  onClick={() => setOpenMenu(prev => (prev === 'tools' ? null : 'tools'))}
                  className={`min-h-[44px] inline-flex items-center gap-1.5 px-4 rounded-full text-sm transition-colors ${
                    isTools || openMenu === 'tools'
                      ? 'bg-miku-primary-container text-miku-on-primary-container font-semibold'
                      : 'text-miku-muted hover:text-miku-text hover:bg-miku-card font-medium'
                  }`}
                >
                  <Wrench size={14} aria-hidden="true" />
                  <span>Sandbox</span>
                  <ChevronDown
                    size={15}
                    aria-hidden="true"
                    className={`transition-transform duration-150 ${openMenu === 'tools' ? 'rotate-180' : ''}`}
                  />
                </button>

                {openMenu === 'tools' && (
                  <div
                    role="menu"
                    className="absolute left-0 mt-2 w-72 rounded-[24px] bg-miku-solid border border-miku-border-strong shadow-xl p-2 z-50 space-y-1"
                  >
                    <Link
                      role="menuitem"
                      to="/tools/php"
                      onClick={() => setOpenMenu(null)}
                      className="min-h-[48px] flex items-center gap-3 px-3 py-2.5 rounded-2xl text-xs text-miku-text hover:bg-miku-elevated transition-colors"
                    >
                      <ScallopedBadge variant="primary" size="sm">
                        <Code2 size={15} />
                      </ScallopedBadge>
                      <div className="min-w-0">
                        <div className="font-semibold text-sm text-miku-text">PHP Training</div>
                        <div className="text-xs text-miku-muted">Editor dan eksekusi PHP 8.5</div>
                      </div>
                    </Link>

                    <Link
                      role="menuitem"
                      to="/tools/sql"
                      onClick={() => setOpenMenu(null)}
                      className="min-h-[48px] flex items-center gap-3 px-3 py-2.5 rounded-2xl text-xs text-miku-text hover:bg-miku-elevated transition-colors"
                    >
                      <ScallopedBadge variant="brand" size="sm">
                        <Database size={15} />
                      </ScallopedBadge>
                      <div className="min-w-0">
                        <div className="font-semibold text-sm text-miku-text">SQL Sandbox</div>
                        <div className="text-xs text-miku-muted">Query runner dan skema restoran</div>
                      </div>
                    </Link>
                  </div>
                )}
              </div>
            </nav>
          </div>

          {/* Right: Search, Theme Toggle, Admin, Auth */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenCommand}
              aria-label="Cari materi (Ctrl+K)"
              className="hidden sm:inline-flex items-center gap-2.5 min-h-[44px] px-3.5 rounded-full bg-miku-card hover:bg-miku-elevated border border-miku-border-strong text-xs text-miku-muted hover:text-miku-text transition-colors"
            >
              <Search size={15} aria-hidden="true" className="text-miku-primary" />
              <span>Cari materi</span>
              <kbd className="font-mono text-[10px] px-1.5 py-0.5 rounded-md bg-miku-chip text-miku-muted border border-miku-border">
                Ctrl+K
              </kbd>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
              title={theme === 'dark' ? 'Mode Terang' : 'Mode Gelap'}
              className="w-11 h-11 rounded-full bg-miku-card hover:bg-miku-elevated border border-miku-border-strong text-miku-text inline-flex items-center justify-center transition-colors"
            >
              {theme === 'dark' ? (
                <Sun size={18} aria-hidden="true" className="text-miku-primary" />
              ) : (
                <Moon size={18} aria-hidden="true" className="text-miku-primary" />
              )}
            </button>

            {user?.role === 'admin' && (
              <Link
                to="/admin"
                aria-label="Panel Admin"
                title="Panel Admin"
                className={`w-11 h-11 rounded-full border inline-flex items-center justify-center transition-colors ${
                  location.pathname === '/admin'
                    ? 'bg-miku-primary text-miku-on-primary border-miku-primary'
                    : 'bg-miku-card hover:bg-miku-elevated border-miku-border-strong text-miku-primary'
                }`}
              >
                <ShieldAlert size={18} aria-hidden="true" />
              </Link>
            )}

            {user ? (
              <div className="flex items-center gap-2 pl-1">
                <span className="hidden lg:inline text-xs font-semibold text-miku-text max-w-[110px] truncate">
                  {user.name}
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="Keluar akun"
                  title="Keluar akun"
                  className="w-11 h-11 rounded-full bg-miku-error-bg border border-miku-error/40 text-miku-error hover:opacity-90 inline-flex items-center justify-center transition-opacity"
                >
                  <LogOut size={16} aria-hidden="true" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onOpenAuth}
                className="min-h-[44px] inline-flex items-center gap-2 px-4 rounded-full bg-miku-primary text-miku-on-primary text-xs sm:text-sm font-bold hover:opacity-90 active:scale-[0.98] transition-all"
              >
                <UserIcon size={15} aria-hidden="true" />
                <span>Masuk</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Bottom Sheet Drawer (Mata Kuliah / Sandbox) */}
      {mobileSheet && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={mobileSheet === 'subjects' ? 'Daftar Mata Kuliah Aktif' : 'Pilih Sandbox Praktikum'}
          onClick={() => setMobileSheet(null)}
          className="md:hidden fixed inset-0 z-50 bg-black/65 flex items-end"
        >
          <div
            onClick={e => e.stopPropagation()}
            className="w-full max-h-[78vh] overflow-y-auto rounded-t-[28px] bg-miku-bg border-t border-miku-border-strong p-4 pb-[calc(1.25rem+env(safe-area-inset-bottom))] space-y-3"
          >
            <div className="flex items-center justify-between px-1">
              <h2 className="text-base font-bold text-miku-primary">
                {mobileSheet === 'subjects' ? 'Mata Kuliah Aktif' : 'Sandbox Praktikum'}
              </h2>
              <button
                type="button"
                onClick={() => setMobileSheet(null)}
                aria-label="Tutup menu"
                className="w-11 h-11 rounded-full bg-miku-card border border-miku-border-strong text-miku-text inline-flex items-center justify-center"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            {mobileSheet === 'subjects' ? (
              <div className="flex flex-col gap-1">
                {activeSubjects.length === 0 ? (
                  <p className="p-4 rounded-2xl bg-miku-card text-sm text-miku-muted">
                    Belum ada mata kuliah aktif.
                  </p>
                ) : (
                  activeSubjects.map((s, idx) => {
                    const meta = getSubjectMeta(s.slug, { icon: s.icon, accent: s.accent, name: s.name });
                    const Icon = meta.icon;
                    const pos = getPositionForIndex(idx, activeSubjects.length);
                    return (
                      <Link
                        key={s.slug}
                        to={`/subject/${s.slug}`}
                        onClick={() => setMobileSheet(null)}
                        className={`group min-h-[56px] flex items-center justify-between gap-3 px-4 py-3 bg-miku-card hover:bg-miku-elevated border border-miku-border ${getGroupRadiusClass(pos)} transition-colors`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <ScallopedBadge variant={idx === 0 ? 'primary' : 'container'} size="sm">
                            <Icon size={16} />
                          </ScallopedBadge>
                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-miku-text truncate">{s.name}</div>
                            <div className="text-xs text-miku-muted">
                              {s.materials_count ?? 0} berkas • {s.questions_count ?? 0} soal CBT
                            </div>
                          </div>
                        </div>
                        <MikuChevronBadge />
                      </Link>
                    );
                  })
                )}
              </div>
            ) : (
              <div className="flex flex-col gap-1">
                <Link
                  to="/tools/php"
                  onClick={() => setMobileSheet(null)}
                  className={`group min-h-[60px] flex items-center justify-between gap-3 px-4 py-3.5 bg-miku-card hover:bg-miku-elevated border border-miku-border ${getGroupRadiusClass('top')} transition-colors`}
                >
                  <div className="flex items-center gap-3">
                    <ScallopedBadge variant="primary" size="md">
                      <Code2 size={18} />
                    </ScallopedBadge>
                    <div>
                      <div className="text-sm font-semibold text-miku-text">PHP Training</div>
                      <div className="text-xs text-miku-muted">Editor dan eksekusi PHP 8.5</div>
                    </div>
                  </div>
                  <MikuChevronBadge />
                </Link>
                <Link
                  to="/tools/sql"
                  onClick={() => setMobileSheet(null)}
                  className={`group min-h-[60px] flex items-center justify-between gap-3 px-4 py-3.5 bg-miku-card hover:bg-miku-elevated border border-miku-border ${getGroupRadiusClass('bottom')} transition-colors`}
                >
                  <div className="flex items-center gap-3">
                    <ScallopedBadge variant="brand" size="md">
                      <Database size={18} />
                    </ScallopedBadge>
                    <div>
                      <div className="text-sm font-semibold text-miku-text">SQL Sandbox</div>
                      <div className="text-xs text-miku-muted">Query runner dan skema restoran</div>
                    </div>
                  </div>
                  <MikuChevronBadge />
                </Link>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mobile MikuRay Bottom Navigation Bar (faithful to MusicLocalWrapped MikuAppRoot) */}
      <nav
        aria-label="Navigasi seluler"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-miku-solid border-t border-miku-border pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-4 h-[68px] max-w-lg mx-auto px-2">
          <Link
            to="/"
            aria-current={isHome ? 'page' : undefined}
            className="flex flex-col items-center justify-center gap-1 text-[11px]"
          >
            <span
              className={`w-14 h-8 rounded-full inline-flex items-center justify-center transition-colors ${
                isHome
                  ? 'bg-miku-primary-container text-miku-on-primary-container'
                  : 'text-miku-muted'
              }`}
            >
              <Home size={18} aria-hidden="true" />
            </span>
            <span className={isHome ? 'text-miku-primary font-semibold' : 'text-miku-muted font-medium'}>
              Beranda
            </span>
          </Link>

          <button
            type="button"
            aria-expanded={mobileSheet === 'subjects'}
            onClick={() => setMobileSheet(prev => (prev === 'subjects' ? null : 'subjects'))}
            className="flex flex-col items-center justify-center gap-1 text-[11px]"
          >
            <span
              className={`w-14 h-8 rounded-full inline-flex items-center justify-center transition-colors ${
                isSubject || mobileSheet === 'subjects'
                  ? 'bg-miku-primary-container text-miku-on-primary-container'
                  : 'text-miku-muted'
              }`}
            >
              <BookOpen size={18} aria-hidden="true" />
            </span>
            <span
              className={
                isSubject || mobileSheet === 'subjects'
                  ? 'text-miku-primary font-semibold'
                  : 'text-miku-muted font-medium'
              }
            >
              Matkul
            </span>
          </button>

          <button
            type="button"
            aria-expanded={mobileSheet === 'tools'}
            onClick={() => setMobileSheet(prev => (prev === 'tools' ? null : 'tools'))}
            className="flex flex-col items-center justify-center gap-1 text-[11px]"
          >
            <span
              className={`w-14 h-8 rounded-full inline-flex items-center justify-center transition-colors ${
                isTools || mobileSheet === 'tools'
                  ? 'bg-miku-primary-container text-miku-on-primary-container'
                  : 'text-miku-muted'
              }`}
            >
              <Wrench size={18} aria-hidden="true" />
            </span>
            <span
              className={
                isTools || mobileSheet === 'tools'
                  ? 'text-miku-primary font-semibold'
                  : 'text-miku-muted font-medium'
              }
            >
              Sandbox
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMobileSheet(null);
              onOpenCommand();
            }}
            className="flex flex-col items-center justify-center gap-1 text-[11px]"
          >
            <span className="w-14 h-8 rounded-full inline-flex items-center justify-center text-miku-muted">
              <Search size={18} aria-hidden="true" />
            </span>
            <span className="text-miku-muted font-medium">Cari</span>
          </button>
        </div>
      </nav>
    </>
  );
};
