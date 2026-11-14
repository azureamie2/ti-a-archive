import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  GraduationCap,
  Search,
  BarChart3,
  User as UserIcon,
  LogOut,
  ChevronDown,
  ShieldAlert,
  Sun,
  Moon,
  Code2,
  Database,
  Wrench
} from 'lucide-react';
import type { User, Subject } from '../types';
import { getSubjectMeta } from './SubjectBadge';
import { setAuthToken, setStoredUser } from '../lib/api';

interface NavbarProps {
  user: User | null;
  onOpenAuth: () => void;
  onOpenCommand: () => void;
  subjects: Subject[];
  onUserLogout: () => void;
  isDark: boolean;
  onToggleTheme: (e: React.MouseEvent) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  user,
  onOpenAuth,
  onOpenCommand,
  subjects,
  onUserLogout,
  isDark,
  onToggleTheme
}) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [toolsDropdownOpen, setToolsDropdownOpen] = useState(false);
  const location = useLocation();

  const handleLogout = () => {
    setAuthToken(null);
    setStoredUser(null);
    onUserLogout();
  };

  return (
    <header className="fixed top-4 left-0 right-0 z-50 flex justify-center px-4 pointer-events-none">
      <nav className="pointer-events-auto w-full max-w-6xl rounded-full px-4 sm:px-6 py-2.5 bg-white/[0.08] dark:bg-white/[0.08] light:bg-white/90 border border-white/15 dark:border-white/15 light:border-slate-200/90 backdrop-blur-2xl shadow-2xl flex items-center justify-between transition-colors duration-300">
        
        {/* Brand Logo */}
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-full bg-white/10 dark:bg-white/10 light:bg-slate-100 border border-white/20 dark:border-white/20 light:border-slate-300 flex items-center justify-center text-slate-100 dark:text-slate-100 light:text-slate-900 group-hover:scale-105 transition-transform">
              <GraduationCap size={16} />
            </div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-sm tracking-tight text-slate-100 dark:text-slate-100 light:text-slate-900">
                StudyHub
              </span>
              <span className="text-[10px] font-mono tracking-wider uppercase px-1.5 py-0.5 rounded bg-white/10 dark:bg-white/10 light:bg-slate-100 text-slate-300 dark:text-slate-300 light:text-slate-700 border border-white/10 dark:border-white/10 light:border-slate-200">
                TI
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center gap-1 text-xs font-medium">
            <Link
              to="/"
              className={`px-3 py-1.5 rounded-full transition-colors ${
                location.pathname === '/'
                  ? 'bg-white/15 dark:bg-white/15 light:bg-slate-200 text-slate-100 dark:text-slate-100 light:text-slate-900 font-semibold'
                  : 'text-slate-300 dark:text-slate-300 light:text-slate-600 hover:text-white dark:hover:text-white light:hover:text-slate-900'
              }`}
            >
              Beranda
            </Link>

            {/* Mata Kuliah Dropdown */}
            <div className="relative">
              <button
                onClick={() => {
                  setDropdownOpen(!dropdownOpen);
                  setToolsDropdownOpen(false);
                }}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-full transition-colors ${
                  location.pathname.startsWith('/subject')
                    ? 'bg-white/15 dark:bg-white/15 light:bg-slate-200 text-slate-100 dark:text-slate-100 light:text-slate-900 font-semibold'
                    : 'text-slate-300 dark:text-slate-300 light:text-slate-600 hover:text-white dark:hover:text-white light:hover:text-slate-900'
                }`}
              >
                <span>Mata Kuliah</span>
                <ChevronDown size={13} className={`transition-transform duration-200 ${dropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {dropdownOpen && (
                <div
                  className="absolute left-0 mt-3 w-64 rounded-2xl bg-[#0b0f1a] dark:bg-[#0b0f1a] light:bg-white border border-white/15 dark:border-white/15 light:border-slate-200 shadow-2xl p-2 z-50 space-y-1 backdrop-blur-3xl animate-in fade-in duration-150"
                  onMouseLeave={() => setDropdownOpen(false)}
                >
                  <div className="px-3 py-1.5 text-[10px] font-mono text-slate-400 dark:text-slate-400 light:text-slate-500 uppercase tracking-wider border-b border-white/5 dark:border-white/5 light:border-slate-100">
                    Kurikulum Semester 1 (Pre-UTS)
                  </div>
                  {subjects.map(s => {
                    const meta = getSubjectMeta(s.slug);
                    const Icon = meta.icon;
                    return (
                      <Link
                        key={s.slug}
                        to={`/subject/${s.slug}`}
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-slate-200 dark:text-slate-200 light:text-slate-700 hover:bg-white/10 dark:hover:bg-white/10 light:hover:bg-slate-100 transition-colors"
                      >
                        <Icon size={14} className={meta.color} />
                        <span className="truncate">{s.name}</span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Universal Tools Dropdown */}
            <div className="relative">
              <button
                onClick={() => {
                  setToolsDropdownOpen(!toolsDropdownOpen);
                  setDropdownOpen(false);
                }}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-full transition-colors ${
                  location.pathname.startsWith('/tools')
                    ? 'bg-white/15 dark:bg-white/15 light:bg-slate-200 text-slate-100 dark:text-slate-100 light:text-slate-900 font-semibold'
                    : 'text-slate-300 dark:text-slate-300 light:text-slate-600 hover:text-white dark:hover:text-white light:hover:text-slate-900'
                }`}
              >
                <Wrench size={13} />
                <span>Tools & Sandbox</span>
                <ChevronDown size={13} className={`transition-transform duration-200 ${toolsDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {toolsDropdownOpen && (
                <div
                  className="absolute left-0 mt-3 w-64 rounded-2xl bg-[#0b0f1a] dark:bg-[#0b0f1a] light:bg-white border border-white/15 dark:border-white/15 light:border-slate-200 shadow-2xl p-2 z-50 space-y-1 backdrop-blur-3xl animate-in fade-in duration-150"
                  onMouseLeave={() => setToolsDropdownOpen(false)}
                >
                  <Link
                    to="/tools/php"
                    onClick={() => setToolsDropdownOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-slate-200 dark:text-slate-200 light:text-slate-700 hover:bg-white/10 dark:hover:bg-white/10 light:hover:bg-slate-100 transition-colors"
                  >
                    <div className="w-7 h-7 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
                      <Code2 size={14} />
                    </div>
                    <div>
                      <div className="font-medium">PHP Training</div>
                      <div className="text-[10px] text-slate-400 dark:text-slate-400 light:text-slate-500">Editor interaktif & runner</div>
                    </div>
                  </Link>

                  <Link
                    to="/tools/sql"
                    onClick={() => setToolsDropdownOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-slate-200 dark:text-slate-200 light:text-slate-700 hover:bg-white/10 dark:hover:bg-white/10 light:hover:bg-slate-100 transition-colors"
                  >
                    <div className="w-7 h-7 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 shrink-0">
                      <Database size={14} />
                    </div>
                    <div>
                      <div className="font-medium">SQL Sandbox</div>
                      <div className="text-[10px] text-slate-400 dark:text-slate-400 light:text-slate-500">Query runner & skema DB</div>
                    </div>
                  </Link>
                </div>
              )}
            </div>

            <Link
              to="/dashboard"
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-colors ${
                location.pathname === '/dashboard'
                  ? 'bg-white/15 dark:bg-white/15 light:bg-slate-200 text-slate-100 dark:text-slate-100 light:text-slate-900 font-semibold'
                  : 'text-slate-300 dark:text-slate-300 light:text-slate-600 hover:text-white dark:hover:text-white light:hover:text-slate-900'
              }`}
            >
              <BarChart3 size={13} />
              <span>Leaderboard</span>
            </Link>
          </div>
        </div>

        {/* Right Action Icons & Controls */}
        <div className="flex items-center gap-2">
          {/* Quick Search */}
          <button
            onClick={onOpenCommand}
            className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 dark:bg-white/5 light:bg-slate-100 hover:bg-white/10 dark:hover:bg-white/10 light:hover:bg-slate-200 text-xs text-slate-300 dark:text-slate-300 light:text-slate-600 transition-colors border border-white/10 dark:border-white/10 light:border-slate-200"
          >
            <Search size={13} />
            <span className="hidden sm:inline">Cari materi</span>
            <kbd className="hidden sm:inline font-mono text-[9px] px-1.5 py-0.5 rounded bg-white/10 dark:bg-white/10 light:bg-white text-slate-400 dark:text-slate-400 light:text-slate-600 border border-white/10 dark:border-white/10 light:border-slate-200">
              Ctrl+K
            </kbd>
          </button>

          {/* Ink-Bleed Theme Toggle Button */}
          <button
            onClick={onToggleTheme}
            className="w-8 h-8 rounded-full bg-white/10 dark:bg-white/10 light:bg-slate-100 border border-white/15 dark:border-white/15 light:border-slate-200 flex items-center justify-center text-slate-200 dark:text-slate-200 light:text-slate-700 hover:scale-105 active:scale-95 transition-all"
            title={isDark ? "Ganti ke Tema Editorial White (Tekan T)" : "Ganti ke Tema Midnight Dark (Tekan T)"}
            aria-label="Toggle Theme"
          >
            {isDark ? (
              <Sun size={15} className="text-amber-300 hover:rotate-45 transition-transform" />
            ) : (
              <Moon size={15} className="text-indigo-600 hover:-rotate-12 transition-transform" />
            )}
          </button>

          {/* Admin shortcut if logged in */}
          {user?.role === 'admin' && (
            <Link
              to="/admin"
              className="w-8 h-8 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 hover:bg-emerald-500/20 transition-colors"
              title="Admin Manager"
            >
              <ShieldAlert size={15} />
            </Link>
          )}

          {/* User Auth Info / Login */}
          {user ? (
            <div className="flex items-center gap-2 pl-2 border-l border-white/10 dark:border-white/10 light:border-slate-200">
              <span className="hidden sm:inline text-xs font-medium text-slate-200 dark:text-slate-200 light:text-slate-800 max-w-[100px] truncate">
                {user.name}
              </span>
              <button
                onClick={handleLogout}
                className="w-8 h-8 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center hover:bg-rose-500/20 transition-colors"
                title="Keluar"
              >
                <LogOut size={14} />
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white dark:bg-white light:bg-slate-900 text-slate-950 dark:text-slate-950 light:text-white text-xs font-semibold hover:opacity-90 transition-opacity"
            >
              <UserIcon size={13} />
              <span>Masuk</span>
            </button>
          )}
        </div>
      </nav>
    </header>
  );
};
