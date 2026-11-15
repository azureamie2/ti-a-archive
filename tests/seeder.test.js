const test = require('node:test');
const assert = require('node:assert');
const { loadAllExplanations } = require('../server/db/explanationsData');
const db = require('../server/db/database');
const seedDatabase = require('../server/db/seeders');

test('loadAllExplanations returns 48 chapters with full markdown and metadata', () => {
  const chapters = loadAllExplanations();
  assert.strictEqual(chapters.length, 48);
  const alproCh1 = chapters.find(c => c.subject_slug === 'alpro' && c.chapter_order === 1);
  assert.ok(alproCh1);
  assert.strictEqual(alproCh1.semester, 1);
  assert.strictEqual(alproCh1.section, 'pre-uts');
  assert.ok(alproCh1.content_markdown.includes('# Modul I'));
});

test('seedDatabase seeds explanations table from markdown files', () => {
  seedDatabase();
  const rows = db.prepare('SELECT COUNT(*) as count FROM explanations').get();
  assert.strictEqual(rows.count >= 48, true);

  const alproRows = db.prepare('SELECT * FROM explanations WHERE subject_slug = ? ORDER BY chapter_order ASC').all('alpro');
  assert.strictEqual(alproRows.length, 7);
  assert.strictEqual(alproRows[0].topic_title.includes('Modul I'), true);
  assert.ok(alproRows[0].content_markdown.length > 100);
});
