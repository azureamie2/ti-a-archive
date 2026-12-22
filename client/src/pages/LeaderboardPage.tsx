import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronLeft,
  BookOpen,
  Award,
  Database,
  Code2,
  LogIn,
  Trophy
} from 'lucide-react';
import {
  fetchLeaderboard,
  fetchUserProgress,
  type LeaderboardResponse,
  type UserProgressSummary
} from '../lib/api';
import { MikuCard, MikuStateCard } from '../components/MikuUI';
import type { User } from '../types';

const SCOPES = [
  { value: 'all', label: 'Semua (Global)' },
  { value: '1', label: 'Semester 1' },
  { value: '2', label: 'Semester 2' },
  { value: '3', label: 'Semester 3' },
  { value: '4', label: 'Semester 4' },
  { value: 'tools', label: 'Tools (PHP & SQL)' }
];

const POINT_RULES = [
  {
    icon: BookOpen,
    title: 'Bab Materi (Smt 1-4)',
    points: '+25 poin / bab',
    desc: 'Klik "Tandai Bab Selesai" pada ringkasan materi mata kuliah mana pun.'
  },
  {
    icon: Award,
    title: 'Kuis CBT (Smt 1-4)',
    points: 'Hingga +100 / matkul',
    desc: 'Sesuai skor tertinggi (0-100%) per mata kuliah; otomatis naik jika skor membaik.'
  },
  {
    icon: Database,
    title: 'SQL Terminal & 30 Soal',
    points: '+15 s.d. +50 poin',
    desc: 'Dasar +20, Menengah +30, Lanjut +40, Ujian Live +50, Modul Sintaks +15, VIEW pertama +25.'
  },
  {
    icon: Code2,
    title: 'PHP Code Runner',
    points: '+20 poin / topik',
    desc: 'Jalankan kode PHP hingga sukses pada tiap topik latihan di PHP Training.'
  }
];

interface LeaderboardPageProps {
  user: User | null;
  onOpenAuth: () => void;
}

