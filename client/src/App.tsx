import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { CommandMenu } from './components/CommandMenu';
import { AuthModal } from './components/AuthModal';
import { FlutedBackground } from './components/FlutedBackground';
import { AsciiBackground } from './components/AsciiBackground';
import { HomePage } from './pages/HomePage';
import { SubjectPage } from './pages/SubjectPage';
import { DashboardPage } from './pages/DashboardPage';
import { AdminPage } from './pages/AdminPage';
import { ToolPage } from './pages/ToolPage';
import { fetchSubjects, getStoredUser } from './lib/api';
import type { Subject, User } from './types';

export default function App() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isCommandOpen, setIsCommandOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(() => typeof window !== 'undefined' ? window.innerWidth < 768 : false);

  useEffect(() => {
    setUser(getStoredUser());
    loadSubjects();

    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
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
      <div className="min-h-screen text-slate-100 flex flex-col font-sans selection:bg-emerald-500/30 selection:text-white relative bg-[#04060c]">
        {/* Dynamic Background: ASCII Art on Desktop (8bf4086), Smooth CSS Aurora on Mobile */}
        {!isMobile ? <AsciiBackground /> : <FlutedBackground />}

        {/* Floating Frosted Pill Navbar */}
        <Navbar
          user={user}
          onOpenAuth={() => setIsAuthOpen(true)}
          onOpenCommand={() => setIsCommandOpen(true)}
          subjects={subjects}
          onUserLogout={() => setUser(null)}
        />

        {/* Main Content with top padding for floating navbar */}
        <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16">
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

        <footer className="relative z-10 border-t border-white/10 py-8 text-xs text-slate-400 bg-slate-950/40 backdrop-blur-md">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-200">StudyHub TI</span>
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
                  className="text-slate-300 hover:underline"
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
