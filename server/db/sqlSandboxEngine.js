const { DatabaseSync } = require('node:sqlite');
const appDb = require('./database');
const { SANDBOX_DATABASES, DATABASE_NAMES } = require('./sandboxDatabases');

const MAX_SESSIONS = 40;
const SESSION_TTL_MS = 30 * 60 * 1000;
const MAX_STATEMENTS_PER_RUN = 12;
const MAX_SAVED_MUTATIONS_PER_USER = 200;
const MAX_TERMINAL_HISTORY_ITEMS = 40;

const sessions = new Map();

function isMutatingSqlStatement(stmt) {
  return /^(CREATE|ALTER|DROP|INSERT|UPDATE|DELETE|REPLACE)\b/i.test(stmt.trim());
}

function ensureUserWorkspaceRow(userId) {
  if (!userId) return null;
  appDb
    .prepare(
      `INSERT OR IGNORE INTO user_sql_workspaces (user_id, active_db, solved_ids_json, drafts_json, terminal_history_json)
       VALUES (?, NULL, '[]', '{}', '[]')`
    )
    .run(userId);
  return appDb
    .prepare(
      'SELECT user_id, active_db, solved_ids_json, drafts_json, terminal_history_json, updated_at FROM user_sql_workspaces WHERE user_id = ?'
    )
    .get(userId);
}

function getUserSqlWorkspaceState(userId) {
  if (!userId) {
    return {
      isPersisted: false,
      activeDb: null,
      solvedIds: [],
      drafts: {},
      terminalHistory: [],
      savedMutationCount: 0
    };
  }
  const row = ensureUserWorkspaceRow(userId);
  let solvedIds = [];
  let drafts = {};
  let terminalHistory = [];
  try {
    const parsedSolved = JSON.parse(row?.solved_ids_json || '[]');
    if (Array.isArray(parsedSolved)) solvedIds = parsedSolved.filter(n => typeof n === 'number');
  } catch {
    solvedIds = [];
  }
  try {
    const parsedDrafts = JSON.parse(row?.drafts_json || '{}');
    if (parsedDrafts && typeof parsedDrafts === 'object') drafts = parsedDrafts;
  } catch {
    drafts = {};
  }
  try {
    const parsedHistory = JSON.parse(row?.terminal_history_json || '[]');
    if (Array.isArray(parsedHistory)) terminalHistory = parsedHistory;
  } catch {
    terminalHistory = [];
  }
  const mutationCount = appDb
    .prepare('SELECT COUNT(*) AS c FROM user_sql_mutations WHERE user_id = ?')
    .get(userId).c;

  return {
    isPersisted: true,
    activeDb: row?.active_db || null,
    solvedIds: [...new Set(solvedIds)].sort((a, b) => a - b),
    drafts,
    terminalHistory,
    savedMutationCount: Number(mutationCount) || 0
  };
}

