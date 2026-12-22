import React, { useState, useEffect, useCallback } from 'react';
import {
  X,
  Lock,
  Mail,
  User as UserIcon,
  AlertCircle,
  ShieldCheck,
  RefreshCw
} from 'lucide-react';
import {
  setAuthToken,
  setStoredUser,
  fetchAuthChallenge,
  type AuthChallenge
} from '../lib/api';
import { MikuSegmentedControl } from './MikuUI';
import type { User } from '../types';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (user: User) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [nimOrEmail, setNimOrEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [challenge, setChallenge] = useState<AuthChallenge | null>(null);
  const [challengeAnswer, setChallengeAnswer] = useState('');
  const [challengeLoading, setChallengeLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadChallenge = useCallback(async () => {
    setChallengeLoading(true);
    setChallengeAnswer('');
    try {
      const data = await fetchAuthChallenge();
      setChallenge(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat verifikasi keamanan.');
    } finally {
      setChallengeLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen && mode === 'register') {
      loadChallenge();
    }
  }, [isOpen, mode, loadChallenge]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
    const body =
      mode === 'login'
        ? { nim_or_email: nimOrEmail, password, website: honeypot }
        : {
            nim_or_email: nimOrEmail,
            name,
            password,
            website: honeypot,
            challengeToken: challenge?.token || '',
            challengeAnswer
          };

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      const data = await res.json();

      if (!res.ok) {
        if (mode === 'register') loadChallenge();
        throw new Error(data.error || 'Terjadi kesalahan saat memproses permintaan.');
      }

      setAuthToken(data.token);
      setStoredUser(data.user);
      setPassword('');
      setChallengeAnswer('');
      onSuccess(data.user);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghubungi server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 overflow-y-auto"
    >
      <div
        className="w-full max-w-md bg-miku-solid rounded-lg shadow-xl overflow-hidden my-auto"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 px-6 pt-6 pb-4">
          <div>
            <h3 id="auth-modal-title" className="text-lg font-bold text-miku-text">
              {mode === 'login' ? 'Masuk ke Akun Belajar' : 'Daftar Akun Baru'}
            </h3>
            <p className="text-[13px] text-miku-muted mt-1 leading-relaxed">
              Simpan tabel &amp; VIEW SQL Sandbox buatanmu, progres 30 soal, riwayat bab, dan poin Leaderboard lintas sesi.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup jendela akun"
            className="miku-press w-11 h-11 -mr-2 -mt-1 rounded-lg text-miku-muted hover:text-miku-text hover:bg-miku-chip inline-flex items-center justify-center shrink-0"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="px-6 pb-2">
          <MikuSegmentedControl
            ariaLabel="Pilih mode akun"
            value={mode}
            onChange={val => {
              setMode(val);
              setError(null);
            }}
            compact
            className="w-full"
            options={[
              { value: 'login', label: 'Masuk' },
              { value: 'register', label: 'Daftar Baru' }
            ]}
          />
        </div>

        <form onSubmit={handleSubmit} className="p-6 pt-4 space-y-4">
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: '-9999px',
              width: '1px',
              height: '1px',
              overflow: 'hidden'
            }}
          >
            <label htmlFor="auth-website-hp">Website</label>
            <input
              id="auth-website-hp"
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={e => setHoneypot(e.target.value)}
            />
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-3.5 rounded-lg bg-miku-error-bg text-miku-error text-[13px] leading-relaxed"
            >
              <AlertCircle size={16} aria-hidden="true" className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {mode === 'register' && (
            <div>
              <label htmlFor="auth-name" className="block text-[13px] font-semibold text-miku-text mb-1.5">
                Nama lengkap (tampil di Leaderboard)
              </label>
              <div className="relative">
                <UserIcon size={16} aria-hidden="true" className="absolute left-3.5 top-3.5 text-miku-muted" />
                <input
                  id="auth-name"
                  type="text"
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="Nama lengkap Anda"
                  className="w-full min-h-[44px] bg-miku-chip rounded-lg pl-10 pr-3.5 py-2.5 text-sm text-miku-text placeholder:text-miku-muted"
                />
              </div>
            </div>
          )}

          <div>
            <label htmlFor="auth-identifier" className="block text-[13px] font-semibold text-miku-text mb-1.5">
              NIM atau email kampus
            </label>
            <div className="relative">
              <Mail size={16} aria-hidden="true" className="absolute left-3.5 top-3.5 text-miku-muted" />
              <input
                id="auth-identifier"
                type="text"
                required
                value={nimOrEmail}
                onChange={e => setNimOrEmail(e.target.value)}
                placeholder="NIM atau email@student.ac.id"
                className="w-full min-h-[44px] bg-miku-chip rounded-lg pl-10 pr-3.5 py-2.5 text-sm text-miku-text placeholder:text-miku-muted"
              />
            </div>
          </div>

          <div>
            <label htmlFor="auth-password" className="block text-[13px] font-semibold text-miku-text mb-1.5">
              Kata sandi
            </label>
            <div className="relative">
              <Lock size={16} aria-hidden="true" className="absolute left-3.5 top-3.5 text-miku-muted" />
              <input
                id="auth-password"
                type="password"
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder={
                  mode === 'register' ? 'Min. 6 karakter (huruf + angka)' : 'Masukkan kata sandi'
                }
                className="w-full min-h-[44px] bg-miku-chip rounded-lg pl-10 pr-3.5 py-2.5 text-sm text-miku-text placeholder:text-miku-muted"
              />
            </div>
          </div>

          {mode === 'register' && (
            <div className="rounded-lg bg-miku-chip p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-[13px] font-semibold text-miku-primary">
                  <ShieldCheck size={15} aria-hidden="true" />
                  <span>Verifikasi Keamanan</span>
                </div>
                <button
                  type="button"
                  onClick={loadChallenge}
                  disabled={challengeLoading}
                  aria-label="Muat ulang angka verifikasi"
                  className="miku-press min-h-[44px] inline-flex items-center gap-1.5 px-3 rounded-md bg-miku-solid hover:bg-miku-elevated text-xs font-semibold text-miku-muted hover:text-miku-text"
                >
                  <RefreshCw
                    size={13}
                    aria-hidden="true"
                    className={challengeLoading ? 'animate-spin' : ''}
                  />
                  <span>Ganti</span>
                </button>
              </div>

              <div className="flex items-center gap-3">
                <div className="px-3.5 py-2.5 rounded-md bg-[#16171C] text-[#82D5C8] font-mono text-sm font-bold shrink-0">
                  {challenge ? `${challenge.question} = ?` : '...'}
                </div>
                <label htmlFor="auth-challenge-answer" className="sr-only">
                  Jawaban hitungan verifikasi keamanan
                </label>
                <input
                  id="auth-challenge-answer"
                  type="number"
                  inputMode="numeric"
                  required
                  value={challengeAnswer}
                  onChange={e => setChallengeAnswer(e.target.value)}
                  placeholder="Hasil angka"
                  className="w-full min-h-[44px] bg-miku-solid rounded-md px-3 py-2 text-sm font-mono text-miku-text placeholder:text-miku-muted"
                />
              </div>

              {challenge && (
                <div className="text-xs text-miku-muted">
                  Tersisa{' '}
                  <strong className="text-miku-text tabular-nums">
                    {challenge.slotsRemainingThisHour} / {challenge.maxPerHour}
                  </strong>{' '}
                  kuota akun baru pada jam ini.
                </div>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={
              loading ||
              (mode === 'register' && (!challenge || challenge.slotsRemainingThisHour === 0))
            }
            className="miku-press w-full min-h-[46px] mt-1 py-3 px-4 rounded-lg bg-miku-primary text-miku-on-primary font-semibold text-sm hover:opacity-90 disabled:opacity-50"
          >
            {loading ? 'Memproses...' : mode === 'login' ? 'Masuk ke Akun' : 'Buat Akun Belajar'}
          </button>

          <p className="text-xs text-center text-miku-muted pt-1">
            Seluruh modul, bacaan bab, dan latihan tetap bisa dibuka tanpa masuk akun.
          </p>
        </form>
      </div>
    </div>
  );
};
