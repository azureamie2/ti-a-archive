const db = require('../db/database');

function getUserTotalPoints(userId) {
  if (!userId) return 0;
  const row = db
    .prepare('SELECT COALESCE(SUM(points), 0) AS total FROM user_points_log WHERE user_id = ?')
    .get(userId);
  return row ? Number(row.total) : 0;
}

/**
 * Awards points once per unique (userId, sourceType, sourceKey) to prevent point farming.
 */
function awardPointsOnce({
  userId,
  sourceType,
  sourceKey,
  semester = 0,
  subjectSlug = '',
  points = 10,
  label = ''
}) {
  if (!userId || !sourceType || !sourceKey || points <= 0) {
    return { awarded: false, pointsAdded: 0, totalPoints: getUserTotalPoints(userId) };
  }

  const info = db
    .prepare(
      `INSERT OR IGNORE INTO user_points_log
       (user_id, source_type, source_key, semester, subject_slug, points, label)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .run(userId, sourceType, String(sourceKey), Number(semester) || 0, subjectSlug || '', Math.round(points), label || sourceType);

  const awarded = info.changes > 0;
  return {
    awarded,
    pointsAdded: awarded ? Math.round(points) : 0,
    totalPoints: getUserTotalPoints(userId)
  };
}

/**
 * Awards points for repeatable assessments (like CBT quizzes), upgrading only when the
 * user beats their previous personal best for that subject.
 */
function awardBestScorePoints({
  userId,
  sourceType,
  sourceKey,
  semester = 1,
  subjectSlug = '',
  points = 0,
  label = ''
}) {
  const cleanPoints = Math.max(0, Math.round(points));
  if (!userId || !sourceType || !sourceKey || cleanPoints <= 0) {
    return { awarded: false, pointsAdded: 0, totalPoints: getUserTotalPoints(userId) };
  }

  const existing = db
    .prepare(
      'SELECT id, points FROM user_points_log WHERE user_id = ? AND source_type = ? AND source_key = ?'
    )
    .get(userId, sourceType, String(sourceKey));

  if (!existing) {
    db.prepare(
      `INSERT INTO user_points_log
       (user_id, source_type, source_key, semester, subject_slug, points, label)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).run(userId, sourceType, String(sourceKey), Number(semester) || 0, subjectSlug || '', cleanPoints, label || sourceType);

    return {
      awarded: true,
      pointsAdded: cleanPoints,
      totalPoints: getUserTotalPoints(userId)
    };
  }

  if (cleanPoints > existing.points) {
    const delta = cleanPoints - existing.points;
    db.prepare(
      'UPDATE user_points_log SET points = ?, label = ?, created_at = CURRENT_TIMESTAMP WHERE id = ?'
    ).run(cleanPoints, label || sourceType, existing.id);

    return {
      awarded: true,
      pointsAdded: delta,
      totalPoints: getUserTotalPoints(userId)
    };
  }

  return {
    awarded: false,
    pointsAdded: 0,
    totalPoints: getUserTotalPoints(userId)
  };
}

function getUserProgressSummary(userId) {
  if (!userId) {
    return {
      totalPoints: 0,
      completedChapters: [],
      completedPhpTopics: [],
      completedSqlModules: [],
      solvedSqlQuestions: [],
      recentActivity: []
    };
  }

  const rows = db
    .prepare(
      `SELECT source_type, source_key, semester, subject_slug, points, label, created_at
       FROM user_points_log
       WHERE user_id = ? AND source_type != 'material_open'
       ORDER BY created_at DESC, id DESC`
    )
    .all(userId);

  const completedChapters = [];
  const completedPhpTopics = [];
  const completedSqlModules = [];
  const solvedSqlQuestions = [];
  let totalPoints = 0;

  for (const r of rows) {
    totalPoints += Number(r.points) || 0;
    if (r.source_type === 'chapter_read') completedChapters.push(r.source_key);
    else if (r.source_type === 'php_topic') completedPhpTopics.push(r.source_key);
    else if (r.source_type === 'sql_module') completedSqlModules.push(r.source_key);
    else if (r.source_type === 'sql_exam') {
      const num = Number(String(r.source_key).replace(/^q_/, ''));
      if (!Number.isNaN(num)) solvedSqlQuestions.push(num);
    }
  }

  return {
    totalPoints,
    completedChapters,
    completedPhpTopics,
    completedSqlModules,
    solvedSqlQuestions: solvedSqlQuestions.sort((a, b) => a - b),
    recentActivity: rows.slice(0, 15)
  };
}

function getLeaderboard({ scope = 'all', limit = 50, currentUserId = null } = {}) {
  const safeLimit = Math.max(1, Math.min(100, Number(limit) || 50));

  let whereClause = "WHERE p.source_type != 'material_open'";
  const params = [];

  if (scope === 'tools') {
    whereClause += ' AND p.semester = 0';
  } else if (['1', '2', '3', '4'].includes(String(scope))) {
    whereClause += ' AND p.semester = ?';
    params.push(Number(scope));
  }

  const rows = db
    .prepare(
      `SELECT
         u.id AS userId,
         u.name AS name,
         u.role AS role,
         COALESCE(SUM(p.points), 0) AS totalPoints,
         COALESCE(SUM(CASE WHEN p.source_type = 'chapter_read' THEN p.points ELSE 0 END), 0) AS chapterPoints,
         COALESCE(SUM(CASE WHEN p.source_type = 'cbt_quiz' THEN p.points ELSE 0 END), 0) AS cbtPoints,
         COALESCE(SUM(CASE WHEN p.source_type IN ('sql_exam', 'sql_module', 'sql_view') THEN p.points ELSE 0 END), 0) AS sqlPoints,
         COALESCE(SUM(CASE WHEN p.source_type = 'php_topic' THEN p.points ELSE 0 END), 0) AS phpPoints,
         COUNT(p.id) AS activityCount,
         MAX(p.created_at) AS lastActiveAt
       FROM users u
       INNER JOIN user_points_log p ON u.id = p.user_id
       ${whereClause}
       GROUP BY u.id, u.name, u.role
       HAVING totalPoints > 0
       ORDER BY totalPoints DESC, activityCount DESC, u.created_at ASC`
    )
    .all(...params);

  const ranked = rows.map((r, idx) => ({
    rank: idx + 1,
    userId: r.userId,
    name: r.name,
    role: r.role,
    totalPoints: Number(r.totalPoints),
    activityCount: Number(r.activityCount),
    lastActiveAt: r.lastActiveAt,
    breakdown: {
      chapters: Number(r.chapterPoints),
      cbt: Number(r.cbtPoints),
      sql: Number(r.sqlPoints),
      php: Number(r.phpPoints)
    },
    isCurrentUser: Boolean(currentUserId && r.userId === currentUserId)
  }));

  const currentUserEntry = currentUserId
    ? ranked.find(r => r.userId === currentUserId) || null
    : null;

  return {
    scope: String(scope),
    totalParticipants: ranked.length,
    entries: ranked.slice(0, safeLimit),
    currentUserEntry
  };
}

module.exports = {
  getUserTotalPoints,
  awardPointsOnce,
  awardBestScorePoints,
  getUserProgressSummary,
  getLeaderboard
};
