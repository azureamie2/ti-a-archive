const test = require('node:test');
const assert = require('node:assert');
const express = require('express');
const http = require('http');

const { DATABASE_NAMES } = require('../server/db/sandboxDatabases');
const {
  executeQuery,
  resetSandbox,
  getSchemaMetadata,
  checkExamAnswer
} = require('../server/db/sqlSandboxEngine');
const { SQL_EXAM_QUESTIONS } = require('../server/db/sqlExamCatalog');
const apiRoutes = require('../server/routes/api');

test('SQL Sandbox: all 10 imported code/php databases initialize and return tables via USE + SHOW TABLES', () => {
  assert.strictEqual(DATABASE_NAMES.length, 10);
  const sid = 'test_all_dbs';
  resetSandbox(sid);

  const showDbs = executeQuery('SHOW DATABASES;', sid);
  assert.strictEqual(showDbs.success, true);
  assert.strictEqual(showDbs.rows.length, 10);

  for (const dbName of DATABASE_NAMES) {
    const res = executeQuery(`USE ${dbName}; SHOW TABLES;`, sid);
    assert.strictEqual(res.success, true, `Failed on database ${dbName}: ${res.error}`);
    assert.strictEqual(res.activeDb, dbName);
    assert.ok(res.rows.length >= 4, `Expected >= 4 tables in ${dbName}, got ${res.rows.length}`);
  }
});

test('SQL Sandbox: fresh session requires USE db_toko; before querying (#1046)', () => {
  const sid = 'test_require_use';
  resetSandbox(sid);

  const beforeUse = executeQuery('SELECT * FROM kasir;', sid);
  assert.strictEqual(beforeUse.success, false);
  assert.ok(beforeUse.error.includes('#1046'), `Expected #1046 error, got: ${beforeUse.error}`);
  assert.strictEqual(beforeUse.activeDb, null);

  const afterUse = executeQuery('USE db_toko; SELECT * FROM kasir;', sid);
  assert.strictEqual(afterUse.success, true);
  assert.strictEqual(afterUse.activeDb, 'db_toko');
  assert.strictEqual(afterUse.results[0].message, 'Database changed');
  assert.strictEqual(afterUse.rows.length, 6);
  assert.ok(afterUse.rows.some(r => r.id_kasir === 'KS06' && r.nama_kasir === 'Arul'));

  // \g terminator works like ;
  const backslashG = executeQuery('SELECT id_kasir FROM kasir\\g', sid);
  assert.strictEqual(backslashG.success, true);
  assert.strictEqual(backslashG.rows.length, 6);
});

test('SQL Sandbox: MariaDB commands (DESC, SHOW FULL TABLES, CREATE OR REPLACE VIEW, updatable vs #1288)', () => {
  const sid = 'test_mariadb_compat';
  resetSandbox(sid);

  executeQuery('USE db_toko;', sid);

  const descNota = executeQuery('DESC nota;', sid);
  assert.strictEqual(descNota.success, true);
  assert.ok(descNota.rows.some(r => r.Field === 'no_nota' && r.Key === 'PRI'));
  assert.ok(descNota.rows.some(r => r.Field === 'id_kasir' && r.Key === 'MUL'));

  // Create simple single-table view and test UPDATE through it
  const createSimple = executeQuery(
    'CREATE OR REPLACE VIEW v_barang AS SELECT kode_barang, nama_barang FROM barang;',
    sid
  );
  assert.strictEqual(createSimple.success, true);

  const showViews = executeQuery("SHOW FULL TABLES WHERE Table_type = 'VIEW';", sid);
  assert.strictEqual(showViews.success, true);
  assert.strictEqual(showViews.rows.length, 1);
  assert.strictEqual(showViews.rows[0].Tables_in_db_toko, 'v_barang');

  const showCreate = executeQuery('SHOW CREATE VIEW v_barang;', sid);
  assert.strictEqual(showCreate.success, true);
  assert.ok(showCreate.rows[0]['Create View'].includes('v_barang'));

  const updateSimple = executeQuery(
    "UPDATE v_barang SET nama_barang = 'Aqua Botol 600ml' WHERE kode_barang = 'BR001';",
    sid
  );
  assert.strictEqual(updateSimple.success, true, updateSimple.error);
  const verifyBase = executeQuery("SELECT nama_barang FROM barang WHERE kode_barang = 'BR001';", sid);
  assert.strictEqual(verifyBase.rows[0].nama_barang, 'Aqua Botol 600ml');

  // Create aggregate view and verify UPDATE returns #1288
  const createAgg = executeQuery(
    `CREATE OR REPLACE VIEW v_agg_kasir AS
     SELECT k.id_kasir, COUNT(n.no_nota) AS jml FROM kasir k LEFT JOIN nota n ON k.id_kasir = n.id_kasir GROUP BY k.id_kasir;`,
    sid
  );
  assert.strictEqual(createAgg.success, true);

  const updateAgg = executeQuery("UPDATE v_agg_kasir SET jml = 99 WHERE id_kasir = 'KS01';", sid);
  assert.strictEqual(updateAgg.success, false);
  assert.ok(updateAgg.error.includes('#1288'), `Expected #1288 error, got: ${updateAgg.error}`);
});

