const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { parseFrontmatter, serializeMarkdownWithFrontmatter, slugifyTitle } = require('../server/lib/markdownHelper');

test('slugifyTitle converts titles to clean filename slugs', () => {
  assert.strictEqual(slugifyTitle('Modul I: Konsep Dasar Algoritma & PHP'), 'modul-i-konsep-dasar-algoritma-php');
  assert.strictEqual(slugifyTitle('Bab 5: SQL DDL, DML, & DQL'), 'bab-5-sql-ddl-dml-dql');
});

test('serializeMarkdownWithFrontmatter and parseFrontmatter roundtrip correctly', () => {
  const meta = {
    id: 'exp_alpro_modul1',
    subject_slug: 'alpro',
    semester: 1,
    section: 'pre-uts',
    chapter_order: 1,
    topic_title: 'Modul I: Konsep Dasar'
  };
  const body = '# Hello World\n\nSample content with `code` and table.';
  const serialized = serializeMarkdownWithFrontmatter(meta, body);
  const parsed = parseFrontmatter(serialized);

  assert.deepStrictEqual(parsed.metadata, meta);
  assert.strictEqual(parsed.content.trim(), body.trim());
});

test('All 8 subjects are extracted into semester-1/pre-uts with matching chapter counts', () => {
  const baseDir = path.join(__dirname, '../server/db/data/md/semester-1/pre-uts');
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

  let totalChapters = 0;
  for (const [slug, count] of Object.entries(expectedCounts)) {
    const dir = path.join(baseDir, slug);
    assert.strictEqual(fs.existsSync(dir), true, `Directory missing: ${dir}`);
    const files = fs.readdirSync(dir).filter(f => f.endsWith('.md'));
    assert.strictEqual(files.length, count, `Chapter count mismatch for ${slug}: got ${files.length}, expected ${count}`);
    totalChapters += files.length;

    for (const f of files) {
      const content = fs.readFileSync(path.join(dir, f), 'utf8');
      const { metadata, content: mdBody } = parseFrontmatter(content);
      assert.strictEqual(metadata.subject_slug, slug);
      assert.strictEqual(metadata.semester, 1);
      assert.strictEqual(metadata.section, 'pre-uts');
      assert.strictEqual(typeof metadata.chapter_order, 'number');
      assert.strictEqual(typeof metadata.topic_title, 'string');
      assert.strictEqual(mdBody.length > 50, true, `Markdown content too short in ${f}`);
    }
  }
  assert.strictEqual(totalChapters, 48);
});
