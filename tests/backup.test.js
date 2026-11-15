const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

test('Backup directory contains all 8 original explanation files with matching content', () => {
  const backupDir = path.join(__dirname, '../server/db/data/backup');
  const sourceDir = path.join(__dirname, '../server/db/data');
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
    const sourceContent = fs.readFileSync(path.join(sourceDir, file), 'utf8');
    const backupContent = fs.readFileSync(backupPath, 'utf8');
    assert.strictEqual(backupContent, sourceContent, `Content mismatch in backup: ${file}`);
  }
});