function appendUserTerminalHistory(userId, entry) {
  if (!userId || !entry) return [];
  const ws = getUserSqlWorkspaceState(userId);
  // Keep each stored entry lean (cap rows preview per history item to 40 rows to keep SQLite small)
  const slimEntry = {
    id: entry.id || `th_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    promptDb: entry.promptDb ?? null,
    command: String(entry.command || '').slice(0, 4000),
    success: Boolean(entry.success),
    activeDb: entry.activeDb ?? null,
    error: entry.error || undefined,
    warnings: entry.warnings || undefined,
    elapsedMs: entry.elapsedMs ?? 0,
    results: Array.isArray(entry.results)
      ? entry.results.map(r => ({
          success: Boolean(r.success),
          statement: String(r.statement || '').slice(0, 1500),
          isSelect: Boolean(r.isSelect),
          columns: r.columns || [],
          rows: Array.isArray(r.rows) ? r.rows.slice(0, 40) : [],
          count: r.count ?? 0,
          changes: r.changes ?? 0,
          message: r.message,
          warning: r.warning,
          error: r.error
        }))
      : []
  };

  const next = [...ws.terminalHistory, slimEntry].slice(-MAX_TERMINAL_HISTORY_ITEMS);
  appDb
    .prepare('UPDATE user_sql_workspaces SET terminal_history_json = ?, updated_at = CURRENT_TIMESTAMP WHERE user_id = ?')
    .run(JSON.stringify(next), userId);
  return next;
}

function clearUserTerminalHistory(userId) {
  if (!userId) return;
  ensureUserWorkspaceRow(userId);
  appDb
    .prepare("UPDATE user_sql_workspaces SET terminal_history_json = '[]', updated_at = CURRENT_TIMESTAMP WHERE user_id = ?")
    .run(userId);
}

function saveUserSqlActiveDb(userId, activeDb) {
  if (!userId) return;
  ensureUserWorkspaceRow(userId);
  appDb
    .prepare('UPDATE user_sql_workspaces SET active_db = ?, updated_at = CURRENT_TIMESTAMP WHERE user_id = ?')
    .run(activeDb || null, userId);
}

function saveUserSqlProgress(userId, { solvedIds, drafts } = {}) {
  if (!userId) return getUserSqlWorkspaceState(null);
  const current = getUserSqlWorkspaceState(userId);
  const nextSolved = Array.isArray(solvedIds)
    ? [...new Set([...current.solvedIds, ...solvedIds.map(Number).filter(n => !Number.isNaN(n) && n >= 1 && n <= 30)])].sort((a, b) => a - b)
    : current.solvedIds;

  let nextDrafts = current.drafts;
  if (drafts && typeof drafts === 'object') {
    nextDrafts = { ...current.drafts };
    for (const [k, v] of Object.entries(drafts)) {
      const qNum = Number(k);
      if (!Number.isNaN(qNum) && qNum >= 1 && qNum <= 30 && typeof v === 'string') {
        nextDrafts[String(qNum)] = v.slice(0, 4000);
      }
    }
  }

  appDb
    .prepare(
      `UPDATE user_sql_workspaces
       SET solved_ids_json = ?, drafts_json = ?, updated_at = CURRENT_TIMESTAMP
       WHERE user_id = ?`
    )
    .run(JSON.stringify(nextSolved), JSON.stringify(nextDrafts), userId);

  return getUserSqlWorkspaceState(userId);
}

function recordUserSqlMutation(userId, dbName, stmt) {
  if (!userId || !dbName || !stmt) return;
  ensureUserWorkspaceRow(userId);
  appDb
    .prepare('INSERT INTO user_sql_mutations (user_id, db_name, statement) VALUES (?, ?, ?)')
    .run(userId, dbName, stmt);

  // Cap saved mutations per user to avoid unbounded storage growth
  const count = appDb
    .prepare('SELECT COUNT(*) AS c FROM user_sql_mutations WHERE user_id = ?')
    .get(userId).c;
  if (count > MAX_SAVED_MUTATIONS_PER_USER) {
    const excess = count - MAX_SAVED_MUTATIONS_PER_USER;
    appDb
      .prepare(
        `DELETE FROM user_sql_mutations
         WHERE id IN (
           SELECT id FROM user_sql_mutations WHERE user_id = ? ORDER BY id ASC LIMIT ?
         )`
      )
      .run(userId, excess);
  }
}

function clearUserSqlMutations(userId, onlyDb = null) {
  if (!userId) return;
  if (onlyDb) {
    appDb
      .prepare('DELETE FROM user_sql_mutations WHERE user_id = ? AND db_name = ?')
      .run(userId, onlyDb);
  } else {
    appDb.prepare('DELETE FROM user_sql_mutations WHERE user_id = ?').run(userId);
  }
}

function sanitizeSessionId(raw) {
  if (typeof raw !== 'string') return 'default';
  const cleaned = raw.trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
  return cleaned || 'default';
}

function findDatabaseName(input) {
  if (!input) return null;
  const cleaned = input.trim().replace(/^`|`$/g, '').replace(/^"|"$/g, '').toLowerCase();
  return DATABASE_NAMES.find(name => name.toLowerCase() === cleaned) || null;
}

function registerMariaDbFunctions(db, dbName) {
  db.function('DATABASE', () => dbName);
  db.function('IF', (cond, a, b) => (cond ? a : b));
  db.function('YEAR', val => {
    if (val === null || val === undefined) return null;
    const m = String(val).match(/^(\d{4})/);
    return m ? Number(m[1]) : null;
  });
  db.function('MONTH', val => {
    if (val === null || val === undefined) return null;
    const m = String(val).match(/^\d{4}-(\d{2})/);
    return m ? Number(m[1]) : null;
  });
  db.function('DAY', val => {
    if (val === null || val === undefined) return null;
    const m = String(val).match(/^\d{4}-\d{2}-(\d{2})/);
    return m ? Number(m[1]) : null;
  });
  db.function('CURDATE', () => new Date().toISOString().slice(0, 10));
  db.function('NOW', () => new Date().toISOString().slice(0, 19).replace('T', ' '));
  db.function('FORMAT', (num, decimals) => {
    if (num === null || num === undefined) return null;
    const n = Number(num);
    if (Number.isNaN(n)) return String(num);
    const d = Math.max(0, Math.min(6, Number(decimals) || 0));
    return n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  });
}

function createFreshDbInstance(dbName) {
  const def = SANDBOX_DATABASES[dbName];
  if (!def) {
    throw new Error(`Database '${dbName}' tidak ditemukan.`);
  }
  const db = new DatabaseSync(':memory:');
  registerMariaDbFunctions(db, dbName);
  db.exec('PRAGMA foreign_keys = OFF;');
  db.exec(def.ddl);
  db.exec(def.seed);
  db.exec('PRAGMA foreign_keys = ON;');
  return db;
}

function closeSession(session) {
  for (const db of session.dbs.values()) {
    try {
      db.close();
    } catch {
      // ignore close errors
    }
  }
  session.dbs.clear();
  session.views.clear();
}

function pruneSessions() {
  const now = Date.now();
  for (const [id, sess] of sessions.entries()) {
    if (now - sess.lastAccess > SESSION_TTL_MS) {
      closeSession(sess);
      sessions.delete(id);
    }
  }
  while (sessions.size > MAX_SESSIONS) {
    const oldestKey = sessions.keys().next().value;
    if (!oldestKey) break;
    const sess = sessions.get(oldestKey);
    if (sess) closeSession(sess);
    sessions.delete(oldestKey);
  }
}

function getOrCreateSession(rawSessionId, userId = null) {
  pruneSessions();
  const id = userId ? `user:${userId}` : sanitizeSessionId(rawSessionId);
  let session = sessions.get(id);
  if (!session) {
    let initialActiveDb = null;
    if (userId) {
      const ws = getUserSqlWorkspaceState(userId);
      initialActiveDb = ws.activeDb ? findDatabaseName(ws.activeDb) : null;
    }
    session = {
      id,
      userId: userId || null,
      activeDb: initialActiveDb,
      dbs: new Map(),
      views: new Map(),
      replayedDbs: new Set(),
      lastAccess: Date.now()
    };
    sessions.set(id, session);
  } else {
    session.lastAccess = Date.now();
    // Refresh LRU order
    sessions.delete(id);
    sessions.set(id, session);
  }
  return session;
}

function getSessionDb(session, dbName) {
  if (!session.dbs.has(dbName)) {
    const freshDb = createFreshDbInstance(dbName);
    session.dbs.set(dbName, freshDb);
    session.views.set(dbName, new Map());

    // Replay persisted DDL/DML mutations for logged-in users so views & custom tables survive re-login/restart
    if (session.userId && !session.replayedDbs.has(dbName)) {
      session.replayedDbs.add(dbName);
      const savedRows = appDb
        .prepare('SELECT statement FROM user_sql_mutations WHERE user_id = ? AND db_name = ? ORDER BY id ASC')
        .all(session.userId, dbName);

      if (savedRows.length > 0) {
        const replayCtx = {
          getActiveDb: () => dbName,
          setActiveDb: () => {},
          getDb: () => freshDb,
          getViewMap: () => session.views.get(dbName)
        };
        for (const row of savedRows) {
          try {
            executeStatementOnContext(row.statement, replayCtx);
          } catch {
            // Skip obsolete statement safely during replay
          }
        }
      }
    }
  }
  return session.dbs.get(dbName);
}

function getSessionViewMap(session, dbName) {
  if (!session.views.has(dbName)) {
    session.views.set(dbName, new Map());
  }
  return session.views.get(dbName);
}

/**
 * Splits a multi-statement SQL string into individual trimmed statements,
 * respecting single/double/backtick strings and --, #, /* *\/ comments.
 */
function splitSqlStatements(sql) {
  const statements = [];
  let current = '';
  let inSingle = false;
  let inDouble = false;
  let inBacktick = false;
  let inLineComment = false;
  let inBlockComment = false;

  for (let i = 0; i < sql.length; i++) {
    const ch = sql[i];
    const next = sql[i + 1];

    if (inLineComment) {
      if (ch === '\n') {
        inLineComment = false;
        current += '\n';
      }
      continue;
    }

    if (inBlockComment) {
      if (ch === '*' && next === '/') {
        inBlockComment = false;
        i++;
        current += ' ';
      }
      continue;
    }

    if (!inSingle && !inDouble && !inBacktick) {
      if (ch === '-' && next === '-') {
        inLineComment = true;
        i++;
        continue;
      }
      if (ch === '#') {
        inLineComment = true;
        continue;
      }
      if (ch === '/' && next === '*') {
        inBlockComment = true;
        i++;
        continue;
      }
    }

    if (ch === "'" && !inDouble && !inBacktick) {
      if (inSingle && next === "'") {
        current += "''";
        i++;
        continue;
      }
      inSingle = !inSingle;
      current += ch;
      continue;
    }

    if (ch === '"' && !inSingle && !inBacktick) {
      if (inDouble && next === '"') {
        current += '""';
        i++;
        continue;
      }
      inDouble = !inDouble;
      current += ch;
      continue;
    }

    if (ch === '`' && !inSingle && !inDouble) {
      inBacktick = !inBacktick;
      current += ch;
      continue;
    }

    if (ch === ';' && !inSingle && !inDouble && !inBacktick) {
      const trimmed = current.trim();
      if (trimmed) statements.push(trimmed);
      current = '';
      continue;
    }

    if (ch === '\\' && (next === 'g' || next === 'G') && !inSingle && !inDouble && !inBacktick) {
      const trimmed = current.trim();
      if (trimmed) statements.push(trimmed);
      current = '';
      i++;
      continue;
    }

    current += ch;
  }

  const tail = current.trim();
  if (tail) statements.push(tail);
  return statements;
}

