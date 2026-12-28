import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  Plus,
  Trash2,
  Edit3,
  RotateCcw,
  Download,
  Check,
  AlertCircle,
  Users,
  HelpCircle,
  Flag,
  Search,
  X,
  LogOut
} from 'lucide-react';
import type { Subject, User } from '../types';
import { getAuthToken } from '../lib/api';
import { MikuSegmentedControl } from '../components/MikuUI';
import { AdminReportsTab, type AdminQuestionReport } from '../components/AdminReportsTab';

interface AdminPageProps {
  subjects: Subject[];
  user?: User | null;
  onOpenAuth?: () => void;
}

export const AdminPage: React.FC<AdminPageProps> = ({ subjects, user, onOpenAuth }) => {
  if (
    typeof window !== 'undefined' &&
    localStorage.getItem('studyhub_admin_key') === 'studyhub-admin-secret-2026'
  ) {
    localStorage.removeItem('studyhub_admin_key');
  }

  const [adminKey, setAdminKey] = useState(
    typeof window !== 'undefined' &&
      localStorage.getItem('studyhub_admin_key') &&
      localStorage.getItem('studyhub_admin_key') !== 'studyhub-admin-secret-2026'
      ? localStorage.getItem('studyhub_admin_key')!
      : ''
  );
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'questions' | 'reports' | 'users'>('questions');

  const [reports, setReports] = useState<AdminQuestionReport[]>([]);
  const [reportsLoading, setReportsLoading] = useState(false);
  const [reportsError, setReportsError] = useState<string | null>(null);
  const [deletingReportId, setDeletingReportId] = useState<string | null>(null);

  const [questions, setQuestions] = useState<any[]>([]);
  const [selectedSubject, setSelectedSubject] = useState<string>('alpro');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [subtopic, setSubtopic] = useState('');
  const [questionText, setQuestionText] = useState('');
  const [codeSnippet, setCodeSnippet] = useState('');
  const [options, setOptions] = useState<string[]>(['', '', '', '']);
  const [correctIndex, setCorrectIndex] = useState(0);
  const [explanation, setExplanation] = useState('');
  const [points, setPoints] = useState(10);

  const [users, setUsers] = useState<any[]>([]);
  const [userSearch, setUserSearch] = useState('');
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [userNimOrEmail, setUserNimOrEmail] = useState('');
  const [userName, setUserName] = useState('');
  const [userRole, setUserRole] = useState<'student' | 'admin'>('student');
  const [userPassword, setUserPassword] = useState('');

  useEffect(() => {
    if (!isUserModalOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsUserModalOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isUserModalOpen]);

  const getAdminHeaders = (extra: Record<string, string> = {}) => {
    const headers: Record<string, string> = { ...extra };
    const token = getAuthToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
    if (adminKey) headers['x-admin-key'] = adminKey;
    return headers;
  };

  useEffect(() => {
    if (user?.role === 'admin' || (adminKey && adminKey.trim().length > 0)) {
      verifyKey();
    } else {
      setIsAuthenticated(false);
    }
  }, [user, selectedSubject, activeTab]);

  const handleAdminLogout = () => {
    localStorage.removeItem('studyhub_admin_key');
    setAdminKey('');
    setIsAuthenticated(false);
    setAuthError(null);
    setReports([]);
    setReportsError(null);
  };

  const loadReports = async () => {
    setReportsLoading(true);
    setReportsError(null);
    try {
      const rRes = await fetch('/api/admin/reports', {
        headers: getAdminHeaders()
      });
      const rData = await rRes.json().catch(() => ({}));
      if (!rRes.ok) {
        throw new Error(rData.error || 'Gagal memuat daftar laporan soal.');
      }
      setReports(Array.isArray(rData.reports) ? rData.reports : []);
    } catch (err) {
      setReportsError(
        err instanceof Error ? err.message : 'Gagal memuat daftar laporan soal.'
      );
    } finally {
      setReportsLoading(false);
    }
  };

  const verifyKey = async () => {
    setLoading(true);
    setAuthError(null);
    try {
      const qRes = await fetch(`/api/admin/questions?subject=${selectedSubject}`, {
        headers: getAdminHeaders()
      });

      if (qRes.ok) {
        const qData = await qRes.json();
        setQuestions(qData.questions || []);
        setIsAuthenticated(true);
        if (adminKey && adminKey.trim().length > 0) {
          localStorage.setItem('studyhub_admin_key', adminKey.trim());
        }

        void loadReports();

        if (activeTab === 'users') {
          const uRes = await fetch('/api/admin/users', {
            headers: getAdminHeaders()
          });
          if (uRes.ok) {
            const uData = await uRes.json();
            setUsers(uData.users || []);
          }
        }
      } else {
        const err = await qRes.json().catch(() => ({}));
        setIsAuthenticated(false);
        setAuthError(err.error || 'Akses ditolak: Kunci admin atau akun tidak valid.');
      }
    } catch {
      setIsAuthenticated(false);
      setAuthError('Gagal menghubungkan ke server.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    const payload = {
      subject_slug: selectedSubject,
      subtopic,
      question_text: questionText,
      code_snippet: codeSnippet.trim() ? codeSnippet : null,
      options,
      correct_index: correctIndex,
      explanation,
      points
    };

    try {
      const endpoint = editingId ? `/api/admin/questions/${editingId}` : '/api/admin/questions';
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(endpoint, {
        method,
        headers: getAdminHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(payload)
      });

      if (!res.ok) throw new Error('Gagal menyimpan soal.');

      setMessage({ text: 'Soal berhasil disimpan.', type: 'success' });
      resetQuestionForm();
      verifyKey();
    } catch (err) {
      setMessage({
        text: err instanceof Error ? err.message : 'Gagal menyimpan soal.',
        type: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteQuestion = async (id: string) => {
    if (!window.confirm('Apakah Anda yakin ingin menghapus butir soal ini?')) return;
    try {
      const res = await fetch(`/api/admin/questions/${id}`, {
        method: 'DELETE',
        headers: getAdminHeaders()
      });
      if (res.ok) {
        setMessage({ text: 'Soal berhasil dihapus.', type: 'success' });
        verifyKey();
      }
    } catch (err) {
      setMessage({
        text: err instanceof Error ? err.message : 'Gagal menghapus soal.',
        type: 'error'
      });
    }
  };

  const handleEditQuestion = (q: any) => {
    setEditingId(q.id);
    setSubtopic(q.subtopic);
    setQuestionText(q.question_text);
    setCodeSnippet(q.code_snippet || '');
    setOptions(q.options || ['', '', '', '']);
    setCorrectIndex(q.correct_index);
    setExplanation(q.explanation || '');
    setPoints(q.points || 10);
  };

  const handleEditReportedQuestion = (report: AdminQuestionReport) => {
    setSelectedSubject(report.subject_slug);
    setEditingId(report.question_id);
    setSubtopic(report.question_subtopic || '');
    setQuestionText(report.question_text || '');
    setCodeSnippet(report.code_snippet || '');
    setOptions(
      Array.isArray(report.options) && report.options.length > 0
        ? report.options
        : ['', '', '', '']
    );
    setCorrectIndex(typeof report.correct_index === 'number' ? report.correct_index : 0);
    setExplanation(report.explanation || '');
    setPoints(typeof report.points === 'number' ? report.points : 10);
    setMessage({
      text: 'Soal dari laporan dibuka di formulir edit. Simpan perubahan lalu tandai laporan selesai.',
      type: 'success'
    });
    setActiveTab('questions');
  };

  const handleDeleteReport = async (id: string) => {
    if (!window.confirm('Tandai laporan soal ini selesai dan hapus dari daftar?')) return;
    setDeletingReportId(id);
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/reports/${id}`, {
        method: 'DELETE',
        headers: getAdminHeaders()
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Gagal menghapus laporan soal.');
      }
      setReports(prev => prev.filter(r => r.id !== id));
      setMessage({ text: data.message || 'Laporan soal berhasil dihapus.', type: 'success' });
    } catch (err) {
      setMessage({
        text: err instanceof Error ? err.message : 'Gagal menghapus laporan soal.',
        type: 'error'
      });
    } finally {
      setDeletingReportId(null);
    }
  };

  const resetQuestionForm = () => {
    setEditingId(null);
    setSubtopic('');
    setQuestionText('');
    setCodeSnippet('');
    setOptions(['', '', '', '']);
    setCorrectIndex(0);
    setExplanation('');
    setPoints(10);
  };

  const handleOpenAddUser = () => {
    setEditingUserId(null);
    setUserNimOrEmail('');
    setUserName('');
    setUserRole('student');
    setUserPassword('');
    setIsUserModalOpen(true);
  };

  const handleOpenEditUser = (u: any) => {
    setEditingUserId(u.id);
    setUserNimOrEmail(u.nim_or_email);
    setUserName(u.name);
    setUserRole(u.role);
    setUserPassword('');
    setIsUserModalOpen(true);
  };

  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    const payload: Record<string, string> = {
      nim_or_email: userNimOrEmail,
      name: userName,
      role: userRole
    };
    if (userPassword.trim()) {
      payload.password = userPassword.trim();
    }

    try {
      const endpoint = editingUserId ? `/api/admin/users/${editingUserId}` : '/api/admin/users';
      const method = editingUserId ? 'PUT' : 'POST';

      const res = await fetch(endpoint, {
        method,
        headers: getAdminHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || 'Gagal menyimpan data pengguna.');

      setMessage({ text: data.message, type: 'success' });
      setIsUserModalOpen(false);
      verifyKey();
    } catch (err) {
      setMessage({
        text: err instanceof Error ? err.message : 'Gagal menyimpan pengguna.',
        type: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (id: string, name: string) => {
    if (!window.confirm(`Hapus akun pengguna "${name}" beserta seluruh riwayat pengerjaan kuisnya?`)) {
      return;
    }
    try {
      const res = await fetch(`/api/admin/users/${id}`, {
        method: 'DELETE',
        headers: getAdminHeaders()
      });
      const data = await res.json();
      if (res.ok) {
        setMessage({ text: data.message, type: 'success' });
        verifyKey();
      } else {
        throw new Error(data.error);
      }
    } catch (err) {
      setMessage({
        text: err instanceof Error ? err.message : 'Gagal menghapus pengguna.',
        type: 'error'
      });
    }
  };

  const handleSyncMaterials = async () => {
    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch('/api/admin/sync-materials', {
        method: 'POST',
        headers: getAdminHeaders()
      });
      const data = await res.json();
      if (res.ok) {
        setMessage({
          text: `Sinkronisasi selesai: ${data.syncedCount} berkas dipetakan ke server.`,
          type: 'success'
        });
      } else {
        throw new Error(data.error);
      }
    } catch (err) {
      setMessage({
        text: `Gagal sinkronisasi: ${err instanceof Error ? err.message : 'error'}`,
        type: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="max-w-md mx-auto py-8">
        <div className="rounded-lg bg-miku-solid p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-lg bg-miku-warning-bg text-miku-warning inline-flex items-center justify-center shrink-0">
              <ShieldAlert size={19} aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-lg font-bold text-miku-text">Autentikasi Administrator</h1>
              <p className="text-[13px] text-miku-muted">Pengelolaan bank soal dan pengguna</p>
            </div>
          </div>

          {user && user.role !== 'admin' ? (
            <div className="p-3.5 rounded-lg bg-miku-warning-bg text-sm text-miku-text space-y-1">
              <p className="font-semibold text-miku-warning">Akses terbatas akun mahasiswa</p>
              <p className="text-[13px] text-miku-muted leading-relaxed">
                Anda sedang masuk sebagai <strong className="text-miku-text">{user.name}</strong> ({user.nim_or_email}). Masuk dengan akun Administrator atau masukkan Admin Secret Key di bawah.
              </p>
            </div>
          ) : (
            <p className="text-sm text-miku-muted leading-relaxed">
              Masuk dengan akun Administrator atau masukkan Admin Secret Key untuk membuka panel pengelolaan StudyHub.
            </p>
          )}

          {authError && (
            <div
              role="alert"
              className="p-3.5 rounded-lg bg-miku-error-bg text-sm text-miku-error flex items-center gap-2"
            >
              <AlertCircle size={15} aria-hidden="true" className="shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          {!user && onOpenAuth && (
            <button
              type="button"
              onClick={onOpenAuth}
              className="miku-press w-full min-h-[44px] py-2.5 rounded-lg bg-miku-chip hover:bg-miku-elevated text-miku-text text-sm font-semibold"
            >
              Masuk dengan Akun Admin
            </button>
          )}

          <div className="relative flex py-1 items-center">
            <div className="flex-grow border-t border-miku-border" />
            <span className="flex-shrink mx-3 text-xs text-miku-muted">atau gunakan Secret Key</span>
            <div className="flex-grow border-t border-miku-border" />
          </div>

          <form
            onSubmit={e => {
              e.preventDefault();
              verifyKey();
            }}
            className="space-y-3"
          >
            <div>
              <label htmlFor="admin-secret-input" className="block text-[13px] font-semibold text-miku-text mb-1.5">
                Admin Secret Key
              </label>
              <input
                id="admin-secret-input"
                type="password"
                value={adminKey}
                onChange={e => setAdminKey(e.target.value)}
                placeholder="Masukkan kunci admin"
                className="w-full min-h-[44px] bg-miku-chip rounded-lg px-4 py-2.5 text-sm text-miku-text placeholder:text-miku-muted"
              />
            </div>

            <button
              type="submit"
              disabled={loading || !adminKey.trim()}
              className="miku-press w-full min-h-[46px] py-2.5 rounded-lg bg-miku-primary text-miku-on-primary font-semibold text-sm hover:opacity-90 disabled:opacity-50"
            >
              {loading ? 'Memverifikasi...' : 'Buka Panel Admin'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const filteredUsers = users.filter(
    u =>
      u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.nim_or_email.toLowerCase().includes(userSearch.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <div className="rounded-lg bg-miku-solid p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-[13px] font-semibold text-miku-primary">Sesi Administrator Aktif</div>
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-miku-text">
            Panel Pengelolaan StudyHub TI
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleSyncMaterials}
            disabled={loading}
            className="miku-press min-h-[44px] inline-flex items-center gap-2 px-3.5 rounded-lg bg-miku-chip hover:bg-miku-elevated text-sm font-semibold text-miku-text"
          >
            <RotateCcw size={14} aria-hidden="true" className={loading ? 'animate-spin' : ''} />
            <span>Sinkronkan Berkas</span>
          </button>

          <a
            href={`/api/admin/backup?admin_key=${adminKey}`}
            className="miku-press min-h-[44px] inline-flex items-center gap-2 px-3.5 rounded-lg bg-miku-chip hover:bg-miku-elevated text-sm font-semibold text-miku-text"
          >
            <Download size={14} aria-hidden="true" />
            <span>Ekspor Backup JSON</span>
          </a>

          <button
            type="button"
            onClick={handleAdminLogout}
            className="miku-press min-h-[44px] inline-flex items-center gap-2 px-3.5 rounded-lg bg-miku-error-bg text-miku-error text-sm font-semibold hover:opacity-90"
          >
            <LogOut size={14} aria-hidden="true" />
            <span>Keluar Admin</span>
          </button>
        </div>
      </div>

      {message && (
        <div
          role={message.type === 'error' ? 'alert' : 'status'}
          className={`p-4 rounded-lg text-sm flex items-center gap-2.5 ${
            message.type === 'success'
              ? 'bg-miku-mint-bg text-miku-mint'
              : 'bg-miku-error-bg text-miku-error'
          }`}
        >
          {message.type === 'success' ? (
            <Check size={16} aria-hidden="true" />
          ) : (
            <AlertCircle size={16} aria-hidden="true" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      <MikuSegmentedControl
        ariaLabel="Pilih bagian panel admin"
        value={activeTab}
        onChange={setActiveTab}
        options={[
          { value: 'questions', label: 'Kelola Bank Soal CBT', shortLabel: 'Bank Soal', icon: <HelpCircle size={15} /> },
          {
            value: 'reports',
            label: 'Laporan Soal',
            shortLabel: 'Laporan',
            badge: reports.length > 0 ? reports.length : undefined,
            icon: <Flag size={15} />
          },
          { value: 'users', label: 'Data Pengguna', shortLabel: 'Pengguna', icon: <Users size={15} /> }
        ]}
      />

      {activeTab === 'reports' && (
        <AdminReportsTab
          reports={reports}
          subjects={subjects}
          loading={reportsLoading}
          error={reportsError}
          deletingId={deletingReportId}
          onReload={loadReports}
          onDeleteReport={handleDeleteReport}
          onEditQuestion={handleEditReportedQuestion}
        />
      )}

      {activeTab === 'questions' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-6 rounded-lg bg-miku-solid p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-miku-border pb-3">
              <h2 className="text-base font-bold text-miku-text flex items-center gap-2">
                <Plus size={16} aria-hidden="true" className="text-miku-primary" />
                <span>{editingId ? 'Edit Butir Soal' : 'Tambah Soal Baru'}</span>
              </h2>
              {editingId && (
                <button
                  type="button"
                  onClick={resetQuestionForm}
                  className="miku-press min-h-[44px] px-3.5 rounded-lg text-sm font-semibold text-miku-muted hover:text-miku-text hover:bg-miku-chip"
                >
                  Batal Edit
                </button>
              )}
            </div>

            <form onSubmit={handleSaveQuestion} className="space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="admin-q-subject" className="block text-[13px] font-semibold text-miku-text mb-1.5">
                    Mata kuliah
                  </label>
                  <select
                    id="admin-q-subject"
                    value={selectedSubject}
                    onChange={e => setSelectedSubject(e.target.value)}
                    className="w-full min-h-[44px] bg-miku-chip rounded-lg px-3 py-2 text-miku-text"
                  >
                    {subjects.map(s => (
                      <option key={s.slug} value={s.slug}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="admin-q-subtopic" className="block text-[13px] font-semibold text-miku-text mb-1.5">
                    Subtopik / Bab modul
                  </label>
                  <input
                    id="admin-q-subtopic"
                    type="text"
                    required
                    value={subtopic}
                    onChange={e => setSubtopic(e.target.value)}
                    placeholder="Modul II: Array Homogen"
                    className="w-full min-h-[44px] bg-miku-chip rounded-lg px-3 py-2 text-miku-text placeholder:text-miku-muted"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="admin-q-text" className="block text-[13px] font-semibold text-miku-text mb-1.5">
                  Teks pertanyaan
                </label>
                <textarea
                  id="admin-q-text"
                  required
                  rows={3}
                  value={questionText}
                  onChange={e => setQuestionText(e.target.value)}
                  placeholder="Tuliskan butir soal di sini..."
                  className="w-full bg-miku-chip rounded-lg p-3 text-miku-text placeholder:text-miku-muted resize-none"
                />
              </div>

              <div>
                <label htmlFor="admin-q-code" className="block text-[13px] font-semibold text-miku-text mb-1.5">
                  Cuplikan kode (opsional)
                </label>
                <textarea
                  id="admin-q-code"
                  rows={3}
                  value={codeSnippet}
                  onChange={e => setCodeSnippet(e.target.value)}
                  placeholder="<?php echo 'Hello World'; ?>"
                  className="w-full bg-[#16171C] rounded-lg p-3 font-mono text-[13px] text-[#E2E4E9] placeholder:text-[#8E93A2] resize-none"
                />
              </div>

              <fieldset className="space-y-2.5">
                <legend className="block text-[13px] font-semibold text-miku-text mb-1">
                  Pilihan jawaban (pilih tombol radio untuk kunci benar)
                </legend>
                {options.map((opt, idx) => (
                  <div key={idx} className="flex items-center gap-2.5">
                    <input
                      type="radio"
                      name="correct_choice"
                      aria-label={`Tandai opsi ${String.fromCharCode(65 + idx)} sebagai benar`}
                      checked={correctIndex === idx}
                      onChange={() => setCorrectIndex(idx)}
                      className="w-5 h-5 accent-[var(--miku-primary)] shrink-0"
                    />
                    <span className="font-mono text-xs font-bold text-miku-primary w-4">
                      {String.fromCharCode(65 + idx)}.
                    </span>
                    <input
                      type="text"
                      required
                      aria-label={`Teks opsi ${String.fromCharCode(65 + idx)}`}
                      value={opt}
                      onChange={e => {
                        const updated = [...options];
                        updated[idx] = e.target.value;
                        setOptions(updated);
                      }}
                      placeholder={`Opsi ${String.fromCharCode(65 + idx)}`}
                      className="flex-1 min-h-[44px] bg-miku-chip rounded-lg px-3 py-2 text-miku-text"
                    />
                  </div>
                ))}
              </fieldset>

              <div>
                <label htmlFor="admin-q-explanation" className="block text-[13px] font-semibold text-miku-text mb-1.5">
                  Pembahasan konsep
                </label>
                <textarea
                  id="admin-q-explanation"
                  rows={2}
                  value={explanation}
                  onChange={e => setExplanation(e.target.value)}
                  placeholder="Jelaskan alasan jawaban yang benar..."
                  className="w-full bg-miku-chip rounded-lg p-3 text-miku-text placeholder:text-miku-muted resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="miku-press w-full min-h-[46px] py-2.5 rounded-lg bg-miku-primary text-miku-on-primary font-semibold text-sm hover:opacity-90 disabled:opacity-50"
              >
                {loading ? 'Menyimpan...' : editingId ? 'Perbarui Soal' : 'Tambahkan ke Bank Soal'}
              </button>
            </form>
          </div>

          <div className="lg:col-span-6 rounded-lg bg-miku-solid p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-miku-border pb-3">
              <h2 className="text-base font-bold text-miku-text tabular-nums">
                Daftar Soal ({questions.length})
              </h2>
              <span className="text-xs font-mono font-semibold text-miku-primary">
                {selectedSubject}
              </span>
            </div>

            {questions.length === 0 ? (
              <p className="py-10 text-center text-sm text-miku-muted">
                Belum ada butir soal pada mata kuliah ini.
              </p>
            ) : (
              <div className="space-y-2.5 max-h-[700px] overflow-y-auto pr-1">
                {questions.map((q, idx) => (
                  <div
                    key={q.id}
                    className="p-4 rounded-lg bg-miku-elevated space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="w-6 h-6 rounded-md bg-miku-chip flex items-center justify-center tabular-nums text-xs font-bold text-miku-muted shrink-0">
                          {idx + 1}
                        </span>
                        <span className="text-[13px] font-semibold text-miku-primary truncate">
                          {q.subtopic}
                        </span>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleEditQuestion(q)}
                          aria-label={`Edit soal ${idx + 1}`}
                          className="miku-press w-11 h-11 rounded-lg text-miku-muted hover:text-miku-text hover:bg-miku-chip inline-flex items-center justify-center"
                        >
                          <Edit3 size={15} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteQuestion(q.id)}
                          aria-label={`Hapus soal ${idx + 1}`}
                          className="miku-press w-11 h-11 rounded-lg text-miku-muted hover:text-miku-error hover:bg-miku-error-bg inline-flex items-center justify-center"
                        >
                          <Trash2 size={15} aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <p className="text-sm text-miku-text font-medium line-clamp-2">
                      {q.question_text}
                    </p>
                    <div className="text-[13px] text-miku-muted">
                      Kunci:{' '}
                      <span className="font-mono font-bold text-miku-primary">
                        {String.fromCharCode(65 + q.correct_index)}
                      </span>{' '}
                      ({q.options[q.correct_index]})
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'users' && (
        <div className="rounded-lg bg-miku-solid p-5 sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-miku-border">
            <div>
              <h2 className="text-base font-bold text-miku-text">Manajemen Pengguna</h2>
              <p className="text-[13px] text-miku-muted mt-0.5">
                Kelola hak akses peran, reset kata sandi, dan lihat aktivitas kuis peserta.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative flex-1 sm:w-64">
                <Search size={15} aria-hidden="true" className="absolute left-3.5 top-3.5 text-miku-muted" />
                <label htmlFor="admin-user-search" className="sr-only">
                  Cari pengguna berdasarkan nama atau NIM
                </label>
                <input
                  id="admin-user-search"
                  type="text"
                  placeholder="Cari nama atau NIM..."
                  value={userSearch}
                  onChange={e => setUserSearch(e.target.value)}
                  className="w-full min-h-[44px] bg-miku-chip rounded-lg pl-10 pr-3 py-2 text-sm text-miku-text placeholder:text-miku-muted"
                />
              </div>

              <button
                type="button"
                onClick={handleOpenAddUser}
                className="miku-press min-h-[44px] inline-flex items-center gap-1.5 px-4 rounded-lg bg-miku-primary text-miku-on-primary font-semibold text-sm hover:opacity-90 shrink-0"
              >
                <Plus size={15} aria-hidden="true" />
                <span>Tambah Pengguna</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead className="text-[13px] text-miku-muted border-b border-miku-border">
                <tr>
                  <th className="py-2.5 pr-4 font-medium">Nama</th>
                  <th className="py-2.5 px-4 font-medium">NIM / Email</th>
                  <th className="py-2.5 px-4 font-medium">Peran</th>
                  <th className="py-2.5 px-4 font-medium text-right">Kuis</th>
                  <th className="py-2.5 px-4 font-medium text-right">Rerata</th>
                  <th className="py-2.5 px-4 font-medium">Terdaftar</th>
                  <th className="py-2.5 pl-4 font-medium text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-miku-border">
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-miku-muted">
                      Tidak ada data pengguna yang cocok.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map(u => (
                    <tr key={u.id} className="hover:bg-miku-elevated/60 transition-colors">
                      <td className="py-3 pr-4 font-semibold text-miku-text">{u.name}</td>
                      <td className="py-3 px-4 font-mono text-[13px] text-miku-primary">
                        {u.nim_or_email}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-md text-xs font-semibold ${
                            u.role === 'admin'
                              ? 'bg-miku-warning-bg text-miku-warning'
                              : 'bg-miku-primary-container text-miku-on-primary-container'
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right tabular-nums text-miku-muted">
                        {u.quiz_count} kali
                      </td>
                      <td className="py-3 px-4 text-right tabular-nums font-semibold text-miku-text">
                        {u.avg_score}%
                      </td>
                      <td className="py-3 px-4 tabular-nums text-miku-muted text-[13px]">
                        {new Date(u.created_at).toLocaleDateString()}
                      </td>
                      <td className="py-3 pl-4 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleOpenEditUser(u)}
                            aria-label={`Edit akun ${u.name}`}
                            className="miku-press w-11 h-11 rounded-lg text-miku-muted hover:text-miku-text hover:bg-miku-chip inline-flex items-center justify-center"
                          >
                            <Edit3 size={15} aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteUser(u.id, u.name)}
                            aria-label={`Hapus akun ${u.name}`}
                            className="miku-press w-11 h-11 rounded-lg text-miku-muted hover:text-miku-error hover:bg-miku-error-bg inline-flex items-center justify-center"
                          >
                            <Trash2 size={15} aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {isUserModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="user-modal-title"
          onClick={() => setIsUserModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70"
        >
          <div
            onClick={e => e.stopPropagation()}
            className="w-full max-w-md bg-miku-solid rounded-lg shadow-xl overflow-hidden p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-miku-border pb-3">
              <h3 id="user-modal-title" className="font-bold text-miku-text text-base">
                {editingUserId ? 'Edit Akun Pengguna' : 'Tambah Pengguna Baru'}
              </h3>
              <button
                type="button"
                onClick={() => setIsUserModalOpen(false)}
                aria-label="Tutup form pengguna"
                className="miku-press w-11 h-11 rounded-lg text-miku-muted hover:text-miku-text hover:bg-miku-chip inline-flex items-center justify-center"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSaveUser} className="space-y-3.5 text-sm">
              <div>
                <label htmlFor="admin-u-name" className="block text-[13px] font-semibold text-miku-text mb-1.5">
                  Nama lengkap
                </label>
                <input
                  id="admin-u-name"
                  type="text"
                  required
                  value={userName}
                  onChange={e => setUserName(e.target.value)}
                  placeholder="Nama lengkap mahasiswa"
                  className="w-full min-h-[44px] bg-miku-chip rounded-lg px-3.5 py-2 text-miku-text placeholder:text-miku-muted"
                />
              </div>

              <div>
                <label htmlFor="admin-u-id" className="block text-[13px] font-semibold text-miku-text mb-1.5">
                  NIM atau email kampus
                </label>
                <input
                  id="admin-u-id"
                  type="text"
                  required
                  value={userNimOrEmail}
                  onChange={e => setUserNimOrEmail(e.target.value)}
                  placeholder="NIM atau email@student.ac.id"
                  className="w-full min-h-[44px] bg-miku-chip rounded-lg px-3.5 py-2 text-miku-text placeholder:text-miku-muted"
                />
              </div>

              <div>
                <label htmlFor="admin-u-role" className="block text-[13px] font-semibold text-miku-text mb-1.5">
                  Peran
                </label>
                <select
                  id="admin-u-role"
                  value={userRole}
                  onChange={e => setUserRole(e.target.value as 'student' | 'admin')}
                  className="w-full min-h-[44px] bg-miku-chip rounded-lg px-3.5 py-2 text-miku-text"
                >
                  <option value="student">Mahasiswa (student)</option>
                  <option value="admin">Administrator (admin)</option>
                </select>
              </div>

              <div>
                <label htmlFor="admin-u-pass" className="block text-[13px] font-semibold text-miku-text mb-1.5">
                  {editingUserId ? 'Kata sandi baru (opsional)' : 'Kata sandi'}
                </label>
                <input
                  id="admin-u-pass"
                  type="password"
                  required={!editingUserId}
                  value={userPassword}
                  onChange={e => setUserPassword(e.target.value)}
                  placeholder="Masukkan kata sandi"
                  className="w-full min-h-[44px] bg-miku-chip rounded-lg px-3.5 py-2 text-miku-text placeholder:text-miku-muted"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsUserModalOpen(false)}
                  className="miku-press min-h-[44px] px-4 rounded-lg bg-miku-chip hover:bg-miku-elevated text-miku-text text-sm font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="miku-press min-h-[44px] px-5 rounded-lg bg-miku-primary text-miku-on-primary font-semibold text-sm hover:opacity-90 disabled:opacity-50"
                >
                  {loading ? 'Menyimpan...' : 'Simpan Data'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
