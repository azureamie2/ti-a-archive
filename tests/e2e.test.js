const test = require('node:test');
const assert = require('node:assert');
const express = require('express');
const http = require('http');

const apiRoutes = require('../server/routes/api');
const seedDatabase = require('../server/db/seeders');

function createApiServer() {
  const app = express();
  app.use(express.json());
  app.use('/api', apiRoutes);
  return app;
}

test('E2E: seedDatabase and GET /api/explanations/:subject returns all chapters for all 8 subjects', async () => {
  seedDatabase();

  const app = createApiServer();
  const server = http.createServer(app);
  await new Promise(resolve => server.listen(0, resolve));
  const port = server.address().port;

  const expectedCounts = {
    alpro: 7,
    arsikom: 5,
    basdat: 5,
    bindo: 8,
    ketkom: 5,
    matdas: 9,
    pancasila: 5,
    psi: 4
  };

  try {
    for (const [slug, count] of Object.entries(expectedCounts)) {
      const res = await fetch(`http://localhost:${port}/api/explanations/${slug}`);
      assert.strictEqual(res.status, 200, `Failed for subject ${slug}`);
      const data = await res.json();
      assert.ok(Array.isArray(data.chapters), `chapters is not an array for ${slug}`);
      assert.strictEqual(data.chapters.length, count, `Chapter count mismatch for ${slug}: expected ${count}, got ${data.chapters.length}`);

      for (let i = 0; i < data.chapters.length; i++) {
        const ch = data.chapters[i];
        assert.strictEqual(ch.subject_slug, slug);
        assert.strictEqual(ch.chapter_order, i + 1);
        assert.ok(ch.topic_title && ch.topic_title.length > 0);
        assert.ok(ch.content_markdown && ch.content_markdown.length > 50);
      }
    }
  } finally {
    server.close();
  }
});
