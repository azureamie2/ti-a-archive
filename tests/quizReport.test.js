const test = require('node:test');
const assert = require('node:assert');
const express = require('express');
const http = require('http');

const apiRoutes = require('../server/routes/api');
const db = require('../server/db/database');
const seedDatabase = require('../server/db/seeders');

function createTestServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));
  app.use('/api', apiRoutes);
  return app;
}

test('POST /api/quiz/report validates input and persists reports in SQLite', async () => {
  seedDatabase();
  const sampleQuestion = db.prepare('SELECT id, subject_slug FROM questions LIMIT 1').get();
  assert.ok(sampleQuestion, 'Expected at least one seeded question');

  const app = createTestServer();
  const server = http.createServer(app);
  await new Promise(resolve => server.listen(0, resolve));
  const port = server.address().port;
  const marker = `test-report-${Date.now()}`;

  try {
    // 1. Missing questionId -> 400
    const missingIdRes = await fetch(`http://localhost:${port}/api/quiz/report`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason: 'Kunci jawaban salah' })
    });
    assert.strictEqual(missingIdRes.status, 400);

    // 2. Unknown questionId -> 404
    const unknownIdRes = await fetch(`http://localhost:${port}/api/quiz/report`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ questionId: 'nonexistent_q_id', reason: 'Kunci jawaban salah' })
    });
    assert.strictEqual(unknownIdRes.status, 404);

    // 3. Empty/whitespace reason -> 400
    const emptyReasonRes = await fetch(`http://localhost:${port}/api/quiz/report`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ questionId: sampleQuestion.id, reason: '   ' })
    });
    assert.strictEqual(emptyReasonRes.status, 400);

    // 4. Valid report -> 201 and stored in question_reports table
    const okRes = await fetch(`http://localhost:${port}/api/quiz/report`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ questionId: sampleQuestion.id, reason: `  ${marker}  ` })
    });
    assert.strictEqual(okRes.status, 201);
    const okBody = await okRes.json();
    assert.strictEqual(okBody.success, true);

    const saved = db.prepare(
      'SELECT question_id, subject_slug, reason, user_id FROM question_reports WHERE reason = ?'
    ).get(marker);
    assert.ok(saved, 'Expected report to be persisted in question_reports');
    assert.strictEqual(saved.question_id, sampleQuestion.id);
    assert.strictEqual(saved.subject_slug, sampleQuestion.subject_slug);
    assert.strictEqual(saved.user_id, null);
  } finally {
    db.prepare('DELETE FROM question_reports WHERE reason = ?').run(marker);
    server.close();
  }
});
