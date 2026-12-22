import { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { CommandMenu } from './components/CommandMenu';
import { AuthModal } from './components/AuthModal';
import { MikuStateCard } from './components/MikuUI';
import { MikuPageBackdrop } from './components/MikuPageBackdrop';
import { HomePage } from './pages/HomePage';
import { fetchSubjects, getStoredUser, fetchCurrentUser, setStoredUser } from './lib/api';
import { useTheme } from './lib/theme';
import { useWallpaper } from './lib/wallpaper';
import type { Subject, User } from './types';

const GITHUB_REPO_URL = 'https://github.com/zuraruldev/web-study';

const SubjectPage = lazy(() =>
  import('./pages/SubjectPage').then(m => ({ default: m.SubjectPage }))
);
const AdminPage = lazy(() =>
  import('./pages/AdminPage').then(m => ({ default: m.AdminPage }))
);
const ToolPage = lazy(() =>
  import('./pages/ToolPage').then(m => ({ default: m.ToolPage }))
);
const LeaderboardPage = lazy(() =>
  import('./pages/LeaderboardPage').then(m => ({ default: m.LeaderboardPage }))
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

const SiteFooter: React.FC<{ user: User | null; onOpenAuth: () => void }> = ({ user, onOpenAuth }) => {
  const { pathname } = useLocation();
  const isHome = pathname === '/' || pathname === '';

  if (!isHome) {
    return (
      <footer className="relative z-10 bg-miku-solid py-5 text-sm text-miku-muted">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="font-bold text-miku-text">StudyHub TI</span>
            <span className="text-[13px] text-miku-muted">D3 Teknik Informatika</span>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-sm">
            <Link to="/tools/php" className="min-h-[44px] inline-flex items-center hover:text-miku-primary transition-colors">
              PHP Training
            </Link>
            <Link to="/tools/sql" className="min-h-[44px] inline-flex items-center hover:text-miku-primary transition-colors">
              SQL Sandbox
            </Link>
            <Link to="/leaderboard" className="min-h-[44px] inline-flex items-center hover:text-miku-primary transition-colors">
              Peringkat
            </Link>
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] inline-flex items-center gap-1.5 hover:text-miku-primary transition-colors"
            >
              <span>GitHub</span>
              <ExternalLink size={13} aria-hidden="true" />
            </a>
            {user ? (
              <span className="text-miku-text font-medium">{user.name}</span>
            ) : (
              <button
                type="button"
                onClick={onOpenAuth}
                className="min-h-[44px] inline-flex items-center text-miku-primary font-semibold hover:underline"
              >
                Masuk Akun
              </button>
            )}
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className="relative z-10 bg-miku-solid text-miku-text mt-20 pt-14 pb-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-14 sm:gap-20">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 text-base leading-relaxed">
          <div className="space-y-2.5">
            <div className="font-semibold text-miku-text">Praktikum</div>
            <ul className="space-y-1 text-miku-muted">
              <li>
                <Link
                  to="/tools/sql"
                  className="min-h-[44px] inline-flex items-center hover:text-miku-primary transition-colors"
                >
                  MariaDB SQL Terminal
                </Link>
              </li>
              <li>
                <Link
                  to="/tools/php"
                  className="min-h-[44px] inline-flex items-center hover:text-miku-primary transition-colors"
                >
                  PHP 8.5 Code Runner
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <div className="font-semibold text-miku-text">Komunitas</div>
            <ul className="space-y-1 text-miku-muted">
              <li>
                <Link
                  to="/leaderboard"
                  className="min-h-[44px] inline-flex items-center hover:text-miku-primary transition-colors"
                >
                  Papan Peringkat
                </Link>
              </li>
              <li>
                <a
                  href={GITHUB_REPO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] inline-flex items-center gap-1.5 hover:text-miku-primary transition-colors"
                >
                  <span>Repositori GitHub</span>
                  <ExternalLink size={14} aria-hidden="true" />
                </a>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <div className="font-semibold text-miku-text">Akses Akun</div>
            <ul className="space-y-1.5 text-miku-muted">
              <li>
                {user ? (
                  <span className="min-h-[44px] inline-flex items-center text-miku-text font-medium">
                    Aktif: {user.name}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={onOpenAuth}
                    className="min-h-[44px] inline-flex items-center text-left text-miku-primary font-semibold hover:underline"
                  >
                    Masuk / Daftar Mahasiswa
                  </button>
                )}
              </li>
              <li>Prodi D3 Teknik Informatika</li>
              <li>Semester 1 sampai Semester 4</li>
            </ul>
          </div>
        </div>

        <div className="space-y-4">
          <svg
            viewBox="0 0 1000 156"
            className="w-full h-auto block select-none"
            aria-hidden="true"
            focusable="false"
          >
            <text
              x="0"
              y="132"
              fontFamily="'General Sans', system-ui, sans-serif"
              fontWeight="700"
              fontSize="152"
              letterSpacing="-5"
              fill="currentColor"
            >
              StudyHub{' '}
              <tspan fill="var(--miku-primary)">TI</tspan>
            </text>
          </svg>
          <p className="text-base text-miku-muted">
            Portal kuliah mandiri D3 Teknik Informatika: modul resmi, ringkasan bab, kuis CBT, dan terminal praktikum.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const { wallpaper, selectWallpaper, resetWallpaper } = useWallpaper();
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

  useEffect(() => {
    fetchCurrentUser()
      .then(fresh => {
        setUser(fresh || null);
      })
      .catch(() => {});
  }, []);

  const handlePointsEarned = useCallback((newTotalPoints: number) => {
    setUser(prev => {
      if (!prev) return prev;
      const updated = { ...prev, totalPoints: newTotalPoints };
      setStoredUser(updated);
      return updated;
    });
  }, []);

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
      <div className="relative min-h-[100svh] bg-miku-bg text-miku-text flex flex-col font-sans">
        <MikuPageBackdrop wallpaper={wallpaper} />

        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:px-4 focus:py-2.5 focus:rounded-lg focus:bg-miku-primary focus:text-miku-on-primary focus:text-sm focus:font-semibold"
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
          className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-16"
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
                    wallpaper={wallpaper}
                    onSelectWallpaper={selectWallpaper}
                    onResetWallpaper={resetWallpaper}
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
                    onOpenAuth={() => setIsAuthOpen(true)}
                    onPointsEarned={handlePointsEarned}
                  />
                }
              />
              <Route
                path="/leaderboard"
                element={
                  <LeaderboardPage
                    user={user}
                    onOpenAuth={() => setIsAuthOpen(true)}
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
              <Route
                path="/tools/php"
                element={
                  <ToolPage
                    tool="php"
                    user={user}
                    onOpenAuth={() => setIsAuthOpen(true)}
                    onPointsEarned={handlePointsEarned}
                  />
                }
              />
              <Route
                path="/tools/sql"
                element={
                  <ToolPage
                    tool="sql"
                    user={user}
                    onOpenAuth={() => setIsAuthOpen(true)}
                    onPointsEarned={handlePointsEarned}
                  />
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </main>

        <SiteFooter user={user} onOpenAuth={() => setIsAuthOpen(true)} />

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
