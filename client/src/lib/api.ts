import type {
  Subject,
  Material,
  Chapter,
  Question,
  AnswerItem,
  QuizEvaluationResult,
  User,
  ExamSection
} from '../types';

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

function getAuthHeaders(json = true): Record<string, string> {
  const token = getAuthToken();
  const headers: Record<string, string> = {};
  if (json) headers['Content-Type'] = 'application/json';
  if (token) headers['Authorization'] = `Bearer ${token}`;
  return headers;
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

export interface AuthChallenge {
  challengeId: string;
  question: string;
  token: string;
  slotsRemainingThisHour: number;
  maxPerHour: number;
}

export async function fetchAuthChallenge(): Promise<AuthChallenge> {
  const res = await fetch(`${API_BASE}/auth/challenge`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Gagal memuat tantangan keamanan.');
  return data;
}

export async function fetchCurrentUser(): Promise<User | null> {
  const token = getAuthToken();
  if (!token) return null;
  const res = await fetch(`${API_BASE}/auth/me`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!res.ok) {
    setAuthToken(null);
    setStoredUser(null);
    return null;
  }
  const data = await res.json();
  if (data.user) {
    setStoredUser(data.user);
    return data.user;
  }
  return null;
}

export interface CbtHint {
  questionId: string;
  subtopic: string;
  conceptHint: string;
  eliminatedOptionIndex: number;
}

export async function fetchQuizHint(questionId: string): Promise<CbtHint> {
  const res = await fetch(`${API_BASE}/quiz/hint/${encodeURIComponent(questionId)}`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Gagal memuat petunjuk soal.');
  return data;
}

export interface QuestionReportResponse {
  success: boolean;
  message?: string;
  error?: string;
}

export async function reportQuizQuestion(
  questionId: string,
  reason: string
): Promise<QuestionReportResponse> {
  const res = await fetch(`${API_BASE}/quiz/report`, {
    method: 'POST',
    headers: getAuthHeaders(true),
    body: JSON.stringify({ questionId, reason })
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Gagal mengirim laporan soal.');
  return data;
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
    headers: getAuthHeaders(true),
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

export interface SqlStatementResult {
  success: boolean;
  statement?: string;
  isSelect?: boolean;
  columns?: string[];
  rows?: Record<string, unknown>[];
  count?: number;
  changes?: number;
  message?: string;
  error?: string;
  warning?: string;
}

export interface SqlTerminalHistoryItem {
  id: string;
  promptDb: string | null;
  command: string;
  success: boolean;
  activeDb: string | null;
  error?: string;
  warnings?: string[];
  elapsedMs?: number;
  results?: SqlStatementResult[];
}

export interface SqlExecuteResponse {
  success: boolean;
  cleared?: boolean;
  promptDb?: string | null;
  activeDb: string | null;
  error?: string;
  warnings?: string[];
  elapsedMs?: number;
  isSelect?: boolean;
  columns?: string[];
  rows?: Record<string, unknown>[];
  count?: number;
  changes?: number;
  message?: string;
  results?: SqlStatementResult[];
  viewCreated?: string;
  pointsAwarded?: number;
  totalPoints?: number;
}

export async function executeSqlQuery(query: string, sessionId?: string): Promise<SqlExecuteResponse> {
  const res = await fetch(`${API_BASE}/sql/execute`, {
    method: 'POST',
    headers: getAuthHeaders(true),
    body: JSON.stringify({ query, sessionId })
  });
  return await res.json();
}

export interface PhpExecuteResponse {
  success: boolean;
  output: string;
  error?: string;
  executionTimeMs: number;
  pointsAwarded?: number;
  totalPoints?: number;
}

export async function executePhpCode(
  code: string,
  meta?: { topicId?: string; topicTitle?: string }
): Promise<PhpExecuteResponse> {
  const res = await fetch(`${API_BASE}/php/execute`, {
    method: 'POST',
    headers: getAuthHeaders(true),
    body: JSON.stringify({
      code,
      topicId: meta?.topicId,
      topicTitle: meta?.topicTitle
    })
  });
  return await res.json();
}

export interface SqlSchemaDatabase {
  name: string;
  description: string;
  isPrimaryExamDb?: boolean;
}

export interface SqlSchemaColumn {
  name: string;
  type: string;
  pk: number;
  fk?: boolean;
  notnull: number;
}

export interface SqlSchemaTableInfo {
  type: 'table' | 'view';
  count: number;
  columns: SqlSchemaColumn[];
  sampleRows?: Record<string, unknown>[];
  viewSql?: string;
}

export interface SqlSchemaResponse {
  activeDb: string | null;
  inspectedDb: string;
  databases: SqlSchemaDatabase[];
  relationships?: { from: string; to: string; note: string }[];
  schema: Record<string, SqlSchemaTableInfo>;
  solvedIds?: number[];
  terminalHistory?: SqlTerminalHistoryItem[];
}

export async function fetchSqlSchema(sessionId: string, db?: string): Promise<SqlSchemaResponse> {
  const params = new URLSearchParams({ sessionId });
  if (db) params.set('db', db);
  const res = await fetch(`${API_BASE}/sql/schema?${params.toString()}`, {
    headers: getAuthHeaders(false)
  });
  if (!res.ok) throw new Error('Gagal memuat skema database.');
  return await res.json();
}

export interface SqlExamQuestion {
  id: number;
  topic: string;
  difficulty: 'Dasar' | 'Menengah' | 'Lanjut' | 'Ujian Live';
  title: string;
  prompt: string;
  requiredColumns: string[];
  points?: number;
  verifyType?: 'query' | 'view';
  expectedViewName?: string;
  hint: string;
  hints?: string[];
  solutionSql: string;
  syntaxBreakdown: { clause: string; explanation: string }[];
  oralDefense: string;
}

export async function fetchSqlQuestions(): Promise<SqlExamQuestion[]> {
  const res = await fetch(`${API_BASE}/sql/questions`);
  if (!res.ok) throw new Error('Gagal memuat daftar 30 soal latihan SQL.');
  const data = await res.json();
  return data.questions || [];
}

export interface SqlCheckResponse {
  passed: boolean;
  error?: string;
  feedback?: string;
  activeDb?: string | null;
  pointsAwarded?: number;
  totalPoints?: number;
}

export async function checkSqlExamAnswer(
  questionId: number,
  query: string,
  sessionId: string,
  fromLiveSession = false
): Promise<SqlCheckResponse> {
  const res = await fetch(`${API_BASE}/sql/check`, {
    method: 'POST',
    headers: getAuthHeaders(true),
    body: JSON.stringify({ questionId, query, sessionId, fromLiveSession })
  });
  return await res.json();
}

export async function clearSqlTerminalHistory(): Promise<void> {
  if (!getAuthToken()) return;
  await fetch(`${API_BASE}/sql/terminal/clear`, {
    method: 'POST',
    headers: getAuthHeaders(false)
  });
}

export async function resetSqlSandbox(
  sessionId: string,
  keepActiveDb = false,
  onlyDb?: string
): Promise<{ success: boolean; activeDb: string | null; message: string }> {
  const res = await fetch(`${API_BASE}/sql/reset`, {
    method: 'POST',
    headers: getAuthHeaders(true),
    body: JSON.stringify({ sessionId, keepActiveDb, onlyDb })
  });
  return await res.json();
}

export interface UserProgressSummary {
  user: User;
  totalPoints: number;
  completedChapters: string[];
  completedSqlModules: string[];
  completedPhpTopics: string[];
  recentActivity: {
    source_type: string;
    source_key: string;
    label: string;
    points: number;
    created_at?: string;
  }[];
}

export async function fetchUserProgress(): Promise<UserProgressSummary | null> {
  if (!getAuthToken()) return null;
  const res = await fetch(`${API_BASE}/progress/me`, {
    headers: getAuthHeaders(false)
  });
  return res.ok ? await res.json() : null;
}

export async function markChapterComplete(
  chapterId: string
): Promise<{ success: boolean; pointsAdded: number; totalPoints: number }> {
  const res = await fetch(`${API_BASE}/progress/chapter`, {
    method: 'POST',
    headers: getAuthHeaders(true),
    body: JSON.stringify({ chapterId })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Gagal menyimpan progres bab.');
  return data;
}

export async function markSqlModuleComplete(
  moduleId: string,
  title: string
): Promise<{ success: boolean; pointsAdded: number; totalPoints: number }> {
  const res = await fetch(`${API_BASE}/progress/sql-module`, {
    method: 'POST',
    headers: getAuthHeaders(true),
    body: JSON.stringify({ moduleId, title })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Gagal menyimpan progres modul SQL.');
  return data;
}

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  name: string;
  totalPoints: number;
  isCurrentUser?: boolean;
  breakdown: {
    chapters: number;
    cbt: number;
    sql: number;
    php: number;
  };
}

export interface LeaderboardResponse {
  scope: string;
  totalParticipants: number;
  entries: LeaderboardEntry[];
  currentUserEntry?: LeaderboardEntry | null;
}

export async function fetchLeaderboard(scope = 'all'): Promise<LeaderboardResponse> {
  const res = await fetch(`${API_BASE}/leaderboard?scope=${encodeURIComponent(scope)}`, {
    headers: getAuthHeaders(false)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Gagal memuat papan peringkat.');
  return data;
}

export async function uploadExplanationChapter(payload: {
  subject_slug: string;
  semester?: number;
  section?: ExamSection;
  chapter_order: number;
  topic_title: string;
  content: string;
}): Promise<{ success: boolean; message: string; chapter: Chapter }> {
  const res = await fetch(`${API_BASE}/admin/explanations/upload`, {
    method: 'POST',
    headers: getAuthHeaders(true),
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Gagal mengunggah bab penjelasan.');
  return data;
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
    headers: getAuthHeaders(false),
    body: formData
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Gagal mengunggah berkas materi.');
  return data;
}

export async function deleteLearningMaterial(id: string): Promise<{ success: boolean; message: string }> {
  const res = await fetch(`${API_BASE}/admin/materials/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: getAuthHeaders(false)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Gagal menghapus berkas materi.');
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

export async function createSubject(
  payload: SubjectMutationPayload
): Promise<{ success: boolean; message: string; subject: Subject }> {
  const res = await fetch(`${API_BASE}/admin/subjects`, {
    method: 'POST',
    headers: getAuthHeaders(true),
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Gagal menambahkan mata kuliah.');
  return data;
}

export async function updateSubject(
  id: string,
  payload: Partial<SubjectMutationPayload>
): Promise<{ success: boolean; message: string; subject: Subject }> {
  const res = await fetch(`${API_BASE}/admin/subjects/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: getAuthHeaders(true),
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Gagal memperbarui mata kuliah.');
  return data;
}

export async function deleteSubject(id: string): Promise<{ success: boolean; message: string }> {
  const res = await fetch(`${API_BASE}/admin/subjects/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: getAuthHeaders(false)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Gagal menghapus mata kuliah.');
  return data;
}
