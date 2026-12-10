import React, { useState, useEffect } from 'react';
import { X, Lock, Mail, User as UserIcon, AlertCircle } from 'lucide-react';
import { setAuthToken, setStoredUser } from '../lib/api';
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
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
    const body =
      mode === 'login'
        ? { nim_or_email: nimOrEmail, password }
        : { nim_or_email: nimOrEmail, name, password };

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Terjadi kesalahan saat memproses permintaan.');
      }

      setAuthToken(data.token);
      setStoredUser(data.user);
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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70"
    >
      <div
        className="w-full max-w-md bg-miku-solid border border-miku-border-strong rounded-[28px] shadow-xl overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 px-6 pt-6 pb-4">
          <div>
            <h3 id="auth-modal-title" className="text-lg font-bold text-miku-text">
              {mode === 'login' ? 'Masuk ke Akun Belajar' : 'Daftar Akun Baru'}
            </h3>
            <p className="text-xs text-miku-muted mt-1">
              Simpan riwayat pengerjaan kuis CBT atau kelola materi sebagai admin.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup jendela akun"
            className="w-11 h-11 -mr-2 -mt-1 rounded-full text-miku-muted hover:text-miku-text hover:bg-miku-chip inline-flex items-center justify-center transition-colors shrink-0"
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
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-miku-error-bg border border-miku-error/40 text-miku-error text-xs"
            >
              <AlertCircle size={16} aria-hidden="true" className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {mode === 'register' && (
            <div>
              <label htmlFor="auth-name" className="block text-xs font-semibold text-miku-text mb-1.5">
                Nama lengkap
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
                  className="w-full min-h-[44px] bg-miku-chip border border-miku-border-strong rounded-2xl pl-10 pr-3.5 py-2.5 text-sm text-miku-text placeholder:text-miku-muted focus:border-miku-primary"
                />
              </div>
            </div>
          )}

          <div>
            <label htmlFor="auth-identifier" className="block text-xs font-semibold text-miku-text mb-1.5">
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
                className="w-full min-h-[44px] bg-miku-chip border border-miku-border-strong rounded-2xl pl-10 pr-3.5 py-2.5 text-sm text-miku-text placeholder:text-miku-muted focus:border-miku-primary"
              />
            </div>
          </div>

          <div>
            <label htmlFor="auth-password" className="block text-xs font-semibold text-miku-text mb-1.5">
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
                placeholder="Masukkan kata sandi"
                className="w-full min-h-[44px] bg-miku-chip border border-miku-border-strong rounded-2xl pl-10 pr-3.5 py-2.5 text-sm text-miku-text placeholder:text-miku-muted focus:border-miku-primary"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full min-h-[46px] mt-1 py-3 px-4 rounded-2xl bg-miku-primary text-miku-on-primary font-bold text-sm hover:opacity-90 disabled:opacity-50 transition-opacity"
          >
            {loading ? 'Memproses...' : mode === 'login' ? 'Masuk ke Akun' : 'Buat Akun Belajar'}
          </button>

          <p className="text-xs text-center text-miku-muted pt-1">
            Seluruh modul, bacaan bab, dan latihan CBT tetap bisa dibuka tanpa masuk akun.
          </p>
        </form>
      </div>
    </div>
  );
};
