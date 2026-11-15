const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const express = require('express');
const http = require('http');

const adminRoutes = require('../server/routes/admin');
const db = require('../server/db/database');
const { parseFrontmatter } = require('../server/lib/markdownHelper');

const ADMIN_KEY = process.env.ADMIN_SECRET_KEY || 'studyhub-admin-secret-2026';

function createTestServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));
  app.use('/api/admin', adminRoutes);
  return app;
}

test('POST /api/admin/explanations/upload rejects unauthorized request', async () => {
  const app = createTestServer();
  const server = http.createServer(app);
  await new Promise(resolve => server.listen(0, resolve));
  const port = server.address().port;

  try {
    const res = await fetch(`http://localhost:${port}/api/admin/explanations/upload`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        subject_slug: 'alpro',
        chapter_order: 1,
        topic_title: 'Test',
        content: '# Test'
      })
    });
    assert.strictEqual(res.status, 403);
  } finally {
    server.close();
  }
});

test('POST /api/admin/explanations/upload writes disk file and updates SQLite', async () => {
  const app = createTestServer();
  const server = http.createServer(app);
  await new Promise(resolve => server.listen(0, resolve));
  const port = server.address().port;

  const testTitle = 'Modul I: Konsep Dasar Algoritma Revisi Test';
  const testContent = '# Modul I: Konsep Dasar Algoritma Revisi Test\n\nIni adalah konten pembaharuan untuk testing.';

  try {
    const res = await fetch(`http://localhost:${port}/api/admin/explanations/upload`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-key': ADMIN_KEY
      },
      body: JSON.stringify({
        subject_slug: 'alpro',
        semester: 1,
        section: 'pre-uts',
        chapter_order: 1,
        topic_title: testTitle,
        content: testContent
      })
    });

    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.success, true);
    assert.strictEqual(data.chapter.topic_title, testTitle);

    // Verify in SQLite
    const row = db.prepare('SELECT * FROM explanations WHERE subject_slug = ? AND chapter_order = ?').get('alpro', 1);
    assert.ok(row);
    assert.strictEqual(row.topic_title, testTitle);
    assert.ok(row.content_markdown.includes('Ini adalah konten pembaharuan untuk testing.'));

    // Verify on disk
    const targetDir = path.join(__dirname, '../server/db/data/md/semester-1/pre-uts/alpro');
    const files = fs.readdirSync(targetDir);
    const ch1Files = files.filter(f => f.startsWith('01-'));
    // Must be exactly one file for chapter 1 (old file removed on rename/overwrite)
    assert.strictEqual(ch1Files.length, 1);
    const writtenContent = fs.readFileSync(path.join(targetDir, ch1Files[0]), 'utf8');
    const parsed = parseFrontmatter(writtenContent);
    assert.strictEqual(parsed.metadata.topic_title, testTitle);
    assert.strictEqual(parsed.metadata.chapter_order, 1);
    assert.strictEqual(parsed.metadata.subject_slug, 'alpro');
    assert.ok(parsed.content.includes('Ini adalah konten pembaharuan untuk testing.'));
  } finally {
    server.close();
  }
});