function analyzeViewUpdatability(selectSql, db) {
  const normalized = selectSql.replace(/\s+/g, ' ').trim();
  // Non-updatable if it uses JOIN, GROUP BY, HAVING, DISTINCT, UNION, LIMIT, aggregates, or subqueries in FROM
  const nonUpdatablePattern = /\b(JOIN|GROUP\s+BY|HAVING|DISTINCT|UNION|INTERSECT|EXCEPT|LIMIT|SUM\s*\(|COUNT\s*\(|AVG\s*\(|MIN\s*\(|MAX\s*\(|COALESCE\s*\()/i;
  if (nonUpdatablePattern.test(normalized)) {
    return { isUpdatable: false, baseTable: null };
  }

  // Must select from a single concrete table (not a subquery, not a comma join, not another view)
  const fromMatch = normalized.match(/\bFROM\s+(`?[a-zA-Z_][a-zA-Z0-9_]*`?)(?:\s+(?:AS\s+)?[a-zA-Z_][a-zA-Z0-9_]*)?(?:\s+WHERE\b|\s+ORDER\b|$)/i);
  if (!fromMatch) {
    return { isUpdatable: false, baseTable: null };
  }
  const baseTable = fromMatch[1].replace(/^`|`$/g, '');
  const tableRow = db
    .prepare("SELECT name, type FROM sqlite_master WHERE lower(name) = lower(?) AND type = 'table'")
    .get(baseTable);
  if (!tableRow) {
    return { isUpdatable: false, baseTable: null };
  }

  // Check if SELECT clause contains derived expressions like (a - b) AS c
  const selectPart = normalized.replace(/^SELECT\s+/i, '').split(/\bFROM\b/i)[0] || '';
  if (/[+\-*/()]/.test(selectPart)) {
    return { isUpdatable: false, baseTable: null };
  }

  return { isUpdatable: true, baseTable: tableRow.name };
}

function checkDerivedTableAliasWarning(stmt) {
  // Detect FROM (SELECT ...) without a trailing alias, which fails with #1248 in MariaDB/MySQL
  const lower = stmt.toLowerCase();
  if (!/\bfrom\s*\(\s*select\b/i.test(lower)) return null;

  // Walk parentheses after FROM (
  const regex = /\bfrom\s*\(/gi;
  let match;
  while ((match = regex.exec(stmt)) !== null) {
    let depth = 1;
    let idx = match.index + match[0].length;
    let inSingle = false;
    while (idx < stmt.length && depth > 0) {
      const c = stmt[idx];
      if (c === "'" && stmt[idx - 1] !== '\\') inSingle = !inSingle;
      if (!inSingle) {
        if (c === '(') depth++;
        else if (c === ')') depth--;
      }
      idx++;
    }
    const afterClose = stmt.slice(idx).trim();
    const startsWithClause = /^(WHERE|ORDER\s+BY|GROUP\s+BY|HAVING|LIMIT|JOIN|INNER|LEFT|RIGHT|CROSS|UNION|;|$)/i.test(afterClose);
    if (!afterClose || startsWithClause) {
      return 'Catatan MariaDB (#1248): Subquery di klausa FROM (derived table) wajib diberi alias di MariaDB/MySQL (contoh: FROM (SELECT ...) AS t). Di SQLite ini tetap jalan, tapi saat ujian live di MariaDB harus pakai AS alias.';
    }
  }
  return null;
}

function checkMariaDbScalarSubqueryError(stmt, db) {
  // MariaDB throws #1242 if a comparison operator (=, >, <, >=, <=, !=, <>) receives a subquery returning > 1 row.
  // SQLite silently picks row 1, so we detect non-correlated multi-row scalar subqueries proactively.
  const regex = /(?:<>|!=|>=|<=|=|>|<)\s*\(\s*(?=SELECT\b)/gi;
  let match;
  while ((match = regex.exec(stmt)) !== null) {
    const openIdx = stmt.indexOf('(', match.index);
    if (openIdx === -1) continue;
    let depth = 1;
    let idx = openIdx + 1;
    let inSingle = false;
    while (idx < stmt.length && depth > 0) {
      const c = stmt[idx];
      if (c === "'" && stmt[idx - 1] !== '\\') inSingle = !inSingle;
      if (!inSingle) {
        if (c === '(') depth++;
        else if (c === ')') depth--;
      }
      idx++;
    }
    if (depth !== 0) continue;
    const innerSql = stmt.slice(openIdx + 1, idx - 1).trim();
    try {
      const prep = db.prepare(innerSql);
      const rows = prep.all();
      const cols = typeof prep.columns === 'function' ? prep.columns() : [];
      if (cols.length > 1) {
        return `#1241 - Operand should contain 1 column(s). Subquery menghasilkan ${cols.length} kolom, padahal operator perbandingan hanya menerima 1 kolom.`;
      }
      if (rows.length > 1) {
        return `#1242 - Subquery returns more than 1 row (${rows.length} baris). Gunakan IN / NOT IN untuk subquery multi-baris, atau gunakan fungsi agregat seperti MAX()/MIN()/AVG() untuk 1 nilai.`;
      }
    } catch {
      // Correlated subquery (references outer table alias) or syntax error handled by main execution
    }
  }
  return null;
}

function enrichSqlError(errMsg, activeDb) {
  const msg = String(errMsg || 'Kesalahan sintaks SQL.');
  let match;

  if ((match = msg.match(/ambiguous column name:\s*(\S+)/i))) {
    return `#1052 - Column '${match[1]}' in field list is ambiguous. Tambahkan alias tabel di depan nama kolom (contoh: n.${match[1]} atau d.${match[1]}).`;
  }
  if ((match = msg.match(/table\s+(\S+)\s+already exists/i))) {
    return `#1050 - Table/View '${match[1]}' already exists. Gunakan CREATE OR REPLACE VIEW untuk memperbarui VIEW yang sudah ada.`;
  }
  if ((match = msg.match(/view\s+(\S+)\s+already exists/i))) {
    return `#1050 - View '${match[1]}' already exists. Gunakan CREATE OR REPLACE VIEW untuk memperbarui VIEW yang sudah ada.`;
  }
  if ((match = msg.match(/duplicate column name:\s*(\S+)/i))) {
    return `#1060 - Duplicate column name '${match[1]}'. Beri alias unik memakai AS pada setiap kolom.`;
  }
  if (/only a single result allowed for a SELECT that is part of an expression/i.test(msg)) {
    return '#1242 - Subquery returns more than 1 row. Gunakan IN / NOT IN untuk subquery multi-baris, atau agregat seperti MAX()/AVG() untuk 1 nilai.';
  }
  if (/sub-select returns \d+ columns - expected 1/i.test(msg)) {
    return '#1241 - Operand should contain 1 column(s). Subquery di WHERE atau SELECT hanya boleh mengembalikan 1 kolom.';
  }
  if ((match = msg.match(/no such table:\s*(\S+)/i))) {
    return `#1146 - Table '${activeDb ? `${activeDb}.` : ''}${match[1]}' doesn't exist. Jalankan SHOW TABLES; untuk melihat daftar tabel di database aktif.`;
  }
  if ((match = msg.match(/no such column:\s*(.+)/i))) {
    const colInfo = match[1].trim();
    return `#1054 - Unknown column ${colInfo}. Cek kolom tabel dengan DESC nama_tabel; (pastikan string teks memakai kutip tunggal '...').`;
  }
  if ((match = msg.match(/cannot modify\s+(\S+)\s+because it is a view/i))) {
    return `#1288 - The target table ${match[1]} of the UPDATE/DELETE is not updatable.`;
  }
  return msg;
}

function executeStatementOnContext(stmt, ctx) {
  const forbiddenPattern = /\b(ATTACH|DETACH|PRAGMA|VACUUM|LOAD_EXTENSION|WRITEFILE|READFILE)\b/i;
  if (forbiddenPattern.test(stmt)) {
    return {
      success: false,
      statement: stmt,
      error: 'Perintah diblokir demi keamanan sandbox (PRAGMA / ATTACH / VACUUM tidak diizinkan).'
    };
  }

  // 1. SHOW DATABASES / SHOW SCHEMAS
  if (/^SHOW\s+(DATABASES|SCHEMAS)\s*$/i.test(stmt)) {
    const rows = DATABASE_NAMES.map(name => ({ Database: name }));
    return {
      success: true,
      statement: stmt,
      isSelect: true,
      columns: ['Database'],
      rows,
      count: rows.length
    };
  }

  // 2. USE <database> (or \u <database>)
  const useMatch = stmt.match(/^(?:USE|\\u)\s+(`?[a-zA-Z0-9_]+`?)\s*$/i);
  if (useMatch) {
    const rawName = useMatch[1];
    const matched = findDatabaseName(rawName);
    if (!matched) {
      return {
        success: false,
        statement: stmt,
        error: `ERROR 1049 (42000): Unknown database '${rawName.replace(/`/g, '')}'`
      };
    }
    ctx.setActiveDb(matched);
    ctx.getDb(matched);
    return {
      success: true,
      statement: stmt,
      isSelect: false,
      changes: 0,
      message: 'Database changed'
    };
  }

  // 3. SELECT DATABASE() (works even if activeDb is null)
  if (/^SELECT\s+DATABASE\s*\(\s*\)(?:\s+AS\s+`?([a-zA-Z0-9_]+)`?)?\s*$/i.test(stmt)) {
    const aliasMatch = stmt.match(/\bAS\s+`?([a-zA-Z0-9_]+)`?\s*$/i);
    const colName = aliasMatch ? aliasMatch[1] : 'DATABASE()';
    return {
      success: true,
      statement: stmt,
      isSelect: true,
      columns: [colName],
      rows: [{ [colName]: ctx.getActiveDb() }],
      count: 1
    };
  }

  // Require an active database for all remaining SQL statements
  const activeDb = ctx.getActiveDb();
  if (!activeDb) {
    return {
      success: false,
      statement: stmt,
      error: '#1046 - No database selected. Pilih database terlebih dahulu dengan mengetik: USE db_toko;'
    };
  }

  const db = ctx.getDb(activeDb);
  const viewMap = ctx.getViewMap(activeDb);

  // 4. SHOW TABLES
  if (/^SHOW\s+TABLES\s*$/i.test(stmt)) {
    const rows = db
      .prepare("SELECT name FROM sqlite_master WHERE type IN ('table', 'view') AND name NOT LIKE 'sqlite_%' ORDER BY name ASC")
      .all();
    const colName = `Tables_in_${activeDb}`;
    return {
      success: true,
      statement: stmt,
      isSelect: true,
      columns: [colName],
      rows: rows.map(r => ({ [colName]: r.name })),
      count: rows.length
    };
  }

  // 5. SHOW FULL TABLES [WHERE Table_type = 'VIEW' | 'BASE TABLE']
  const showFullMatch = stmt.match(
    /^SHOW\s+FULL\s+TABLES(?:\s+WHERE\s+Table_type\s*=\s*['"]([^'"]+)['"])?\s*$/i
  );
  if (showFullMatch) {
    const filterType = showFullMatch[1] ? showFullMatch[1].trim().toUpperCase() : null;
    const rawRows = db
      .prepare("SELECT name, type FROM sqlite_master WHERE type IN ('table', 'view') AND name NOT LIKE 'sqlite_%' ORDER BY name ASC")
      .all();
    const colName = `Tables_in_${activeDb}`;
    const mapped = rawRows
      .map(r => ({
        [colName]: r.name,
        Table_type: r.type === 'view' ? 'VIEW' : 'BASE TABLE'
      }))
      .filter(r => !filterType || r.Table_type === filterType);
    return {
      success: true,
      statement: stmt,
      isSelect: true,
      columns: [colName, 'Table_type'],
      rows: mapped,
      count: mapped.length
    };
  }

  // 6. SHOW CREATE VIEW <name>
  const showCreateViewMatch = stmt.match(/^SHOW\s+CREATE\s+VIEW\s+(`?[a-zA-Z0-9_]+`?)\s*$/i);
  if (showCreateViewMatch) {
    const targetName = showCreateViewMatch[1].replace(/^`|`$/g, '');
    const row = db
      .prepare("SELECT name, sql FROM sqlite_master WHERE type = 'view' AND lower(name) = lower(?)")
      .get(targetName);
    if (!row) {
      return {
        success: false,
        statement: stmt,
        error: `#1146 - View '${activeDb}.${targetName}' doesn't exist.`
      };
    }
    return {
      success: true,
      statement: stmt,
      isSelect: true,
      columns: ['View', 'Create View'],
      rows: [{ View: row.name, 'Create View': row.sql }],
      count: 1
    };
  }

  // 7. SHOW CREATE TABLE <name>
  const showCreateTableMatch = stmt.match(/^SHOW\s+CREATE\s+TABLE\s+(`?[a-zA-Z0-9_]+`?)\s*$/i);
  if (showCreateTableMatch) {
    const targetName = showCreateTableMatch[1].replace(/^`|`$/g, '');
    const row = db
      .prepare("SELECT name, sql FROM sqlite_master WHERE type = 'table' AND lower(name) = lower(?)")
      .get(targetName);
    if (!row) {
      return {
        success: false,
        statement: stmt,
        error: `#1146 - Table '${activeDb}.${targetName}' doesn't exist.`
      };
    }
    return {
      success: true,
      statement: stmt,
      isSelect: true,
      columns: ['Table', 'Create Table'],
      rows: [{ Table: row.name, 'Create Table': row.sql }],
      count: 1
    };
  }

  // 8. DESC / DESCRIBE / SHOW COLUMNS FROM <table>
  const descMatch = stmt.match(
    /^(?:DESC|DESCRIBE|SHOW\s+COLUMNS\s+FROM)\s+(`?[a-zA-Z0-9_]+`?)\s*$/i
  );
  if (descMatch) {
    const targetName = descMatch[1].replace(/^`|`$/g, '');
    const entry = db
      .prepare("SELECT name, type FROM sqlite_master WHERE type IN ('table', 'view') AND lower(name) = lower(?)")
      .get(targetName);
    if (!entry) {
      return {
        success: false,
        statement: stmt,
        error: `#1146 - Table '${activeDb}.${targetName}' doesn't exist.`
      };
    }
    const cols = db.prepare(`PRAGMA table_info("${entry.name}")`).all();
    const fks = entry.type === 'table' ? db.prepare(`PRAGMA foreign_key_list("${entry.name}")`).all() : [];
    const fkCols = new Set(fks.map(f => f.from));
    const rows = cols.map(c => ({
      Field: c.name,
      Type: c.type || 'TEXT',
      Null: c.notnull ? 'NO' : 'YES',
      Key: c.pk > 0 ? 'PRI' : fkCols.has(c.name) ? 'MUL' : '',
      Default: c.dflt_value !== null && c.dflt_value !== undefined ? c.dflt_value : null
    }));
    return {
      success: true,
      statement: stmt,
      isSelect: true,
      columns: ['Field', 'Type', 'Null', 'Key', 'Default'],
      rows,
      count: rows.length
    };
  }

  // 9. CREATE [OR REPLACE] VIEW / ALTER VIEW
  const viewDdlMatch = stmt.match(
    /^(CREATE(?:\s+OR\s+REPLACE)?|ALTER)\s+VIEW\s+(`?[a-zA-Z_][a-zA-Z0-9_]*`?)(?:\s*\(([^)]+)\))?\s+AS\s+([\s\S]+)$/i
  );
  if (viewDdlMatch) {
    const action = viewDdlMatch[1].toUpperCase().replace(/\s+/g, ' ');
    const viewName = viewDdlMatch[2].replace(/^`|`$/g, '');
    const explicitCols = viewDdlMatch[3] ? `(${viewDdlMatch[3]})` : '';
    const selectSql = viewDdlMatch[4].trim();

    try {
      // Check ALTER VIEW requires existing view
      if (action === 'ALTER') {
        const existing = db
          .prepare("SELECT name FROM sqlite_master WHERE type = 'view' AND lower(name) = lower(?)")
          .get(viewName);
        if (!existing) {
          return {
            success: false,
            statement: stmt,
            error: `#1146 - View '${activeDb}.${viewName}' doesn't exist. Gunakan CREATE VIEW atau CREATE OR REPLACE VIEW.`
          };
        }
      }

      // Validate SELECT body before dropping/replacing existing view
      db.prepare(selectSql);

      const shouldReplace = action === 'CREATE OR REPLACE' || action === 'ALTER';
      if (shouldReplace) {
        const existing = db
          .prepare("SELECT name FROM sqlite_master WHERE type = 'view' AND lower(name) = lower(?)")
          .get(viewName);
        if (existing) {
          db.exec(`DROP VIEW IF EXISTS "${existing.name}"`);
        }
      }

      db.exec(`CREATE VIEW "${viewName}"${explicitCols} AS ${selectSql}`);

      const updatability = analyzeViewUpdatability(selectSql, db);
      viewMap.set(viewName.toLowerCase(), {
        name: viewName,
        selectSql,
        ...updatability
      });

      const warning = checkDerivedTableAliasWarning(selectSql);
      return {
        success: true,
        statement: stmt,
        isSelect: false,
        changes: 0,
        viewCreated: viewName,
        warning: warning || undefined,
        message: 'Query OK, 0 rows affected'
      };
    } catch (err) {
      return {
        success: false,
        statement: stmt,
        error: enrichSqlError(err.message, activeDb)
      };
    }
  }

  // 10. DROP VIEW [IF EXISTS] <name>
  const dropViewMatch = stmt.match(/^DROP\s+VIEW\s+(?:(IF\s+EXISTS)\s+)?(`?[a-zA-Z_][a-zA-Z0-9_]*`?)\s*$/i);
  if (dropViewMatch) {
    const ifExists = Boolean(dropViewMatch[1]);
    const viewName = dropViewMatch[2].replace(/^`|`$/g, '');
    try {
      const existing = db
        .prepare("SELECT name FROM sqlite_master WHERE type = 'view' AND lower(name) = lower(?)")
        .get(viewName);
      if (!existing && !ifExists) {
        return {
          success: false,
          statement: stmt,
          error: `#1051 - Unknown view '${activeDb}.${viewName}'.`
        };
      }
      if (existing) {
        db.exec(`DROP VIEW "${existing.name}"`);
        viewMap.delete(existing.name.toLowerCase());
      }
      return {
        success: true,
        statement: stmt,
        isSelect: false,
        changes: 0,
        message: 'Query OK, 0 rows affected'
      };
    } catch (err) {
      return {
        success: false,
        statement: stmt,
        error: enrichSqlError(err.message, activeDb)
      };
    }
  }

  // 11. UPDATE / DELETE on a VIEW (MariaDB updatable single-table view vs #1288 non-updatable view)
  const updateViewMatch = stmt.match(/^UPDATE\s+(`?[a-zA-Z_][a-zA-Z0-9_]*`?)\s+([\s\S]+)$/i);
  if (updateViewMatch) {
    const targetName = updateViewMatch[1].replace(/^`|`$/g, '');
    const viewEntry = db
      .prepare("SELECT name FROM sqlite_master WHERE type = 'view' AND lower(name) = lower(?)")
      .get(targetName);
    if (viewEntry) {
      const meta = viewMap.get(viewEntry.name.toLowerCase());
      if (!meta || !meta.isUpdatable || !meta.baseTable) {
        return {
          success: false,
          statement: stmt,
          error: `#1288 - The target table ${viewEntry.name} of the UPDATE is not updatable. VIEW ini bersifat read-only karena memakai JOIN, GROUP BY, fungsi agregat, atau kolom turunan.`
        };
      }
      try {
        const rewritten = `UPDATE "${meta.baseTable}" ${updateViewMatch[2]}`;
        const info = db.prepare(rewritten).run();
        return {
          success: true,
          statement: stmt,
          isSelect: false,
          changes: info.changes,
          message: `Query OK, ${info.changes} ${info.changes === 1 ? 'row' : 'rows'} affected`
        };
      } catch (err) {
        return {
          success: false,
          statement: stmt,
          error: enrichSqlError(err.message, activeDb)
        };
      }
    }
  }

  const deleteViewMatch = stmt.match(/^DELETE\s+FROM\s+(`?[a-zA-Z_][a-zA-Z0-9_]*`?)([\s\S]*)$/i);
  if (deleteViewMatch) {
    const targetName = deleteViewMatch[1].replace(/^`|`$/g, '');
    const viewEntry = db
      .prepare("SELECT name FROM sqlite_master WHERE type = 'view' AND lower(name) = lower(?)")
      .get(targetName);
    if (viewEntry) {
      const meta = viewMap.get(viewEntry.name.toLowerCase());
      if (!meta || !meta.isUpdatable || !meta.baseTable) {
        return {
          success: false,
          statement: stmt,
          error: `#1288 - The target table ${viewEntry.name} of the DELETE is not updatable. VIEW ini bersifat read-only.`
        };
      }
      try {
        const rewritten = `DELETE FROM "${meta.baseTable}"${deleteViewMatch[2]}`;
        const info = db.prepare(rewritten).run();
        return {
          success: true,
          statement: stmt,
          isSelect: false,
          changes: info.changes,
          message: `Query OK, ${info.changes} ${info.changes === 1 ? 'row' : 'rows'} affected`
        };
      } catch (err) {
        return {
          success: false,
          statement: stmt,
          error: enrichSqlError(err.message, activeDb)
        };
      }
    }
  }

  // 12. Standard SQL execution (SELECT / WITH / EXPLAIN / INSERT / UPDATE / DELETE / DDL)
  try {
    const scalarSubqueryErr = checkMariaDbScalarSubqueryError(stmt, db);
    if (scalarSubqueryErr) {
      return {
        success: false,
        statement: stmt,
        error: scalarSubqueryErr
      };
    }

    const isReadQuery = /^(SELECT|WITH|EXPLAIN)\b/i.test(stmt);
    const warning = checkDerivedTableAliasWarning(stmt);

    if (isReadQuery) {
      const prepared = db.prepare(stmt);
      const rawRows = prepared.all();
      const rows = rawRows.map(r => ({ ...r }));
      let columns = [];
      if (typeof prepared.columns === 'function') {
        columns = prepared.columns().map(c => c.name);
      } else if (rows.length > 0) {
        columns = Object.keys(rows[0]);
      }
      return {
        success: true,
        statement: stmt,
        isSelect: true,
        columns,
        rows,
        count: rows.length,
        warning: warning || undefined
      };
    }

    const info = db.prepare(stmt).run();
    const rowCount = info.changes || 0;
    return {
      success: true,
      statement: stmt,
      isSelect: false,
      changes: rowCount,
      lastInsertRowid: info.lastInsertRowid ? Number(info.lastInsertRowid) : null,
      message: `Query OK, ${rowCount} ${rowCount === 1 ? 'row' : 'rows'} affected`,
      warning: warning || undefined
    };
  } catch (err) {
    return {
      success: false,
      statement: stmt,
      error: enrichSqlError(err.message, activeDb)
    };
  }
}

function getDatabasesCatalog() {
  return DATABASE_NAMES.map(name => {
    const def = SANDBOX_DATABASES[name];
    const tableMatches = def.ddl.match(/CREATE\s+TABLE\s+/gi) || [];
    return {
      name: def.name,
      label: def.label,
      description: def.description,
      isPrimaryExamDb: Boolean(def.isPrimaryExamDb),
      tableCount: tableMatches.length,
      relationships: def.relationships || []
    };
  });
}

function inspectDatabaseSchema(db, dbName) {
  const entries = db
    .prepare("SELECT name, type, sql FROM sqlite_master WHERE type IN ('table', 'view') AND name NOT LIKE 'sqlite_%' ORDER BY CASE type WHEN 'table' THEN 1 ELSE 2 END, name ASC")
    .all();

  const schema = {};
  for (const entry of entries) {
    const cols = db.prepare(`PRAGMA table_info("${entry.name}")`).all();
    const fks =
      entry.type === 'table'
        ? db.prepare(`PRAGMA foreign_key_list("${entry.name}")`).all().map(f => ({
            column: f.from,
            refTable: f.table,
            refColumn: f.to
          }))
        : [];
    const fkSet = new Set(fks.map(f => f.column));

    let count = 0;
    let sampleRows = [];
    try {
      count = db.prepare(`SELECT COUNT(*) AS c FROM "${entry.name}"`).get().c;
      sampleRows = db
        .prepare(`SELECT * FROM "${entry.name}" LIMIT 5`)
        .all()
        .map(r => ({ ...r }));
    } catch {
      count = 0;
      sampleRows = [];
    }

    schema[entry.name] = {
      type: entry.type,
      count,
      columns: cols.map(c => ({
        name: c.name,
        type: c.type || 'TEXT',
        pk: c.pk,
        notnull: c.notnull,
        fk: fkSet.has(c.name)
      })),
      foreignKeys: fks,
      sampleRows,
      viewSql: entry.type === 'view' ? entry.sql : undefined
    };
  }
  return {
    dbName,
    relationships: SANDBOX_DATABASES[dbName]?.relationships || [],
    schema
  };
}

function getSchemaMetadata(rawSessionId = 'default', requestedDb = null, userId = null) {
  const session = getOrCreateSession(rawSessionId, userId);
  const inspectedDb =
    (requestedDb ? findDatabaseName(requestedDb) : null) || session.activeDb || 'db_toko';
  const db = getSessionDb(session, inspectedDb);
  const inspected = inspectDatabaseSchema(db, inspectedDb);
  const workspace = userId ? getUserSqlWorkspaceState(userId) : null;

  return {
    activeDb: session.activeDb,
    inspectedDb,
    databases: getDatabasesCatalog(),
    relationships: inspected.relationships,
    schema: inspected.schema,
    isPersisted: Boolean(userId),
    savedMutationCount: workspace ? workspace.savedMutationCount : 0,
    solvedIds: workspace ? workspace.solvedIds : undefined,
    drafts: workspace ? workspace.drafts : undefined,
    terminalHistory: workspace ? workspace.terminalHistory : []
  };
}

function executeQuery(sqlQuery, rawSessionId = 'default', userId = null, options = {}) {
  const { recordHistory = false } = options;
  const startTime = Date.now();

  if (!sqlQuery || typeof sqlQuery !== 'string') {
    return {
      success: false,
      activeDb: null,
      error: 'Query SQL tidak boleh kosong.'
    };
  }

  const trimmed = sqlQuery.trim();
  if (!trimmed) {
    return {
      success: false,
      activeDb: null,
      error: 'Query SQL tidak boleh kosong.'
    };
  }

  // Native terminal clear command support
  if (/^(clear|cls|system\s+clear|\\!\s*clear)\s*;?$/i.test(trimmed)) {
    const session = getOrCreateSession(rawSessionId, userId);
    if (session.userId) {
      clearUserTerminalHistory(session.userId);
    }
    return {
      success: true,
      cleared: true,
      activeDb: session.activeDb,
      results: [],
      isSelect: false,
      message: 'Riwayat terminal dibersihkan.'
    };
  }

  if (trimmed.length > 8000) {
    return {
      success: false,
      activeDb: null,
      error: 'Query SQL melebihi batas maksimal 8.000 karakter.'
    };
  }

  const statements = splitSqlStatements(trimmed);
  if (statements.length === 0) {
    return {
      success: false,
      activeDb: null,
      error: 'Tidak ada perintah SQL yang dapat dijalankan (hanya komentar/spasi).'
    };
  }

  if (statements.length > MAX_STATEMENTS_PER_RUN) {
    return {
      success: false,
      activeDb: null,
      error: `Maksimal ${MAX_STATEMENTS_PER_RUN} pernyataan SQL dalam satu kali eksekusi.`
    };
  }

  const session = getOrCreateSession(rawSessionId, userId);
  const promptDbBefore = session.activeDb;
  const ctx = {
    getActiveDb: () => session.activeDb,
    setActiveDb: name => {
      session.activeDb = name;
      if (session.userId) {
        saveUserSqlActiveDb(session.userId, name);
      }
    },
    getDb: name => getSessionDb(session, name),
    getViewMap: name => getSessionViewMap(session, name)
  };

  const results = [];
  let createdViewName = null;
  for (const stmt of statements) {
    const dbBefore = session.activeDb;
    const res = executeStatementOnContext(stmt, ctx);
    results.push(res);
    if (!res.success) {
      const elapsedMs = Date.now() - startTime;
      const failPayload = {
        success: false,
        activeDb: session.activeDb,
        promptDb: promptDbBefore,
        results,
        error: res.error,
        failedStatement: stmt,
        elapsedMs
      };
      if (recordHistory && session.userId) {
        appendUserTerminalHistory(session.userId, {
          promptDb: promptDbBefore,
          command: trimmed,
          ...failPayload
        });
      }
      return failPayload;
    }

    if (res.viewCreated) {
      createdViewName = res.viewCreated;
    }

    // Persist successful DDL / DML mutations for logged-in users
    if (session.userId && session.activeDb && isMutatingSqlStatement(stmt)) {
      recordUserSqlMutation(session.userId, session.activeDb || dbBefore, stmt);
    }
  }

  // Expose top-level fields from the last meaningful result for clean backward compatibility
  const lastSelect = [...results].reverse().find(r => r.isSelect);
  const lastResult = results[results.length - 1];
  const primary = lastSelect || lastResult;
  const warnings = results.map(r => r.warning).filter(Boolean);
  const elapsedMs = Date.now() - startTime;

  const okPayload = {
    success: true,
    activeDb: session.activeDb,
    promptDb: promptDbBefore,
    results,
    isSelect: Boolean(primary.isSelect),
    columns: primary.columns || [],
    rows: primary.rows || [],
    count: primary.count ?? 0,
    changes: lastResult.changes ?? 0,
    viewCreated: createdViewName,
    isPersisted: Boolean(session.userId),
    elapsedMs,
    message: results
      .filter(r => !r.isSelect && r.message)
      .map(r => r.message)
      .join(' | '),
    warnings
  };

  if (recordHistory && session.userId) {
    appendUserTerminalHistory(session.userId, {
      promptDb: promptDbBefore,
      command: trimmed,
      ...okPayload
    });
  }

  return okPayload;
}

function resetSandbox(rawSessionId = 'default', options = {}) {
  const { keepActiveDb = false, userId = null, onlyDb = null } = options;
  const session = getOrCreateSession(rawSessionId, userId);
  const prevActive = session.activeDb;

  if (onlyDb && findDatabaseName(onlyDb)) {
    const targetDb = findDatabaseName(onlyDb);
    const existingConn = session.dbs.get(targetDb);
    if (existingConn) {
      try {
        existingConn.close();
      } catch {
        // ignore
      }
      session.dbs.delete(targetDb);
      session.views.delete(targetDb);
      session.replayedDbs.delete(targetDb);
    }
    if (session.userId) {
      clearUserSqlMutations(session.userId, targetDb);
    }
    if (session.activeDb === targetDb) {
      getSessionDb(session, targetDb);
    }
    return {
      success: true,
      activeDb: session.activeDb,
      message: `Database '${targetDb}' berhasil direset ke kondisi awal (progres soal & poin tetap aman).`
    };
  }

  closeSession(session);
  session.replayedDbs.clear();
  session.activeDb = keepActiveDb ? prevActive : null;
  if (session.userId) {
    clearUserSqlMutations(session.userId, null);
    saveUserSqlActiveDb(session.userId, session.activeDb);
  }
  if (session.activeDb) {
    getSessionDb(session, session.activeDb);
  }
  return {
    success: true,
    activeDb: session.activeDb,
    message: session.activeDb
      ? `Semua database berhasil direset. Database aktif tetap: ${session.activeDb}.`
      : 'Semua database berhasil direset ke kondisi awal (progres soal & poin tetap aman). Jalankan USE db_toko; untuk mulai.'
  };
}

/**
 * Isolated execution helper on fresh temporary databases (used by the auto-grader).
 */
function runIsolatedBatch(sqlQuery, initialActiveDb = null) {
  const statements = splitSqlStatements(sqlQuery || '');
  const dbs = new Map();
  const views = new Map();
  let activeDb = initialActiveDb;

  const ctx = {
    getActiveDb: () => activeDb,
    setActiveDb: name => {
      activeDb = name;
    },
    getDb: name => {
      if (!dbs.has(name)) {
        dbs.set(name, createFreshDbInstance(name));
        views.set(name, new Map());
      }
      return dbs.get(name);
    },
    getViewMap: name => {
      if (!views.has(name)) views.set(name, new Map());
      return views.get(name);
    }
  };

  if (initialActiveDb) {
    ctx.getDb(initialActiveDb);
  }

  const results = [];
  let error = null;

  for (const stmt of statements) {
    const res = executeStatementOnContext(stmt, ctx);
    results.push(res);
    if (!res.success) {
      error = res.error;
      break;
    }
  }

  return {
    success: !error,
    error,
    activeDb,
    results,
    getDb: ctx.getDb,
    cleanup: () => {
      for (const db of dbs.values()) {
        try {
          db.close();
        } catch {
          // ignore
        }
      }
      dbs.clear();
    }
  };
}

function normalizeCell(val) {
  if (val === null || val === undefined) return '__NULL__';
  if (typeof val === 'number') {
    return `N:${Math.round(val * 10000) / 10000}`;
  }
  const str = String(val).trim();
  if (str !== '' && !Number.isNaN(Number(str)) && !/^0\d+/.test(str)) {
    return `N:${Math.round(Number(str) * 10000) / 10000}`;
  }
  return `S:${str}`;
}

function compareResultSets(userCols, userRows, expectedCols, expectedRows, orderSensitive = false) {
  const normUserCols = userCols.map(c => c.toLowerCase());
  const normExpCols = expectedCols.map(c => c.toLowerCase());

  if (normUserCols.length !== normExpCols.length) {
    return {
      passed: false,
      feedback: `Jumlah kolom berbeda: query kamu menghasilkan ${userCols.length} kolom (${userCols.join(', ')}), sedangkan soal meminta ${expectedCols.length} kolom (${expectedCols.join(', ')}).`
    };
  }

  const missingCols = expectedCols.filter(c => !normUserCols.includes(c.toLowerCase()));
  if (missingCols.length > 0) {
    return {
      passed: false,
      feedback: `Nama kolom atau alias belum sesuai: kolom [${missingCols.join(', ')}] belum ada di hasil query kamu (hasilmu: [${userCols.join(', ')}]). Cek alias AS pada SELECT.`
    };
  }

  if (userRows.length !== expectedRows.length) {
    return {
      passed: false,
      feedback: `Jumlah baris belum sesuai: query kamu menghasilkan ${userRows.length} baris, seharusnya ${expectedRows.length} baris. Periksa jenis JOIN (INNER vs LEFT/RIGHT), kondisi WHERE, atau GROUP BY.`
    };
  }

  // Align rows by expected column names (case-insensitive)
  const colLookup = {};
  for (const uc of userCols) {
    colLookup[uc.toLowerCase()] = uc;
  }

  const encodeRow = (row, cols, isUser) =>
    cols
      .map(ec => {
        const key = isUser ? colLookup[ec.toLowerCase()] : ec;
        return normalizeCell(row[key]);
      })
      .join('||');

  const userEncoded = userRows.map(r => encodeRow(r, expectedCols, true));
  const expEncoded = expectedRows.map(r => encodeRow(r, expectedCols, false));

  if (orderSensitive) {
    for (let i = 0; i < expEncoded.length; i++) {
      if (userEncoded[i] !== expEncoded[i]) {
        // Check if values match when sorted (i.e. only ORDER BY is wrong)
        const uSorted = [...userEncoded].sort();
        const eSorted = [...expEncoded].sort();
        const sameMultiset = uSorted.every((v, idx) => v === eSorted[idx]);
        if (sameMultiset) {
          return {
            passed: false,
            feedback: 'Datanya sudah tepat, tetapi urutan baris (ORDER BY ASC/DESC) belum sesuai permintaan soal.'
          };
        }
        return {
          passed: false,
          feedback: `Isi data pada baris ke-${i + 1} belum sesuai dengan hasil yang diharapkan. Periksa perhitungan kolom, filter WHERE, atau kondisi ON.`
        };
      }
    }
    return { passed: true, feedback: 'Tepat sekali! Kolom, nilai, dan urutan baris 100% sesuai.' };
  }

  const uSorted = [...userEncoded].sort();
  const eSorted = [...expEncoded].sort();
  for (let i = 0; i < eSorted.length; i++) {
    if (uSorted[i] !== eSorted[i]) {
      return {
        passed: false,
        feedback: 'Jumlah baris dan nama kolom sudah benar, tetapi nilai datanya belum cocok. Cek rumus perhitungan, kondisi ON, atau syarat subquery/WHERE.'
      };
    }
  }

  return { passed: true, feedback: 'Tepat sekali! Hasil query kamu 100% sesuai dengan kunci jawaban.' };
}

function checkExamAnswer({ query = '', question, sessionId = 'default', userId = null, fromLiveSession = false }) {
  const session = getOrCreateSession(sessionId, userId);
  const targetDb = question.targetDb || 'db_toko';
  const trimmedQuery = String(query || '').trim();

  // For VIEW questions in live terminal mode, allow grading directly against the VIEW already created in the user's live DB!
  if (question.verifyType === 'view' && fromLiveSession) {
    if (session.activeDb !== targetDb) {
      return {
        passed: false,
        error: `#1046 - Database aktif saat ini '${session.activeDb || '(none)'}'. Jalankan USE ${targetDb}; dan buat VIEW '${question.expectedViewName}' di terminal terlebih dahulu.`
      };
    }
    const expectedRun = runIsolatedBatch(question.solutionSql, targetDb);
    try {
      if (!expectedRun.success) {
        return { passed: false, error: `Kesalahan internal pada kunci soal #${question.id}: ${expectedRun.error}` };
      }
      const liveDb = getSessionDb(session, targetDb);
      const uView = liveDb
        .prepare("SELECT name, sql FROM sqlite_master WHERE type = 'view' AND lower(name) = lower(?)")
        .get(question.expectedViewName);

      if (!uView) {
        return {
          passed: false,
          feedback: `VIEW '${question.expectedViewName}' belum ditemukan di ${targetDb}. Buat dulu di terminal dengan CREATE OR REPLACE VIEW ${question.expectedViewName} AS SELECT ...;`
        };
      }

      if (question.requiredPattern) {
        const re = new RegExp(question.requiredPattern, 'i');
        const normalizedViewSql = String(uView.sql || '').replace(/"/g, '');
        const combinedSql = `${normalizedViewSql}\n${trimmedQuery}`;
        if (!re.test(combinedSql)) {
          return {
            passed: false,
            feedback: question.requiredPatternMessage || 'Definisi VIEW belum menggunakan sintaks utama yang diminta soal ini.'
          };
        }
      }

      const uPrep = liveDb.prepare(`SELECT * FROM "${uView.name}"`);
      const userRows = uPrep.all().map(r => ({ ...r }));
      const userCols = uPrep.columns().map(c => c.name);

      const eDb = expectedRun.getDb(targetDb);
      const eView = eDb
        .prepare("SELECT name FROM sqlite_master WHERE type = 'view' AND lower(name) = lower(?)")
        .get(question.expectedViewName);
      const ePrep = eDb.prepare(`SELECT * FROM "${eView.name}"`);
      const expectedRows = ePrep.all().map(r => ({ ...r }));
      const expectedCols = ePrep.columns().map(c => c.name);

      const comparison = compareResultSets(
        userCols,
        userRows,
        expectedCols,
        expectedRows,
        Boolean(question.orderSensitive)
      );

      if (comparison.passed && userId) {
        saveUserSqlProgress(userId, {
          solvedIds: [question.id],
          drafts: { [String(question.id)]: uView.sql || trimmedQuery }
        });
      }

      return {
        passed: comparison.passed,
        feedback: comparison.feedback,
        activeDb: session.activeDb,
        isPersisted: Boolean(userId),
        checkedSource: `VIEW ${uView.name}`,
        expectedPreview: { columns: expectedCols, rowCount: expectedRows.length },
        userPreview: { columns: userCols, rows: userRows, count: userRows.length },
        warnings: []
      };
    } finally {
      expectedRun.cleanup();
    }
  }

  if (!trimmedQuery) {
    return {
      passed: false,
      error: 'Belum ada query SELECT yang dijalankan di terminal. Jalankan query jawabanmu di terminal dulu, lalu klik Submit Jawaban.'
    };
  }

  // Enforce the live-exam workflow: either session already ran USE db_toko, OR the submitted SQL includes USE db_toko;
  const statements = splitSqlStatements(trimmedQuery);
  const hasUseInQuery = statements.some(s => /^USE\s+/i.test(s));

  if (!session.activeDb && !hasUseInQuery) {
    return {
      passed: false,
      error: `#1046 - No database selected. Jalankan USE ${targetDb}; di terminal terlebih dahulu.`
    };
  }

  // Run expected solution on a clean isolated DB
  const expectedRun = runIsolatedBatch(question.solutionSql, targetDb);
  // Run user's query on a clean isolated DB starting from the session's current activeDb
  const userRun = runIsolatedBatch(trimmedQuery, session.activeDb);

  try {
    if (!expectedRun.success) {
      return {
        passed: false,
        error: `Kesalahan internal pada kunci soal #${question.id}: ${expectedRun.error}`
      };
    }

    if (!userRun.success) {
      return {
        passed: false,
        error: userRun.error,
        userResult: {
          success: false,
          error: userRun.error
        }
      };
    }

    if (userRun.activeDb !== targetDb) {
      return {
        passed: false,
        feedback: `Database aktif saat ini '${userRun.activeDb || 'belum dipilih'}', sedangkan soal ini menggunakan database '${targetDb}'. Jalankan USE ${targetDb}; terlebih dahulu.`
      };
    }

    // Also validate required SQL pattern if specified (e.g., ensuring student actually used LEFT JOIN, RIGHT JOIN, VIEW, or Subquery)
    const strippedSql = statements.join('\n');
    if (question.requiredPattern) {
      const re = new RegExp(question.requiredPattern, 'i');
      if (!re.test(strippedSql)) {
        return {
          passed: false,
          feedback: question.requiredPatternMessage || 'Query belum menggunakan sintaks utama yang diminta pada soal ini.'
        };
      }
    }

    let expectedCols = [];
    let expectedRows = [];
    let userCols = [];
    let userRows = [];

    if (question.verifyType === 'view') {
      const viewName = question.expectedViewName;
      const uDb = userRun.getDb(targetDb);
      const eDb = expectedRun.getDb(targetDb);

      const uView = uDb
        .prepare("SELECT name, sql FROM sqlite_master WHERE type = 'view' AND lower(name) = lower(?)")
        .get(viewName);
      if (!uView) {
        return {
          passed: false,
          feedback: `VIEW bernama '${viewName}' belum ditemukan. Pastikan kamu membuat VIEW dengan CREATE OR REPLACE VIEW ${viewName} AS SELECT ...;`
        };
      }

      const uPrep = uDb.prepare(`SELECT * FROM "${uView.name}"`);
      userRows = uPrep.all().map(r => ({ ...r }));
      userCols = uPrep.columns().map(c => c.name);

      const eView = eDb
        .prepare("SELECT name FROM sqlite_master WHERE type = 'view' AND lower(name) = lower(?)")
        .get(viewName);
      const ePrep = eDb.prepare(`SELECT * FROM "${eView.name}"`);
      expectedRows = ePrep.all().map(r => ({ ...r }));
      expectedCols = ePrep.columns().map(c => c.name);
    } else {
      const lastUserSelect = [...userRun.results].reverse().find(r => r.isSelect);
      const lastExpSelect = [...expectedRun.results].reverse().find(r => r.isSelect);

      if (!lastUserSelect) {
        return {
          passed: false,
          feedback: 'Perintah terakhir di terminal tidak menghasilkan tabel SELECT. Jalankan query SELECT jawabanmu dulu, lalu klik Submit Jawaban.'
        };
      }

      userCols = lastUserSelect.columns || [];
      userRows = lastUserSelect.rows || [];
      expectedCols = lastExpSelect.columns || [];
      expectedRows = lastExpSelect.rows || [];
    }

    const comparison = compareResultSets(
      userCols,
      userRows,
      expectedCols,
      expectedRows,
      Boolean(question.orderSensitive)
    );

    // Sync into live session only if not already executed in live terminal
    const liveExec = fromLiveSession
      ? { activeDb: session.activeDb, warnings: [] }
      : executeQuery(trimmedQuery, sessionId, userId, { recordHistory: false });

    if (comparison.passed && userId) {
      saveUserSqlProgress(userId, {
        solvedIds: [question.id],
        drafts: { [String(question.id)]: trimmedQuery }
      });
    } else if (userId) {
      saveUserSqlProgress(userId, {
        drafts: { [String(question.id)]: trimmedQuery }
      });
    }

    return {
      passed: comparison.passed,
      feedback: comparison.feedback,
      activeDb: liveExec.activeDb,
      isPersisted: Boolean(userId),
      checkedSource: trimmedQuery,
      expectedPreview: {
        columns: expectedCols,
        rowCount: expectedRows.length
      },
      userPreview: {
        columns: userCols,
        rows: userRows,
        count: userRows.length
      },
      warnings: liveExec.warnings || []
    };
  } finally {
    expectedRun.cleanup();
    userRun.cleanup();
  }
}

function evictUserSessionCache(userId) {
  if (!userId) return;
  const key = `user:${userId}`;
  const sess = sessions.get(key);
  if (sess) {
    closeSession(sess);
    sessions.delete(key);
  }
}

module.exports = {
  executeQuery,
  resetSandbox,
  getSchemaMetadata,
  getDatabasesCatalog,
  checkExamAnswer,
  splitSqlStatements,
  createFreshDbInstance,
  runIsolatedBatch,
  getUserSqlWorkspaceState,
  saveUserSqlProgress,
  clearUserTerminalHistory,
  evictUserSessionCache
};
