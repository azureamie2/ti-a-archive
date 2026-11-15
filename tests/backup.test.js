const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

test('Backup directory contains all 8 original explanation files with valid contents', () => {
  const backupDir = path.join(__dirname, '../server/db/data/backup');
  const files = [
    'alproExplanations.js',
    'arsikomExplanations.js',
    'basdatExplanations.js',
    'bindoExplanations.js',
    'ketkomExplanations.js',
    'matdasExplanations.js',
    'pancasilaExplanations.js',
    'psiExplanations.js'
  ];

  for (const file of files) {
    const backupPath = path.join(backupDir, file);
    assert.strictEqual(fs.existsSync(backupPath), true, `Missing backup: ${file}`);
    const backupContent = fs.readFileSync(backupPath, 'utf8');
    assert.ok(backupContent.length > 5000, `Backup file too small: ${file}`);
    const mod = require(backupPath);
    const chapters = Array.isArray(mod) ? mod : (mod[file.replace('.js', '')] || mod.explanations || Object.values(mod)[0]);
    assert.ok(Array.isArray(chapters) && chapters.length >= 4, `Invalid backup export in ${file}`);
  }
});
