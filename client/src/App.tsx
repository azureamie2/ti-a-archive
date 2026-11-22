import { useState, useEffect, lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { CommandMenu } from './components/CommandMenu';
import { AuthModal } from './components/AuthModal';
import { FlutedBackground } from './components/FlutedBackground';
import ClickSpark from './components/ClickSpark';
import GradualBlur from './components/GradualBlur';
import { HomePage } from './pages/HomePage';
import { fetchSubjects, getStoredUser } from './lib/api';
import type { Subject, User } from './types';

const AsciiBackground = lazy(() =>
  import('./components/AsciiBackground').then(m => ({ default: m.AsciiBackground }))
);
const SubjectPage = lazy(() =>
  import('./pages/SubjectPage').then(m => ({ default: m.SubjectPage }))
);
const AdminPage = lazy(() =>
  import('./pages/AdminPage').then(m => ({ default: m.AdminPage }))
);
const ToolPage = lazy(() =>
  import('./pages/ToolPage').then(m => ({ default: m.ToolPage }))
);

const RouteFallback = () => (
  <div className="py-24 flex items-center justify-center">
    <div className="w-6 h-6 rounded-full border-2 border-emerald-400/30 border-t-emerald-400 animate-spin" />
  </div>
);

export default function App() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [user, setUser] = useState<User | null>(() => getStoredUser());
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isCommandOpen, setIsCommandOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(() => (typeof window !== 'undefined' ? window.innerWidth < 768 : false));
  const [mountAscii, setMountAscii] = useState(false);

  const loadSubjects = async () => {
    try {
      const data = await fetchSubjects();
      setSubjects(data);
    } catch (err) {
      console.error('Failed to load subjects:', err);
    }
  };

  useEffect(() => {
    loadSubjects();

    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', checkMobile);

    // Mount heavy ASCII canvas right after the first paint so Hero & typewriter start instantaneously
    const rafId = requestAnimationFrame(() => setMountAscii(true));

    return () => {
      window.removeEventListener('resize', checkMobile);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <BrowserRouter>
      <ClickSpark
        sparkColor={['#34d399', '#22d3ee', '#e2e8f0']}
        sparkSize={9}
        sparkRadius={18}
        sparkCount={7}
        duration={360}
        shape="streak"
        glow={0.35}
        disabled={isMobile}
        className="min-h-screen text-slate-100 flex flex-col font-sans selection:bg-emerald-500/30 selection:text-white relative bg-[#04060c]"
      >
        {/* Dynamic Background: Lazy ASCII Art on Desktop, Smooth CSS Aurora on Mobile */}
        {!isMobile ? (
          mountAscii ? (
            <Suspense fallback={<div className="fixed inset-0 z-0 bg-[#04060c]" aria-hidden="true" />}>
              <AsciiBackground />
            </Suspense>
          ) : (
            <div className="fixed inset-0 z-0 bg-[#04060c]" aria-hidden="true" />
          )
        ) : (
          <FlutedBackground />
        )}

        {/* Progressive top optical blur as content scrolls beneath the floating navbar */}
        {!isMobile && (
          <GradualBlur
            position="top"
            target="page"
            height="5.25rem"
            strength={1.1}
            layers={6}
            opacity={0.9}
            tint="rgba(4, 6, 12, 0.35)"
            autoHide
            zIndex={40}
          />
        )}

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
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              <Route
                path="/"
                element={<HomePage subjects={subjects} user={user} onSubjectsChange={loadSubjects} />}
              />
              <Route
                path="/subject/:slug"
                element={<SubjectPage subjects={subjects} user={user} onSubjectsChange={loadSubjects} />}
              />
              <Route
                path="/admin"
                element={<AdminPage subjects={subjects} user={user} onOpenAuth={() => setIsAuthOpen(true)} />}
              />
              <Route path="/tools/php" element={<ToolPage tool="php" />} />
              <Route path="/tools/sql" element={<ToolPage tool="sql" />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </main>

        <footer className="relative z-10 border-t border-white/10 py-8 text-xs text-slate-400 bg-slate-950/60 backdrop-blur-md">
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
      </ClickSpark>
    </BrowserRouter>
  );
}
