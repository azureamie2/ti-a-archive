const test = require('node:test');
const assert = require('node:assert');
const express = require('express');
const http = require('http');

const db = require('../server/db/database');
const authRoutes = require('../server/routes/auth');
const apiRoutes = require('../server/routes/api');
const { evictUserSessionCache } = require('../server/db/sqlSandboxEngine');
const { SQL_EXAM_QUESTIONS } = require('../server/db/sqlExamCatalog');

function createAppServer() {
  const app = express();
  app.use(express.json());
  app.use('/api/auth', authRoutes);
  app.use('/api', apiRoutes);
  return app;
}

function solveMathQuestion(question) {
  const m = String(question).match(/^(\d+)\s*([+-])\s*(\d+)$/);
  assert.ok(m, `Unexpected challenge format: ${question}`);
  return m[2] === '+' ? Number(m[1]) + Number(m[3]) : Number(m[1]) - Number(m[3]);
}

test('Anti-bot Auth: honeypot, challenge verification, replay block, and 5 accounts/hour global cap', async () => {
  const prevMinFill = process.env.AUTH_MIN_FILL_MS;
  process.env.AUTH_MIN_FILL_MS = '0';

  const app = createAppServer();
  const server = http.createServer(app);
  await new Promise(resolve => server.listen(0, resolve));
  const port = server.address().port;
  const createdUserIds = [];

  // Clear registration log entries from before test so global cap starts cleanly at 0
  db.prepare('DELETE FROM auth_registration_log').run();

  try {
    // 1. Fetch valid challenge
    const chRes = await fetch(`http://localhost:${port}/api/auth/challenge`);
    assert.strictEqual(chRes.status, 200);
    const ch = await chRes.json();
    const answer = solveMathQuestion(ch.question);

    // 2. Honeypot filled -> rejected
    const honeyRes = await fetch(`http://localhost:${port}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nim_or_email: 'bot_honey@test.id',
        name: 'Bot User',
        password: 'password123',
        website: 'http://spam.example',
        challengeToken: ch.token,
        challengeAnswer: answer
      })
    });
    assert.strictEqual(honeyRes.status, 400);

    // 3. Wrong math answer -> rejected
    const wrongAnsRes = await fetch(`http://localhost:${port}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nim_or_email: 'bot_wrong@test.id',
        name: 'Wrong Math',
        password: 'password123',
        challengeToken: ch.token,
        challengeAnswer: answer + 99
      })
    });
    assert.strictEqual(wrongAnsRes.status, 400);

    // 4. Valid registration succeeds
    const okRes = await fetch(`http://localhost:${port}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nim_or_email: `human_ok_${Date.now()}@test.id`,
        name: 'Mahasiswa Uji',
        password: 'password123',
        challengeToken: ch.token,
        challengeAnswer: answer
      })
    });
    assert.strictEqual(okRes.status, 201);
    const okData = await okRes.json();
    createdUserIds.push(okData.user.id);

    // 5. Replay same challenge token -> rejected
    const replayRes = await fetch(`http://localhost:${port}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nim_or_email: `human_replay_${Date.now()}@test.id`,
        name: 'Replay User',
        password: 'password123',
        challengeToken: ch.token,
        challengeAnswer: answer
      })
    });
    assert.strictEqual(replayRes.status, 400);

    // 6. Simulate 4 more registrations in auth_registration_log (reaching 5/hour global cap)
    for (let i = 0; i < 4; i++) {
      db.prepare('INSERT INTO auth_registration_log (ip_hash) VALUES (?)').run(`sim_ip_${i}`);
    }
    const ch2 = await (await fetch(`http://localhost:${port}/api/auth/challenge`)).json();
    assert.strictEqual(ch2.slotsRemainingThisHour, 0);

    const cappedRes = await fetch(`http://localhost:${port}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nim_or_email: `human_6th_${Date.now()}@test.id`,
        name: 'Sixth User',
        password: 'password123',
        challengeToken: ch2.token,
        challengeAnswer: solveMathQuestion(ch2.question)
      })
    });
    assert.strictEqual(cappedRes.status, 429);
    const cappedData = await cappedRes.json();
    assert.ok(cappedData.error.includes('5'), `Expected 5/hour cap message, got: ${cappedData.error}`);
  } finally {
    if (prevMinFill === undefined) delete process.env.AUTH_MIN_FILL_MS;
    else process.env.AUTH_MIN_FILL_MS = prevMinFill;

    for (const id of createdUserIds) {
      db.prepare('DELETE FROM users WHERE id = ?').run(id);
    }
    db.prepare('DELETE FROM auth_registration_log').run();
    server.close();
  }
});

test('Persistent User SQL Workspace (views, tables, solved progress), CBT Hints & Unified Leaderboard', async () => {
  const prevMinFill = process.env.AUTH_MIN_FILL_MS;
  process.env.AUTH_MIN_FILL_MS = '0';
  db.prepare('DELETE FROM auth_registration_log').run();

  const app = createAppServer();
  const server = http.createServer(app);
  await new Promise(resolve => server.listen(0, resolve));
  const port = server.address().port;
  let userId = null;

  try {
    // Register & obtain JWT token
    const ch = await (await fetch(`http://localhost:${port}/api/auth/challenge`)).json();
    const regRes = await fetch(`http://localhost:${port}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nim_or_email: `persist_test_${Date.now()}@test.id`,
        name: 'Arul Tester',
        password: 'password123',
        challengeToken: ch.token,
        challengeAnswer: solveMathQuestion(ch.question)
      })
    });
    assert.strictEqual(regRes.status, 201);
    const { token, user } = await regRes.json();
    userId = user.id;
    const authHeaders = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    };

    // 1. User creates a VIEW and custom TABLE inside db_toko
    const exec1 = await (
      await fetch(`http://localhost:${port}/api/sql/execute`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({
          query: `USE db_toko;
            CREATE OR REPLACE VIEW v_kasir_favorit AS SELECT id_kasir, nama_kasir FROM kasir;
            CREATE TABLE catatan_ujian (id INT PRIMARY KEY, isi TEXT);
            INSERT INTO catatan_ujian VALUES (1, 'Lulus live coding');`
        })
      })
    ).json();
    assert.strictEqual(exec1.success, true, exec1.error);
    assert.strictEqual(exec1.pointsAwarded, 25, 'First VIEW should award +25 points');

    // 2. Simulate full server restart / re-login on a new device by evicting in-memory session cache
    evictUserSessionCache(userId);

    // 3. Inspect schema & query persisted VIEW + custom table after re-login
    const schemaAfterRelogin = await (
      await fetch(`http://localhost:${port}/api/sql/schema`, {
        headers: { Authorization: `Bearer ${token}` }
      })
    ).json();
    assert.strictEqual(schemaAfterRelogin.isPersisted, true);
    assert.strictEqual(schemaAfterRelogin.activeDb, 'db_toko');
    assert.ok(schemaAfterRelogin.schema.v_kasir_favorit, 'Persisted VIEW must survive re-login');
    assert.ok(schemaAfterRelogin.schema.catatan_ujian, 'Persisted custom table must survive re-login');

    const queryAfterRelogin = await (
      await fetch(`http://localhost:${port}/api/sql/execute`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({ query: 'SELECT * FROM catatan_ujian;' })
      })
    ).json();
    assert.strictEqual(queryAfterRelogin.success, true);
    assert.strictEqual(queryAfterRelogin.rows[0].isi, 'Lulus live coding');

    // 4. Pass SQL Q1 -> earns +20 points & persists solvedIds (2nd submit earns 0 anti-farming)
    const checkQ1 = await (
      await fetch(`http://localhost:${port}/api/sql/check`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({ questionId: 1, query: SQL_EXAM_QUESTIONS[0].solutionSql })
      })
    ).json();
    assert.strictEqual(checkQ1.passed, true);
    assert.strictEqual(checkQ1.pointsAwarded, 20);

    const checkQ1Again = await (
      await fetch(`http://localhost:${port}/api/sql/check`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({ questionId: 1, query: SQL_EXAM_QUESTIONS[0].solutionSql })
      })
    ).json();
    assert.strictEqual(checkQ1Again.passed, true);
    assert.strictEqual(checkQ1Again.pointsAwarded, 0, 'Duplicate solve must not farm points');

    // 5. Award Chapter Read (+25, Semester 1) + SQL Module (+15, Tools)
    const sampleChapter = db.prepare("SELECT id FROM explanations WHERE subject_slug = 'basdat' LIMIT 1").get();
    const chapRes = await (
      await fetch(`http://localhost:${port}/api/progress/chapter`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({ chapterId: sampleChapter.id })
      })
    ).json();
    assert.strictEqual(chapRes.awarded, true);
    assert.strictEqual(chapRes.pointsAdded, 25);

    const modRes = await (
      await fetch(`http://localhost:${port}/api/progress/sql-module`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({ moduleId: 'inner-join', title: 'INNER JOIN' })
      })
    ).json();
    assert.strictEqual(modRes.awarded, true);
    assert.strictEqual(modRes.pointsAdded, 15);

    // 6. Verify Leaderboard scopes (all = 25+20+25+15 = 85; semester 1 = 25; tools = 60)
    const lbAll = await (
      await fetch(`http://localhost:${port}/api/leaderboard?scope=all`, {
        headers: { Authorization: `Bearer ${token}` }
      })
    ).json();
    assert.ok(lbAll.currentUserEntry);
    assert.strictEqual(lbAll.currentUserEntry.totalPoints, 85);

    const lbS1 = await (
      await fetch(`http://localhost:${port}/api/leaderboard?scope=1`, {
        headers: { Authorization: `Bearer ${token}` }
      })
    ).json();
    assert.strictEqual(lbS1.currentUserEntry.totalPoints, 25);

    const lbTools = await (
      await fetch(`http://localhost:${port}/api/leaderboard?scope=tools`, {
        headers: { Authorization: `Bearer ${token}` }
      })
    ).json();
    assert.strictEqual(lbTools.currentUserEntry.totalPoints, 60);

    // 7. Reset SQL sandbox -> custom views/tables cleared, solved progress & points preserved!
    const resetRes = await (
      await fetch(`http://localhost:${port}/api/sql/reset`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({ keepActiveDb: false })
      })
    ).json();
    assert.strictEqual(resetRes.success, true);

    const progMe = await (
      await fetch(`http://localhost:${port}/api/progress/me`, {
        headers: { Authorization: `Bearer ${token}` }
      })
    ).json();
    assert.strictEqual(progMe.totalPoints, 85);
    assert.deepStrictEqual(progMe.solvedSqlQuestions, [1]);

    // 8. Verify CBT zero-spoiler hint endpoint
    const sampleQ = db.prepare('SELECT id, correct_index FROM questions LIMIT 1').get();
    const hintRes = await (
      await fetch(`http://localhost:${port}/api/quiz/hint/${sampleQ.id}`)
    ).json();
    assert.strictEqual(hintRes.questionId, sampleQ.id);
    assert.ok(hintRes.conceptHint && hintRes.conceptHint.length > 15);
    assert.notStrictEqual(hintRes.eliminatedOptionIndex, sampleQ.correct_index);
    assert.ok(hintRes.eliminatedOptionIndex >= 0);

    // 9. Verify all 30 SQL exam questions now carry 3 progressive hints and difficulty points
    for (const q of SQL_EXAM_QUESTIONS) {
      assert.ok(Array.isArray(q.hints) && q.hints.length === 3, `SQL Q${q.id} should have 3 progressive hints`);
      assert.ok(q.points >= 20, `SQL Q${q.id} should have points >= 20`);
    }
  } finally {
    if (prevMinFill === undefined) delete process.env.AUTH_MIN_FILL_MS;
    else process.env.AUTH_MIN_FILL_MS = prevMinFill;

    if (userId) {
      evictUserSessionCache(userId);
      db.prepare('DELETE FROM users WHERE id = ?').run(userId);
    }
    db.prepare('DELETE FROM auth_registration_log').run();
    server.close();
  }
});