test('SQL Sandbox: MariaDB error hints (#1052 ambiguous, #1242 scalar subquery, #1248 alias warning)', () => {
  const sid = 'test_errors';
  resetSandbox(sid);
  executeQuery('USE db_toko;', sid);

  const ambig = executeQuery('SELECT no_nota FROM nota n INNER JOIN detail_nota d ON n.no_nota = d.no_nota;', sid);
  assert.strictEqual(ambig.success, false);
  assert.ok(ambig.error.includes('#1052'), `Expected #1052, got: ${ambig.error}`);

  const multiRowScalar = executeQuery('SELECT * FROM kasir WHERE id_kasir = (SELECT id_kasir FROM nota);', sid);
  assert.strictEqual(multiRowScalar.success, false);
  assert.ok(multiRowScalar.error.includes('#1242'), `Expected #1242, got: ${multiRowScalar.error}`);

  const missingAlias = executeQuery('SELECT * FROM (SELECT id_kasir FROM kasir);', sid);
  assert.strictEqual(missingAlias.success, true);
  assert.ok(
    missingAlias.warnings && missingAlias.warnings.some(w => w.includes('#1248')),
    'Expected #1248 MariaDB alias warning'
  );
});

test('SQL Exam Catalog: all 30 questions have valid solutions that pass auto-grader on db_toko', () => {
  assert.strictEqual(SQL_EXAM_QUESTIONS.length, 30);

  const sid = 'test_exam_30';
  resetSandbox(sid);

  // Without USE db_toko, question 1 must remind user to select DB
  const noDbCheck = checkExamAnswer({
    query: SQL_EXAM_QUESTIONS[0].solutionSql,
    question: SQL_EXAM_QUESTIONS[0],
    sessionId: sid
  });
  assert.strictEqual(noDbCheck.passed, false);
  assert.ok(noDbCheck.error.includes('#1046'));

  // Select db_toko and verify EVERY SINGLE ONE of the 30 reference solutions passes 100%
  executeQuery('USE db_toko;', sid);

  for (const q of SQL_EXAM_QUESTIONS) {
    assert.ok(q.prompt && q.prompt.length > 20, `Q${q.id} missing prompt`);
    assert.ok(q.hint && q.hint.length > 10, `Q${q.id} missing hint`);
    assert.ok(Array.isArray(q.syntaxBreakdown) && q.syntaxBreakdown.length >= 2, `Q${q.id} missing breakdown`);
    assert.ok(q.oralDefense && q.oralDefense.length > 20, `Q${q.id} missing oralDefense`);

    const verdict = checkExamAnswer({
      query: q.solutionSql,
      question: q,
      sessionId: sid
    });
    assert.strictEqual(
      verdict.passed,
      true,
      `Question #${q.id} (${q.title}) failed auto-check: ${verdict.error || verdict.feedback}`
    );
    assert.ok(
      verdict.userPreview && verdict.userPreview.count > 0,
      `Question #${q.id} produced 0 rows`
    );
  }

  // Wrong answer check: Q8 (LEFT JOIN + IS NULL) fails if student runs plain SELECT * FROM kasir
  const wrongQ8 = checkExamAnswer({
    query: 'SELECT id_kasir, nama_kasir FROM kasir;',
    question: SQL_EXAM_QUESTIONS[7],
    sessionId: sid
  });
  assert.strictEqual(wrongQ8.passed, false);
});

