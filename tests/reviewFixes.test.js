const test = require('node:test');
const assert = require('node:assert');
const express = require('express');
const http = require('http');

const adminRoutes = require('../server/routes/admin');
const apiRoutes = require('../server/routes/api');
const db = require('../server/db/database');
const { parseFrontmatter, serializeMarkdownWithFrontmatter } = require('../server/lib/markdownHelper');
const { loadAllExplanations } = require('../server/db/explanationsData');
const seedDatabase = require('../server/db/seeders');

const ADMIN_KEY = process.env.ADMIN_SECRET_KEY || 'studyhub-admin-secret-2026';

function createTestServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));
  app.use('/api', apiRoutes);
  app.use('/api/admin', adminRoutes);
  return app;
}

test('POST /api/admin/explanations/upload rejects invalid subject_slug', async () => {
  const app = createTestServer();
  const server = http.createServer(app);
  await new Promise(resolve => server.listen(0, resolve));
  const port = server.address().port;

  try {
    const res = await fetch(`http://localhost:${port}/api/admin/explanations/upload`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-key': ADMIN_KEY
      },
      body: JSON.stringify({
        subject_slug: 'invalid_subject_xyz',
        chapter_order: 1,
        topic_title: 'Bad Subject Test',
        content: '# Test'
      })
    });

    assert.strictEqual(res.status, 400);
    const data = await res.json();
    assert.ok(data.error.includes('Mata kuliah'));
  } finally {
    server.close();
  }
});

test('POST /api/admin/restore succeeds with explanations lacking semester/section columns', async () => {
  const app = createTestServer();
  const server = http.createServer(app);
  await new Promise(resolve => server.listen(0, resolve));
  const port = server.address().port;

  const testSubjSlug = 'test_restore_subj';

  try {
    const backupPayload = {
      subjects: [{
        id: 'subj_test_restore',
        slug: testSubjSlug,
        name: 'Test Restore Subject',
        icon: 'Code2',
        accent: 'emerald',
        description: 'Testing restore',
        order_index: 99
      }],
      explanations: [{
        id: 'exp_test_restore_ch1',
        subject_slug: testSubjSlug,
        topic_title: 'Bab 1 Test',
        chapter_order: 1,
        content_markdown: '# Content'
      }],
      questions: [],
      materials: []
    };

    const res = await fetch(`http://localhost:${port}/api/admin/restore`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-key': ADMIN_KEY
      },
      body: JSON.stringify(backupPayload)
    });

    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.success, true);
  } finally {
    try {
      db.prepare('DELETE FROM explanations WHERE subject_slug = ?').run(testSubjSlug);
      db.prepare('DELETE FROM subjects WHERE slug = ?').run(testSubjSlug);
    } catch (e) {}
    server.close();
  }
});

test('parseFrontmatter unescapes inner quotes from serialized markdown', () => {
  const meta = {
    id: 'test_quotes',
    topic_title: 'Modul "PHP" & \'Web\''
  };
  const serialized = serializeMarkdownWithFrontmatter(meta, '# Hello');
  const parsed = parseFrontmatter(serialized);
  assert.strictEqual(parsed.metadata.topic_title, 'Modul "PHP" & \'Web\'');
});
