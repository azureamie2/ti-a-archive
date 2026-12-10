import { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { CommandMenu } from './components/CommandMenu';
import { AuthModal } from './components/AuthModal';
import { MikuStateCard } from './components/MikuUI';
import { MikuPageBackdrop } from './components/MikuPageBackdrop';
import { HomePage } from './pages/HomePage';
import { fetchSubjects, getStoredUser } from './lib/api';
import { useTheme } from './lib/theme';
import type { Subject, User } from './types';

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
  <div className="py-12 max-w-xl mx-auto">
    <MikuStateCard
      kind="loading"
      title="Memuat halaman..."
      description="Menyiapkan materi dan komponen belajar."
    />
  </div>
);

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [subjectsLoading, setSubjectsLoading] = useState(true);
  const [subjectsError, setSubjectsError] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(() => getStoredUser());
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isCommandOpen, setIsCommandOpen] = useState(false);

  const loadSubjects = useCallback(async () => {
    setSubjectsLoading(true);
    setSubjectsError(null);
    try {
      const data = await fetchSubjects();
      setSubjects(data);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal memuat daftar mata kuliah.';
      setSubjectsError(msg);
    } finally {
      setSubjectsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSubjects();
  }, [loadSubjects]);

  // Global Ctrl+K / Cmd+K opens or toggles the quick search palette
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  return (
    <BrowserRouter>
      <div className="relative min-h-screen bg-miku-bg text-miku-text flex flex-col font-sans">
        <MikuPageBackdrop />

        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:px-4 focus:py-2.5 focus:rounded-xl focus:bg-miku-primary focus:text-miku-on-primary focus:text-sm focus:font-semibold"
        >
          Loncat ke konten utama
        </a>

        <Navbar
          user={user}
          theme={theme}
          onToggleTheme={toggleTheme}
          onOpenAuth={() => setIsAuthOpen(true)}
          onOpenCommand={() => setIsCommandOpen(true)}
          subjects={subjects}
          onUserLogout={() => setUser(null)}
        />

        <main
          id="main-content"
          className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-28 md:pb-16"
        >
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              <Route
                path="/"
                element={
                  <HomePage
                    subjects={subjects}
                    loading={subjectsLoading}
                    error={subjectsError}
                    onRetry={loadSubjects}
                    user={user}
                    onSubjectsChange={loadSubjects}
                  />
                }
              />
              <Route
                path="/subject/:slug"
                element={
                  <SubjectPage
                    subjects={subjects}
                    subjectsLoading={subjectsLoading}
                    user={user}
                    onSubjectsChange={loadSubjects}
                  />
                }
              />
              <Route
                path="/admin"
                element={
                  <AdminPage
                    subjects={subjects}
                    user={user}
                    onOpenAuth={() => setIsAuthOpen(true)}
                  />
                }
              />
              <Route path="/tools/php" element={<ToolPage tool="php" />} />
              <Route path="/tools/sql" element={<ToolPage tool="sql" />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </main>

        <footer className="relative z-10 border-t border-miku-border bg-miku-solid py-6 pb-24 md:pb-6 text-xs text-miku-muted">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm font-bold">
                <span className="text-miku-primary">Study</span>
                <span className="text-miku-text -ml-2">Hub TI</span>
                <span className="text-xs font-mono font-medium px-2 py-0.5 rounded-full bg-miku-chip text-miku-muted">
                  D3 TI
                </span>
              </div>
              <p className="text-xs text-miku-muted">
                Portal pembelajaran, ringkasan bab, latihan CBT, dan sandbox praktikum Semester 1 sampai 4.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs">
              <Link
                to="/tools/php"
                className="min-h-[44px] inline-flex items-center px-2 text-miku-muted hover:text-miku-primary transition-colors"
              >
                PHP Training
              </Link>
              <Link
                to="/tools/sql"
                className="min-h-[44px] inline-flex items-center px-2 text-miku-muted hover:text-miku-primary transition-colors"
              >
                SQL Sandbox
              </Link>
              {user ? (
                <span className="px-2 text-miku-text font-medium">Masuk sebagai {user.name}</span>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsAuthOpen(true)}
                  className="min-h-[44px] inline-flex items-center px-2 text-miku-primary font-semibold hover:underline"
                >
                  Masuk Akun
                </button>
              )}
            </div>
          </div>
        </footer>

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
