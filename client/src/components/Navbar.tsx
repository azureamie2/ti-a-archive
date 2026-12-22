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
  Home,
  Sun,
  Moon,
  X,
  Menu,
  Trophy
} from 'lucide-react';
import type { User, Subject } from '../types';
import type { ThemeMode } from '../lib/theme';
import { getSubjectMeta } from './SubjectBadge';
import { MikuChevronBadge, getGroupRadiusClass, getPositionForIndex } from './MikuUI';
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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navRef = useRef<HTMLDivElement>(null);

  const activeSubjects = subjects.filter(s => s.is_available !== false);

  const handleLogout = () => {
    setAuthToken(null);
    setStoredUser(null);
    onUserLogout();
  };

  useEffect(() => {
    setOpenMenu(null);
    setMobileMenuOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setMobileMenuOpen(false);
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
  const isLeaderboard = location.pathname.startsWith('/leaderboard');

  return (
    <>
      <header className="sticky top-0 z-40 bg-miku-bg border-b border-miku-border/60">
        <div
          ref={navRef}
          className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-4 xl:gap-6 min-w-0">
            <Link
              to="/"
              className="inline-flex items-center gap-2.5 min-h-[44px] pr-1 group shrink-0"
              aria-label="StudyHub TI Beranda"
            >
              <img
                src="/miku-favicon.png"
                alt=""
                aria-hidden="true"
                width={34}
                height={34}
                className="w-[34px] h-[34px] rounded-lg object-cover shrink-0"
              />
              <div className="flex items-center gap-2">
                <span className="text-base font-bold tracking-tight">
                  <span className="text-miku-primary">Study</span>
                  <span className="text-miku-text">Hub</span>
                </span>
                <span className="hidden xl:inline-flex text-sm font-medium px-2 py-0.5 rounded-md bg-miku-card text-miku-muted">
                  D3 TI
                </span>
              </div>
            </Link>

            <nav aria-label="Navigasi utama" className="hidden lg:flex items-center gap-1">
              <Link
                to="/"
                aria-current={isHome ? 'page' : undefined}
                className={`miku-press min-h-[44px] inline-flex items-center px-3 rounded-lg text-sm whitespace-nowrap ${
                  isHome
                    ? 'bg-miku-card text-miku-text font-semibold'
                    : 'text-miku-muted hover:text-miku-text hover:bg-miku-card/60 font-medium'
                }`}
              >
                Beranda
              </Link>

              <div className="relative">
                <button
                  type="button"
                  aria-expanded={openMenu === 'subjects'}
                  aria-haspopup="menu"
                  onClick={() => setOpenMenu(prev => (prev === 'subjects' ? null : 'subjects'))}
                  className={`miku-press min-h-[44px] inline-flex items-center gap-1.5 px-3 rounded-lg text-sm whitespace-nowrap ${
                    isSubject || openMenu === 'subjects'
                      ? 'bg-miku-card text-miku-text font-semibold'
                      : 'text-miku-muted hover:text-miku-text hover:bg-miku-card/60 font-medium'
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
                    className="absolute left-0 mt-2 w-80 max-h-[70vh] overflow-y-auto rounded-lg bg-miku-solid p-2 z-50 shadow-xl"
                  >
                    <div className="px-3 py-2 text-[13px] font-semibold text-miku-primary">
                      Mata Kuliah Aktif ({activeSubjects.length})
                    </div>
                    {activeSubjects.length === 0 ? (
                      <div className="px-3 py-4 text-sm text-miku-muted">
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
                              className={`min-h-[44px] flex items-center justify-between gap-2.5 px-3 py-2 rounded-md text-sm transition-colors ${
                                isCurrent
                                  ? 'bg-miku-primary-container text-miku-on-primary-container font-semibold'
                                  : 'text-miku-text hover:bg-miku-elevated'
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <span
                                  aria-hidden="true"
                                  className="w-7 h-7 rounded-md bg-miku-chip text-miku-primary inline-flex items-center justify-center shrink-0"
                                >
                                  <Icon size={14} />
                                </span>
                                <span className="truncate font-medium">{s.name}</span>
                              </div>
                              <span className="text-[13px] tabular-nums text-miku-muted shrink-0">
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

              <div className="relative">
                <button
                  type="button"
                  aria-expanded={openMenu === 'tools'}
                  aria-haspopup="menu"
                  onClick={() => setOpenMenu(prev => (prev === 'tools' ? null : 'tools'))}
                  className={`miku-press min-h-[44px] inline-flex items-center gap-1.5 px-3 rounded-lg text-sm whitespace-nowrap ${
                    isTools || openMenu === 'tools'
                      ? 'bg-miku-card text-miku-text font-semibold'
                      : 'text-miku-muted hover:text-miku-text hover:bg-miku-card/60 font-medium'
                  }`}
                >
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
                    className="absolute left-0 mt-2 w-72 rounded-lg bg-miku-solid p-2 z-50 space-y-1 shadow-xl"
                  >
                    <Link
                      role="menuitem"
                      to="/tools/php"
                      onClick={() => setOpenMenu(null)}
                      className="min-h-[48px] flex items-center gap-3 px-3 py-2.5 rounded-md text-sm text-miku-text hover:bg-miku-elevated transition-colors"
                    >
                      <span
                        className="w-8 h-8 rounded-md bg-miku-chip text-miku-primary inline-flex items-center justify-center shrink-0"
                        aria-hidden="true"
                      >
                        <Code2 size={16} />
                      </span>
                      <div className="min-w-0">
                        <div className="font-semibold text-sm text-miku-text">PHP Training</div>
                        <div className="text-[13px] text-miku-muted">Editor dan eksekusi PHP 8.5</div>
                      </div>
                    </Link>

                    <Link
                      role="menuitem"
                      to="/tools/sql"
                      onClick={() => setOpenMenu(null)}
                      className="min-h-[48px] flex items-center gap-3 px-3 py-2.5 rounded-md text-sm text-miku-text hover:bg-miku-elevated transition-colors"
                    >
                      <span
                        className="w-8 h-8 rounded-md bg-miku-chip text-miku-primary inline-flex items-center justify-center shrink-0"
                        aria-hidden="true"
                      >
                        <Database size={16} />
                      </span>
                      <div className="min-w-0">
                        <div className="font-semibold text-sm text-miku-text">SQL Training Sandbox</div>
                        <div className="text-[13px] text-miku-muted">JOIN, VIEW, Subquery &amp; 30 soal db_toko</div>
                      </div>
                    </Link>
                  </div>
                )}
              </div>

              <Link
                to="/leaderboard"
                aria-current={isLeaderboard ? 'page' : undefined}
                className={`miku-press min-h-[44px] inline-flex items-center gap-1.5 px-3 rounded-lg text-sm whitespace-nowrap ${
                  isLeaderboard
                    ? 'bg-miku-card text-miku-text font-semibold'
                    : 'text-miku-muted hover:text-miku-text hover:bg-miku-card/60 font-medium'
                }`}
              >
                <span>Peringkat</span>
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenCommand}
              aria-label="Cari materi (Ctrl+K)"
              title="Cari materi (Ctrl+K)"
              className="miku-press inline-flex items-center justify-center gap-2 min-h-[44px] min-w-[44px] px-3 rounded-lg bg-miku-card hover:bg-miku-elevated text-sm text-miku-muted hover:text-miku-text"
            >
              <Search size={16} aria-hidden="true" className="text-miku-primary" />
              <span className="hidden xl:inline text-sm font-mono font-medium text-miku-muted">Ctrl+K</span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
              title={theme === 'dark' ? 'Mode Terang' : 'Mode Gelap'}
              className="miku-press w-11 h-11 rounded-lg bg-miku-card hover:bg-miku-elevated text-miku-text inline-flex items-center justify-center"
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
                className={`miku-press hidden sm:inline-flex w-11 h-11 rounded-lg items-center justify-center ${
                  location.pathname === '/admin'
                    ? 'bg-miku-primary text-miku-on-primary'
                    : 'bg-miku-card hover:bg-miku-elevated text-miku-primary'
                }`}
              >
                <ShieldAlert size={18} aria-hidden="true" />
              </Link>
            )}

            {user ? (
              <div className="flex items-center gap-2">
                <Link
                  to="/leaderboard"
                  title={`Masuk sebagai ${user.name}. Lihat papan peringkat & poin belajar`}
                  className="miku-press hidden sm:inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-lg bg-miku-primary-container text-miku-on-primary-container text-sm tabular-nums font-semibold hover:opacity-90 whitespace-nowrap"
                >
                  <Trophy size={14} aria-hidden="true" />
                  <span>{user.totalPoints ?? 0} pts</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label={`Keluar akun ${user.name}`}
                  title={`Keluar akun (${user.name})`}
                  className="miku-press hidden sm:inline-flex w-11 h-11 rounded-lg bg-miku-error-bg text-miku-error hover:opacity-90 items-center justify-center"
                >
                  <LogOut size={16} aria-hidden="true" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onOpenAuth}
                className="miku-press hidden sm:inline-flex min-h-[44px] items-center gap-2 px-4 rounded-lg bg-miku-primary text-miku-on-primary text-sm font-semibold hover:opacity-90"
              >
                <UserIcon size={15} aria-hidden="true" />
                <span>Masuk</span>
              </button>
            )}

            <button
              type="button"
              aria-expanded={mobileMenuOpen}
              aria-label="Buka menu navigasi"
              onClick={() => setMobileMenuOpen(prev => !prev)}
              className="miku-press lg:hidden min-w-[44px] min-h-[44px] px-3 rounded-lg bg-miku-card hover:bg-miku-elevated text-miku-text inline-flex items-center justify-center gap-1.5 text-sm font-medium"
            >
              {mobileMenuOpen ? (
                <X size={18} aria-hidden="true" />
              ) : (
                <Menu size={18} aria-hidden="true" />
              )}
              <span className="hidden xs:inline">Menu</span>
            </button>
          </div>
        </div>
      </header>

      {mobileMenuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Menu navigasi StudyHub TI"
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden fixed inset-0 z-50 bg-black/70 flex justify-end"
        >
          <div
            onClick={e => e.stopPropagation()}
            className="w-full max-w-sm h-full overflow-y-auto bg-miku-bg p-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] space-y-6"
          >
            <div className="flex items-center justify-between">
              <span className="text-base font-bold text-miku-text">Menu Navigasi</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Tutup menu"
                className="w-11 h-11 rounded-lg bg-miku-card text-miku-text inline-flex items-center justify-center"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <div className="flex flex-col gap-1">
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className={`min-h-[48px] flex items-center gap-3 px-4 rounded-lg text-base font-semibold ${
                  isHome ? 'bg-miku-primary text-miku-on-primary' : 'bg-miku-card text-miku-text hover:bg-miku-elevated'
                }`}
              >
                <Home size={18} aria-hidden="true" />
                <span>Beranda</span>
              </Link>
              <Link
                to="/tools/sql"
                onClick={() => setMobileMenuOpen(false)}
                className={`min-h-[48px] flex items-center gap-3 px-4 rounded-lg text-base font-semibold ${
                  location.pathname.startsWith('/tools/sql')
                    ? 'bg-miku-primary text-miku-on-primary'
                    : 'bg-miku-card text-miku-text hover:bg-miku-elevated'
                }`}
              >
                <Database size={18} aria-hidden="true" />
                <span>SQL Training Sandbox</span>
              </Link>
              <Link
                to="/tools/php"
                onClick={() => setMobileMenuOpen(false)}
                className={`min-h-[48px] flex items-center gap-3 px-4 rounded-lg text-base font-semibold ${
                  location.pathname.startsWith('/tools/php')
                    ? 'bg-miku-primary text-miku-on-primary'
                    : 'bg-miku-card text-miku-text hover:bg-miku-elevated'
                }`}
              >
                <Code2 size={18} aria-hidden="true" />
                <span>PHP Training &amp; Runner</span>
              </Link>
              <Link
                to="/leaderboard"
                onClick={() => setMobileMenuOpen(false)}
                className={`min-h-[48px] flex items-center gap-3 px-4 rounded-lg text-base font-semibold ${
                  isLeaderboard
                    ? 'bg-miku-primary text-miku-on-primary'
                    : 'bg-miku-card text-miku-text hover:bg-miku-elevated'
                }`}
              >
                <Trophy size={18} aria-hidden="true" />
                <span>Peringkat</span>
              </Link>
              {user?.role === 'admin' && (
                <Link
                  to="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="min-h-[48px] flex items-center gap-3 px-4 rounded-lg text-base font-semibold bg-miku-card text-miku-primary hover:bg-miku-elevated"
                >
                  <ShieldAlert size={18} aria-hidden="true" />
                  <span>Panel Admin</span>
                </Link>
              )}
            </div>

            <div className="space-y-2">
              <div className="text-sm font-semibold text-miku-muted px-1">
                Mata Kuliah Aktif ({activeSubjects.length})
              </div>
              <div className="flex flex-col gap-1">
                {activeSubjects.map((s, idx) => {
                  const meta = getSubjectMeta(s.slug, { icon: s.icon, accent: s.accent, name: s.name });
                  const Icon = meta.icon;
                  const pos = getPositionForIndex(idx, activeSubjects.length);
                  return (
                    <Link
                      key={s.slug}
                      to={`/subject/${s.slug}`}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`group min-h-[52px] flex items-center justify-between gap-3 px-4 py-2.5 bg-miku-card hover:bg-miku-elevated ${getGroupRadiusClass(pos)} transition-colors`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className="w-8 h-8 rounded-md bg-miku-chip text-miku-primary inline-flex items-center justify-center shrink-0"
                          aria-hidden="true"
                        >
                          <Icon size={15} />
                        </span>
                        <span className="text-sm font-semibold text-miku-text truncate">{s.name}</span>
                      </div>
                      <MikuChevronBadge />
                    </Link>
                  );
                })}
              </div>
            </div>

            <div className="pt-2">
              {user ? (
                <div className="flex items-center justify-between gap-3 rounded-lg bg-miku-card p-3.5">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-miku-text truncate">{user.name}</div>
                    <div className="text-sm tabular-nums text-miku-primary font-semibold">
                      {user.totalPoints ?? 0} poin
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      handleLogout();
                    }}
                    className="min-h-[44px] px-4 rounded-lg bg-miku-error-bg text-miku-error text-sm font-semibold"
                  >
                    Keluar
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenAuth();
                  }}
                  className="w-full min-h-[48px] rounded-lg bg-miku-primary text-miku-on-primary text-base font-semibold inline-flex items-center justify-center gap-2"
                >
                  <UserIcon size={16} aria-hidden="true" />
                  <span>Masuk / Daftar Akun</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