export const LeaderboardPage: React.FC<LeaderboardPageProps> = ({ user, onOpenAuth }) => {
  const [scope, setScope] = useState('all');
  const [board, setBoard] = useState<LeaderboardResponse | null>(null);
  const [progress, setProgress] = useState<UserProgressSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadBoard = useCallback(
    async (targetScope: string) => {
      setLoading(true);
      setError(null);
      try {
        const [boardRes, progressRes] = await Promise.all([
          fetchLeaderboard(targetScope),
          user ? fetchUserProgress() : Promise.resolve(null)
        ]);
        setBoard(boardRes);
        setProgress(progressRes);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Gagal memuat papan peringkat.');
      } finally {
        setLoading(false);
      }
    },
    [user]
  );

  useEffect(() => {
    loadBoard(scope);
  }, [scope, loadBoard]);

  const topThree = board?.entries.slice(0, 3) || [];

  return (
    <div className="space-y-6">
      <div className="rounded-lg bg-miku-solid p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/"
            className="miku-press min-h-[44px] inline-flex items-center gap-1.5 px-3.5 rounded-lg bg-miku-chip hover:bg-miku-elevated text-sm font-medium text-miku-text"
          >
            <ChevronLeft size={16} aria-hidden="true" className="text-miku-primary" />
            <span>Beranda</span>
          </Link>
          <span className="text-[13px] font-medium text-miku-muted">
            Papan Peringkat D3 Teknik Informatika
          </span>
        </div>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <h1 className="text-2xl sm:text-[28px] font-bold tracking-[-0.02em] text-miku-text leading-tight">
              Leaderboard &amp; Poin Belajar
            </h1>
            <p className="text-sm sm:text-[15px] text-miku-muted max-w-2xl leading-relaxed">
              Perolehan poin dari penyelesaian bab Semester 1 sampai 4, kuis CBT, PHP Training, dan 30 soal SQL Sandbox.
            </p>
          </div>

          {user ? (
            <div className="rounded-lg bg-miku-primary-container px-5 py-3 text-miku-on-primary-container shrink-0">
              <div className="text-[13px] font-medium opacity-85">Total poin ({user.name})</div>
              <div className="text-2xl font-bold tabular-nums mt-0.5">
                {progress?.totalPoints ?? user.totalPoints ?? 0} poin
              </div>
              {board?.currentUserEntry && (
                <div className="text-[13px] font-semibold mt-0.5 tabular-nums">
                  Peringkat #{board.currentUserEntry.rank} di kategori ini
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="miku-press min-h-[44px] self-start md:self-center inline-flex items-center gap-2 px-5 rounded-lg bg-miku-primary text-miku-on-primary text-sm font-semibold hover:opacity-90 shrink-0"
            >
              <LogIn size={16} aria-hidden="true" />
              <span>Masuk / Daftar untuk Dapat Poin</span>
            </button>
          )}
        </div>
      </div>

      <div
        className="flex flex-wrap gap-1.5"
        role="tablist"
        aria-label="Kategori papan peringkat"
      >
        {SCOPES.map(item => {
          const active = scope === item.value;
          return (
            <button
              key={item.value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setScope(item.value)}
              className={`miku-press min-h-[44px] px-4 rounded-lg text-sm font-semibold ${
                active
                  ? 'bg-miku-primary text-miku-on-primary'
                  : 'bg-miku-solid text-miku-muted hover:text-miku-text hover:bg-miku-elevated'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <MikuStateCard
          kind="loading"
          title="Memuat papan peringkat..."
          description="Menghitung perolehan poin mahasiswa pada kategori terpilih."
        />
      ) : error ? (
        <MikuStateCard
          kind="error"
          title="Gagal memuat peringkat"
          description={error}
          actionLabel="Coba Lagi"
          onAction={() => loadBoard(scope)}
        />
      ) : !board || board.entries.length === 0 ? (
        <MikuStateCard
          kind="empty"
          title="Belum ada peserta dengan poin di kategori ini"
          description="Masuk akun lalu selesaikan bab materi, kuis CBT, PHP Training, atau soal SQL untuk menempati peringkat #1."
          actionLabel={user ? undefined : 'Masuk / Daftar Sekarang'}
          onAction={user ? undefined : onOpenAuth}
        />
      ) : (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-stretch">
            {topThree.map(entry => (
              <MikuCard
                key={entry.userId}
                highlighted={entry.rank === 1 || entry.isCurrentUser}
                className="p-5 flex flex-col justify-between gap-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold tabular-nums px-2.5 py-1 rounded-md bg-miku-chip text-miku-primary">
                    Peringkat #{entry.rank}
                  </span>
                  {entry.isCurrentUser && (
                    <span className="text-[13px] font-semibold px-2.5 py-0.5 rounded-md bg-miku-primary-container text-miku-on-primary-container">
                      Kamu
                    </span>
                  )}
                </div>

                <div className="min-w-0">
                  <div className="text-base font-bold text-miku-text truncate">{entry.name}</div>
                  <div className="text-2xl font-bold text-miku-primary tabular-nums mt-0.5">
                    {entry.totalPoints} poin
                  </div>
                </div>

                <div className="flex flex-wrap gap-x-2.5 gap-y-1 text-[13px] tabular-nums text-miku-muted pt-1">
                  <span>Bab {entry.breakdown.chapters}</span>
                  <span>·</span>
                  <span>CBT {entry.breakdown.cbt}</span>
                  <span>·</span>
                  <span>SQL {entry.breakdown.sql}</span>
                  <span>·</span>
                  <span>PHP {entry.breakdown.php}</span>
                </div>
              </MikuCard>
            ))}
          </div>

          <MikuCard className="p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold text-miku-text">
                Daftar Peringkat ({board.totalParticipants} peserta aktif)
              </h2>
              <span className="text-[13px] text-miku-muted">
                Kategori: {SCOPES.find(item => item.value === scope)?.label}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead className="text-[13px] text-miku-muted border-b border-miku-border">
                  <tr>
                    <th className="py-2.5 pr-4 font-medium w-16">Rank</th>
                    <th className="py-2.5 pr-4 font-medium">Nama Mahasiswa</th>
                    <th className="py-2.5 px-4 font-medium text-right whitespace-nowrap">Materi &amp; CBT</th>
                    <th className="py-2.5 px-4 font-medium text-right whitespace-nowrap">SQL &amp; PHP</th>
                    <th className="py-2.5 pl-4 font-medium text-right whitespace-nowrap">Total Poin</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-miku-border">
                  {board.entries.map(entry => {
                    const studyPoints = entry.breakdown.chapters + entry.breakdown.cbt;
                    const labPoints = entry.breakdown.sql + entry.breakdown.php;
                    return (
                      <tr
                        key={entry.userId}
                        className={
                          entry.isCurrentUser
                            ? 'bg-miku-elevated font-semibold'
                            : 'hover:bg-miku-elevated/60 transition-colors'
                        }
                      >
                        <td className="py-3.5 pr-4 tabular-nums font-bold text-miku-primary">
                          #{entry.rank}
                        </td>
                        <td className="py-3.5 pr-4 text-miku-text">
                          <div className="flex items-center gap-2">
                            <span className="truncate max-w-[200px] sm:max-w-[300px]">
                              {entry.name}
                            </span>
                            {entry.isCurrentUser && (
                              <span className="text-[13px] font-semibold px-2 py-0.5 rounded-md bg-miku-primary text-miku-on-primary">
                                Kamu
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-right text-miku-muted tabular-nums">
                          {studyPoints}
                        </td>
                        <td className="py-3.5 px-4 text-right text-miku-muted tabular-nums">
                          {labPoints}
                        </td>
                        <td className="py-3.5 pl-4 text-right font-bold text-miku-primary tabular-nums">
                          {entry.totalPoints}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </MikuCard>
        </div>
      )}

      <section aria-labelledby="rules-heading" className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="rules-heading" className="text-base sm:text-lg font-bold text-miku-text">
            Cara Dapat Poin
          </h2>
          <span className="text-[13px] text-miku-muted">
            Setiap aktivitas dicatat satu kali agar adil
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-stretch">
          {POINT_RULES.map(rule => {
            const Icon = rule.icon;
            return (
              <div
                key={rule.title}
                className="rounded-lg bg-miku-solid p-4 flex flex-col justify-between gap-2.5"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm font-semibold text-miku-text">
                    <Icon size={15} aria-hidden="true" className="text-miku-primary shrink-0" />
                    <span>{rule.title}</span>
                  </div>
                  <p className="text-[13px] text-miku-muted leading-relaxed">{rule.desc}</p>
                </div>
                <span className="self-start text-[13px] tabular-nums font-semibold px-2.5 py-0.5 rounded-md bg-miku-primary-container text-miku-on-primary-container">
                  {rule.points}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {user && progress && (
        <MikuCard className="p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-miku-text flex items-center gap-2">
              <Trophy size={16} aria-hidden="true" className="text-miku-primary" />
              <span>Riwayat Poin Terbaru</span>
            </h2>
            <span className="text-sm tabular-nums text-miku-primary font-bold">
              {progress.totalPoints} pts
            </span>
          </div>

          {progress.recentActivity.length === 0 ? (
            <p className="text-sm text-miku-muted leading-relaxed">
              Belum ada poin tercatat. Mulai selesaikan bab materi Semester 1-4 atau kerjakan soal di SQL Sandbox dan PHP Training.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {progress.recentActivity.map((act, idx) => (
                <div
                  key={`${act.source_type}-${act.source_key}-${idx}`}
                  className="rounded-lg bg-miku-chip px-3.5 py-2.5 flex items-center justify-between gap-3 text-sm"
                >
                  <span className="text-miku-text truncate">{act.label}</span>
                  <span className="tabular-nums font-bold text-miku-mint shrink-0">
                    +{act.points}
                  </span>
                </div>
              ))}
            </div>
          )}
        </MikuCard>
      )}
    </div>
  );
};