test('HTTP API: SQL terminal endpoints require login (401) and grade live terminal queries + clear command', async () => {
  const jwt = require('jsonwebtoken');
  const db = require('../server/db/database');
  const { JWT_SECRET } = require('../server/lib/userAuth');

  const app = express();
  app.use(express.json());
  app.use('/api', apiRoutes);
  const server = http.createServer(app);
  await new Promise(resolve => server.listen(0, resolve));
  const port = server.address().port;

  const testUserId = `usr_sqlhttp_${Date.now()}`;
  db.prepare(
    "INSERT INTO users (id, nim_or_email, name, password_hash, role) VALUES (?, ?, 'HTTP SQL User', 'hash', 'student')"
  ).run(testUserId, `${testUserId}@test.id`);
  const token = jwt.sign({ id: testUserId, nim_or_email: `${testUserId}@test.id`, name: 'HTTP SQL User', role: 'student' }, JWT_SECRET, { expiresIn: '1h' });
  const authHeaders = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

  try {
    // Questions list remains readable
    const qRes = await fetch(`http://localhost:${port}/api/sql/questions`);
    assert.strictEqual(qRes.status, 200);
    const qData = await qRes.json();
    assert.strictEqual(qData.total, 30);

    // Guest access to SQL terminal endpoints is rejected with 401
    const unauthSchema = await fetch(`http://localhost:${port}/api/sql/schema`);
    assert.strictEqual(unauthSchema.status, 401);

    const unauthExec = await fetch(`http://localhost:${port}/api/sql/execute`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: 'SHOW DATABASES;' })
    });
    assert.strictEqual(unauthExec.status, 401);

    // Authenticated schema starts with activeDb = null
    const schemaRes = await fetch(`http://localhost:${port}/api/sql/schema`, { headers: { Authorization: `Bearer ${token}` } });
    assert.strictEqual(schemaRes.status, 200);
    const schemaData = await schemaRes.json();
    assert.strictEqual(schemaData.activeDb, null);
    assert.strictEqual(schemaData.databases.length, 10);

    // Run USE db_toko; then CREATE OR REPLACE VIEW v_ringkas_nota; then SELECT * FROM v_ringkas_nota;
    const exec1 = await (
      await fetch(`http://localhost:${port}/api/sql/execute`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({ query: 'USE db_toko;' })
      })
    ).json();
    assert.strictEqual(exec1.success, true);
    assert.strictEqual(exec1.activeDb, 'db_toko');

    const exec2 = await (
      await fetch(`http://localhost:${port}/api/sql/execute`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({ query: SQL_EXAM_QUESTIONS[14].solutionSql })
      })
    ).json();
    assert.strictEqual(exec2.success, true);

    // Inspect created view, then submit Q15 from live session without retyping CREATE VIEW!
    const exec3 = await (
      await fetch(`http://localhost:${port}/api/sql/execute`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({ query: 'SELECT * FROM v_ringkas_nota;' })
      })
    ).json();
    assert.strictEqual(exec3.success, true);

    const checkQ15 = await (
      await fetch(`http://localhost:${port}/api/sql/check`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({ questionId: 15, query: 'SELECT * FROM v_ringkas_nota;', fromLiveSession: true })
      })
    ).json();
    assert.strictEqual(checkQ15.passed, true, checkQ15.feedback || checkQ15.error);

    // Command `clear` wipes terminalHistory while keeping activeDb and created VIEW intact
    const clearExec = await (
      await fetch(`http://localhost:${port}/api/sql/execute`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({ query: 'clear' })
      })
    ).json();
    assert.strictEqual(clearExec.success, true);
    assert.strictEqual(clearExec.cleared, true);

    const schemaAfterClear = await (
      await fetch(`http://localhost:${port}/api/sql/schema`, { headers: { Authorization: `Bearer ${token}` } })
    ).json();
    assert.strictEqual(schemaAfterClear.terminalHistory.length, 0);
    assert.strictEqual(schemaAfterClear.activeDb, 'db_toko');
    assert.ok(schemaAfterClear.schema.v_ringkas_nota);
  } finally {
    db.prepare('DELETE FROM users WHERE id = ?').run(testUserId);
    server.close();
  }
});
