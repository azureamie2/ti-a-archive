import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  GraduationCap,
  Search,
  User as UserIcon,
  LogOut,
  ChevronDown,
  ShieldAlert,
  Code2,
  Database,
  Wrench
} from 'lucide-react';
import type { User, Subject } from '../types';
import { getSubjectMeta } from './SubjectBadge';
import { setAuthToken, setStoredUser } from '../lib/api';
import BorderGlow from './BorderGlow';
import StarBorder from './StarBorder';
import ShinyText from './ShinyText';
import GlareHover from './GlareHover';

interface NavbarProps {
  user: User | null;
  onOpenAuth: () => void;
  onOpenCommand: () => void;
  subjects: Subject[];
  onUserLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  user,
  onOpenAuth,
  onOpenCommand,
  subjects,
  onUserLogout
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
      <BorderGlow
        backgroundColor="rgba(8, 12, 20, 0.72)"
        borderRadius={999}
        colors={['#34d399', '#22d3ee', '#a78bfa']}
        glowColor="170 85 65"
        glowIntensity={0.75}
        glowRadius={26}
        edgeSensitivity={18}
        coneSpread={32}
        fillOpacity={0.3}
        className="pointer-events-auto w-full max-w-6xl backdrop-blur-xl shadow-2xl"
      >
        <nav className="w-full px-4 sm:px-6 py-2.5 flex items-center justify-between transition-colors">
          {/* Brand Logo */}
          <div className="flex items-center gap-6">
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-300 group-hover:scale-105 group-hover:border-emerald-400/60 transition-all shadow-sm shadow-emerald-500/15">
                <GraduationCap size={16} />
              </div>
              <div className="flex items-center gap-1.5">
                <ShinyText
                  text="StudyHub"
                  color="#f1f5f9"
                  shineColor="#6ee7b7"
                  speed={3.8}
                  delay={1.6}
                  className="font-bold text-sm tracking-tight"
                />
                <span className="text-[10px] font-mono tracking-wider uppercase px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/25">
                  TI
                </span>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            <div className="hidden md:flex items-center gap-1 text-xs font-medium">
              <Link
                to="/"
                className={`px-3.5 py-1.5 rounded-full transition-all border ${
                  location.pathname === '/'
                    ? 'bg-emerald-500/15 text-emerald-200 border-emerald-400/35 font-semibold shadow-sm shadow-emerald-500/10'
                    : 'text-slate-300 hover:text-white hover:bg-white/[0.06] border-transparent'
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
                  className={`flex items-center gap-1 px-3.5 py-1.5 rounded-full transition-all border ${
                    location.pathname.startsWith('/subject')
                      ? 'bg-cyan-500/15 text-cyan-200 border-cyan-400/35 font-semibold shadow-sm shadow-cyan-500/10'
                      : 'text-slate-300 hover:text-white hover:bg-white/[0.06] border-transparent'
                  }`}
                >
                  <span>Mata Kuliah</span>
                  <ChevronDown size={13} className={`transition-transform duration-200 ${dropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {dropdownOpen && (
                  <div
                    className="absolute left-0 mt-3 w-72 max-h-80 overflow-y-auto rounded-2xl bg-slate-950/85 border border-white/15 shadow-2xl p-2 z-50 space-y-1 backdrop-blur-3xl animate-in fade-in duration-150"
                    onMouseLeave={() => setDropdownOpen(false)}
                  >
                    <div className="px-3 py-1.5 text-[10px] font-mono text-slate-400 uppercase tracking-wider border-b border-white/5">
                      Mata Kuliah Aktif
                    </div>
                    {subjects.filter(s => s.is_available !== false).map(s => {
                      const meta = getSubjectMeta(s.slug, { icon: s.icon, accent: s.accent, name: s.name });
                      const Icon = meta.icon;
                      return (
                        <Link
                          key={s.slug}
                          to={`/subject/${s.slug}`}
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs text-slate-200 hover:bg-white/10 transition-colors"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <Icon size={14} className={`${meta.color} shrink-0`} />
                            <span className="truncate">{s.name}</span>
                          </div>
                          <span className="text-[10px] font-mono text-slate-400 shrink-0">D3</span>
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
                  className={`flex items-center gap-1 px-3.5 py-1.5 rounded-full transition-all border ${
                    location.pathname.startsWith('/tools')
                      ? 'bg-violet-500/15 text-violet-200 border-violet-400/35 font-semibold shadow-sm shadow-violet-500/10'
                      : 'text-slate-300 hover:text-white hover:bg-white/[0.06] border-transparent'
                  }`}
                >
                  <Wrench size={13} />
                  <span>Tools & Sandbox</span>
                  <ChevronDown size={13} className={`transition-transform duration-200 ${toolsDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {toolsDropdownOpen && (
                  <div
                    className="absolute left-0 mt-3 w-64 rounded-2xl bg-slate-950/85 border border-white/15 shadow-2xl p-2 z-50 space-y-1 backdrop-blur-3xl animate-in fade-in duration-150"
                    onMouseLeave={() => setToolsDropdownOpen(false)}
                  >
                    <Link
                      to="/tools/php"
                      onClick={() => setToolsDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-slate-200 hover:bg-white/10 transition-colors"
                    >
                      <div className="w-7 h-7 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
                        <Code2 size={14} />
                      </div>
                      <div>
                        <div className="font-medium">PHP Training</div>
                        <div className="text-[10px] text-slate-400">Editor interaktif & runner</div>
                      </div>
                    </Link>

                    <Link
                      to="/tools/sql"
                      onClick={() => setToolsDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-slate-200 hover:bg-white/10 transition-colors"
                    >
                      <div className="w-7 h-7 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 shrink-0">
                        <Database size={14} />
                      </div>
                      <div>
                        <div className="font-medium">SQL Sandbox</div>
                        <div className="text-[10px] text-slate-400">Query runner & skema DB</div>
                      </div>
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Action Icons & Controls */}
          <div className="flex items-center gap-2.5">
            {/* Quick Search with Twinkling StarBorder */}
            <StarBorder
              as="button"
              type="button"
              onClick={onOpenCommand}
              color="#22d3ee"
              trailColor="#34d399"
              duration={4.5}
              radius={999}
              thickness={1}
              stars={1}
              glow={0.65}
              hover="lap"
              backgroundColor="rgba(15, 23, 42, 0.55)"
              textColor="#cbd5e1"
              className="px-3 py-1.5 text-xs cursor-pointer hover:text-white transition-colors"
            >
              <Search size={13} className="text-cyan-400" />
              <span className="hidden sm:inline">Cari materi</span>
              <kbd className="hidden sm:inline font-mono text-[9px] px-1.5 py-0.5 rounded bg-white/10 text-slate-300 border border-white/10">
                Ctrl+K
              </kbd>
            </StarBorder>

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
              <div className="flex items-center gap-2 pl-2 border-l border-white/10">
                <span className="hidden sm:inline text-xs font-medium text-slate-200 max-w-[100px] truncate">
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
              <GlareHover
                glareColor="#34d399"
                glareOpacity={0.35}
                borderRadius="9999px"
                borderColor="transparent"
              >
                <button
                  onClick={onOpenAuth}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white text-slate-950 text-xs font-semibold hover:opacity-95 transition-opacity"
                >
                  <UserIcon size={13} />
                  <span>Masuk</span>
                </button>
              </GlareHover>
            )}
          </div>
        </nav>
      </BorderGlow>
    </header>
  );
};
