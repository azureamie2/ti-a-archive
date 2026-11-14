import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { CommandMenu } from './components/CommandMenu';
import { AuthModal } from './components/AuthModal';
import { FlutedBackground } from './components/FlutedBackground';
import { InkBleedCanvas } from './components/InkBleedCanvas';
import { HomePage } from './pages/HomePage';
import { SubjectPage } from './pages/SubjectPage';
import { DashboardPage } from './pages/DashboardPage';
import { AdminPage } from './pages/AdminPage';
import { ToolPage } from './pages/ToolPage';
import { fetchSubjects, getStoredUser } from './lib/api';
import { useTheme } from './lib/theme';
import type { Subject, User } from './types';

export default function App() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isCommandOpen, setIsCommandOpen] = useState(false);
  const { isDark, toggleTheme, flipTheme, inkOrigin, clearInkOrigin } = useTheme();

  useEffect(() => {
    setUser(getStoredUser());
    loadSubjects();
  }, []);

  const loadSubjects = async () => {
    try {
      const data = await fetchSubjects();
      setSubjects(data);
    } catch (err) {
      console.error('Failed to load subjects:', err);
    }
  };

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-[#030712] dark:bg-[#030712] light:bg-[#ffffff] text-slate-100 dark:text-slate-100 light:text-slate-900 flex flex-col font-sans transition-colors duration-300">
        {/* Ambient Fluted Glass Background */}
        <FlutedBackground />

        {/* Tactile Ink-Bleed Canvas Transition */}
        <InkBleedCanvas
          activePoint={inkOrigin}
          onThemeFlip={flipTheme}
          onAnimationEnd={clearInkOrigin}
        />

        {/* Floating Frosted Pill Navbar */}
        <Navbar
          user={user}
          onOpenAuth={() => setIsAuthOpen(true)}
          onOpenCommand={() => setIsCommandOpen(true)}
          subjects={subjects}
          onUserLogout={() => setUser(null)}
          isDark={isDark}
          onToggleTheme={toggleTheme}
        />

        {/* Main Content with top padding for floating navbar */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16">
          <Routes>
            <Route path="/" element={<HomePage subjects={subjects} />} />
            <Route path="/subject/:slug" element={<SubjectPage subjects={subjects} />} />
            <Route path="/dashboard" element={<DashboardPage user={user} onOpenAuth={() => setIsAuthOpen(true)} />} />
            <Route path="/admin" element={<AdminPage subjects={subjects} user={user} onOpenAuth={() => setIsAuthOpen(true)} />} />
            <Route path="/tools/php" element={<ToolPage tool="php" />} />
            <Route path="/tools/sql" element={<ToolPage tool="sql" />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        <footer className="border-t border-white/10 dark:border-white/10 light:border-slate-200 py-8 text-xs text-slate-400 dark:text-slate-400 light:text-slate-600 bg-black/20 dark:bg-black/20 light:bg-slate-50/50 backdrop-blur-md">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-200 dark:text-slate-200 light:text-slate-900">StudyHub TI</span>
              <span>•</span>
              <span>Portal Pembelajaran & Ujian Mandiri Mahasiswa Teknik Informatika</span>
            </div>
            <div className="flex items-center gap-4 font-mono text-[11px]">
              <span>Kurikulum Semester 1–4</span>
              {user ? (
                <span>Masuk sebagai {user.name}</span>
              ) : (
                <button
                  onClick={() => setIsAuthOpen(true)}
                  className="text-slate-300 dark:text-slate-300 light:text-slate-800 hover:underline"
                >
                  Masuk Akun
                </button>
              )}
            </div>
          </div>
        </footer>

        {/* Global Modal & Command Palette */}
        <CommandMenu
          isOpen={isCommandOpen}
          onClose={() => setIsCommandOpen(false)}
          subjects={subjects}
        />

        <AuthModal
          isOpen={isAuthOpen}
          onClose={() => setIsAuthOpen(false)}
          onSuccess={(loggedInUser) => {
            setUser(loggedInUser);
            setIsAuthOpen(false);
          }}
        />
      </div>
    </BrowserRouter>
  );
}
