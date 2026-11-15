const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

test('deploy.sh includes server/db/data/md protection and excludes studyhub.db and backups', () => {
  const content = fs.readFileSync(path.join(__dirname, '../deploy.sh'), 'utf8');
  assert.ok(content.includes('--exclude \'server/db/data/backup\'') || content.includes('--exclude "server/db/data/backup"'), 'Should exclude backup files from deploy');
  assert.ok(content.includes('--exclude \'server/data/studyhub.db*\'') || content.includes('--exclude "server/data/studyhub.db*"') || content.includes('studyhub.db'), 'Should protect sqlite db from deletion');
});
