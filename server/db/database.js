const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'studyhub.db');
const db = new Database(dbPath);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');
db.pragma('busy_timeout = 5000');

db.exec(`
  CREATE TABLE IF NOT EXISTS app_meta (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    nim_or_email TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT DEFAULT 'student',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS subjects (
    id TEXT PRIMARY KEY,
    slug TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    icon TEXT NOT NULL,
    accent TEXT NOT NULL,
    description TEXT NOT NULL,
    order_index INTEGER NOT NULL,
    semester INTEGER DEFAULT 1,
    section TEXT DEFAULT 'pre-uts',
    code TEXT DEFAULT '',
    is_available INTEGER DEFAULT 1,
    status_badge TEXT DEFAULT ''
  );

  CREATE TABLE IF NOT EXISTS explanations (
    id TEXT PRIMARY KEY,
    subject_slug TEXT NOT NULL,
    semester INTEGER DEFAULT 1,
    section TEXT DEFAULT 'pre-uts',
    topic_title TEXT NOT NULL,
    chapter_order INTEGER NOT NULL,
    content_markdown TEXT NOT NULL,
    FOREIGN KEY (subject_slug) REFERENCES subjects (slug) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS questions (
    id TEXT PRIMARY KEY,
    subject_slug TEXT NOT NULL,
    subtopic TEXT NOT NULL,
    question_text TEXT NOT NULL,
    code_snippet TEXT,
    options_json TEXT NOT NULL,
    correct_index INTEGER NOT NULL,
    explanation TEXT NOT NULL,
    points INTEGER DEFAULT 10,
    FOREIGN KEY (subject_slug) REFERENCES subjects (slug) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS quiz_sessions (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    guest_name TEXT,
    subject_slug TEXT NOT NULL,
    mode TEXT NOT NULL,
    score INTEGER NOT NULL,
    total_questions INTEGER NOT NULL,
    correct_count INTEGER NOT NULL,
    time_spent_seconds INTEGER NOT NULL,
    completed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (subject_slug) REFERENCES subjects (slug) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS materials (
    id TEXT PRIMARY KEY,
    subject_slug TEXT NOT NULL,
    title TEXT NOT NULL,
    filename TEXT NOT NULL,
    file_size TEXT NOT NULL,
    file_format TEXT NOT NULL,
    file_path TEXT NOT NULL,
    uploaded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (subject_slug) REFERENCES subjects (slug) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS user_sql_workspaces (
    user_id TEXT PRIMARY KEY,
    active_db TEXT,
    solved_ids_json TEXT NOT NULL DEFAULT '[]',
    drafts_json TEXT NOT NULL DEFAULT '{}',
    terminal_history_json TEXT NOT NULL DEFAULT '[]',
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS user_sql_mutations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT NOT NULL,
    db_name TEXT NOT NULL,
    statement TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_user_sql_mutations_lookup
    ON user_sql_mutations (user_id, db_name, id);

  CREATE TABLE IF NOT EXISTS user_points_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT NOT NULL,
    source_type TEXT NOT NULL,
    source_key TEXT NOT NULL,
    semester INTEGER NOT NULL DEFAULT 0,
    subject_slug TEXT DEFAULT '',
    points INTEGER NOT NULL,
    label TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (user_id, source_type, source_key),
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_user_points_user_sem
    ON user_points_log (user_id, semester);

  CREATE TABLE IF NOT EXISTS auth_registration_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ip_hash TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS question_reports (
    id TEXT PRIMARY KEY,
    question_id TEXT NOT NULL,
    subject_slug TEXT NOT NULL,
    reason TEXT NOT NULL,
    user_id TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (question_id) REFERENCES questions (id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE SET NULL
  );
`);

// Safe column migrations for subjects
try {
  const subjectCols = db.prepare('PRAGMA table_info(subjects)').all();
  const hasCol = (name) => subjectCols.some(c => c.name === name);
  if (!hasCol('semester')) {
    db.exec('ALTER TABLE subjects ADD COLUMN semester INTEGER DEFAULT 1');
  }
  if (!hasCol('section')) {
    db.exec("ALTER TABLE subjects ADD COLUMN section TEXT DEFAULT 'pre-uts'");
  }
  if (!hasCol('code')) {
    db.exec("ALTER TABLE subjects ADD COLUMN code TEXT DEFAULT ''");
  }
  if (!hasCol('is_available')) {
    db.exec('ALTER TABLE subjects ADD COLUMN is_available INTEGER DEFAULT 1');
  }
  if (!hasCol('status_badge')) {
    db.exec("ALTER TABLE subjects ADD COLUMN status_badge TEXT DEFAULT ''");
  }
} catch (err) {
  console.warn('Migration check warning for subjects:', err.message);
}

// Safe column migrations for explanations
try {
  const explanationCols = db.prepare('PRAGMA table_info(explanations)').all();
  const hasSemester = explanationCols.some(c => c.name === 'semester');
  const hasSection = explanationCols.some(c => c.name === 'section');
  if (!hasSemester) {
    db.exec('ALTER TABLE explanations ADD COLUMN semester INTEGER DEFAULT 1');
  }
  if (!hasSection) {
    db.exec("ALTER TABLE explanations ADD COLUMN section TEXT DEFAULT 'pre-uts'");
  }

  db.exec(`
    CREATE UNIQUE INDEX IF NOT EXISTS idx_explanations_unique_order 
    ON explanations (subject_slug, semester, section, chapter_order);
  `);
} catch (err) {
  console.warn('Migration check warning for explanations:', err.message);
}

// Safe column migration for user_sql_workspaces + cleanup of removed material_open points
try {
  const wsCols = db.prepare('PRAGMA table_info(user_sql_workspaces)').all();
  if (!wsCols.some(c => c.name === 'terminal_history_json')) {
    db.exec("ALTER TABLE user_sql_workspaces ADD COLUMN terminal_history_json TEXT NOT NULL DEFAULT '[]'");
  }
  db.prepare("DELETE FROM user_points_log WHERE source_type = 'material_open'").run();
} catch (err) {
  console.warn('Migration check warning for workspaces/points:', err.message);
}

module.exports = db;
