import type { Subject, Material, Chapter, Question, AnswerItem, QuizEvaluationResult, User, ExamSection } from '../types';

const API_BASE = '/api';

export function getAuthToken(): string | null {
  return localStorage.getItem('studyhub_token');
}

export function setAuthToken(token: string | null) {
  if (token) {
    localStorage.setItem('studyhub_token', token);
  } else {
    localStorage.removeItem('studyhub_token');
  }
}

export function getStoredUser(): User | null {
  const data = localStorage.getItem('studyhub_user');
  if (!data) return null;
  try {
    return JSON.parse(data);
  } catch {
    return null;
  }
}

export function setStoredUser(user: User | null) {
  if (user) {
    localStorage.setItem('studyhub_user', JSON.stringify(user));
  } else {
    localStorage.removeItem('studyhub_user');
  }
}

export async function fetchSubjects(): Promise<Subject[]> {
  const res = await fetch(`${API_BASE}/subjects`);
  const data = await res.json();
  return data.subjects || [];
}

export async function fetchMaterials(subject: string): Promise<Material[]> {
  const res = await fetch(`${API_BASE}/materials/${subject}`);
  const data = await res.json();
  return data.materials || [];
}

export async function fetchExplanations(subject: string): Promise<Chapter[]> {
  const res = await fetch(`${API_BASE}/explanations/${subject}`);
  const data = await res.json();
  return data.chapters || [];
}

export async function fetchQuiz(subject: string, mode: 'exam' | 'practice', limit = 40): Promise<Question[]> {
  const res = await fetch(`${API_BASE}/quiz/${subject}?mode=${mode}&limit=${limit}`);
  const data = await res.json();
  return data.questions || [];
}

export async function evaluateQuiz(
  subject_slug: string,
  answers: AnswerItem[],
  mode: 'exam' | 'practice',
  time_spent_seconds: number,
  guest_name?: string
): Promise<QuizEvaluationResult> {
  const user = getStoredUser();
  const res = await fetch(`${API_BASE}/quiz/evaluate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      subject_slug,
      answers,
      mode,
      time_spent_seconds,
      user_id: user?.id,
      guest_name: user?.name || guest_name || 'Tamu Mahasiswa'
    })
  });
  return await res.json();
}

export async function executeSqlQuery(query: string): Promise<any> {
  const res = await fetch(`${API_BASE}/sql/execute`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query })
  });
  return await res.json();
}

export async function executePhpCode(code: string): Promise<{ success: boolean; output: string; error?: string; executionTimeMs: number }> {
  const res = await fetch(`${API_BASE}/php/execute`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code })
  });
  return await res.json();
}

export async function fetchSqlSchema(): Promise<any> {
  const res = await fetch(`${API_BASE}/sql/schema`);
  const data = await res.json();
  return data.schema;
}

export async function resetSqlSandbox(): Promise<any> {
  const res = await fetch(`${API_BASE}/sql/reset`, { method: 'POST' });
  return await res.json();
}

export async function fetchLeaderboard(subject?: string): Promise<any[]> {
  const url = subject ? `${API_BASE}/leaderboard?subject=${subject}` : `${API_BASE}/leaderboard`;
  const res = await fetch(url);
  const data = await res.json();
  return data.leaderboard || [];
}

export async function fetchUserProgress(): Promise<any> {
  const user = getStoredUser();
  const url = user?.id ? `${API_BASE}/user/progress?userId=${user.id}` : `${API_BASE}/user/progress`;
  const res = await fetch(url);
  return await res.json();
}

export async function uploadExplanationChapter(payload: {
  subject_slug: string;
  semester?: number;
  section?: ExamSection;
  chapter_order: number;
  topic_title: string;
  content: string;
}): Promise<{ success: boolean; message: string; chapter: Chapter }> {
  const token = getAuthToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json'
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}/admin/explanations/upload`, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload)
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Gagal mengunggah bab penjelasan.');
  }
  return data;
}

function getAdminHeaders(json = true): Record<string, string> {
  const token = getAuthToken();
  const headers: Record<string, string> = {};
  if (json) headers['Content-Type'] = 'application/json';
  if (token) headers['Authorization'] = `Bearer ${token}`;
  return headers;
}

export async function uploadLearningMaterial(payload: {
  subject_slug: string;
  title?: string;
  file: File;
}): Promise<{ success: boolean; message: string; material: Material }> {
  const formData = new FormData();
  formData.append('subject_slug', payload.subject_slug);
  if (payload.title && payload.title.trim()) {
    formData.append('title', payload.title.trim());
  }
  formData.append('file', payload.file);

  const res = await fetch(`${API_BASE}/admin/materials/upload`, {
    method: 'POST',
    headers: getAdminHeaders(false),
    body: formData
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Gagal mengunggah berkas materi.');
  }
  return data;
}

export async function deleteLearningMaterial(id: string): Promise<{ success: boolean; message: string }> {
  const res = await fetch(`${API_BASE}/admin/materials/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: getAdminHeaders(false)
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Gagal menghapus berkas materi.');
  }
  return data;
}

export interface SubjectMutationPayload {
  name: string;
  slug?: string;
  code?: string;
  description: string;
  semester: number;
  section: ExamSection;
  icon: string;
  accent: string;
  is_available: boolean;
  status_badge?: string;
  order_index?: number;
}

export async function createSubject(payload: SubjectMutationPayload): Promise<{ success: boolean; message: string; subject: Subject }> {
  const res = await fetch(`${API_BASE}/admin/subjects`, {
    method: 'POST',
    headers: getAdminHeaders(true),
    body: JSON.stringify(payload)
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Gagal menambahkan mata kuliah.');
  }
  return data;
}

export async function updateSubject(id: string, payload: Partial<SubjectMutationPayload>): Promise<{ success: boolean; message: string; subject: Subject }> {
  const res = await fetch(`${API_BASE}/admin/subjects/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: getAdminHeaders(true),
    body: JSON.stringify(payload)
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Gagal memperbarui mata kuliah.');
  }
  return data;
}

export async function deleteSubject(id: string): Promise<{ success: boolean; message: string }> {
  const res = await fetch(`${API_BASE}/admin/subjects/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: getAdminHeaders(false)
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Gagal menghapus mata kuliah.');
  }
  return data;
}
