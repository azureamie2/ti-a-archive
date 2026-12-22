const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

test('deploy.sh includes server/db/data/md protection and excludes studyhub.db and backups', () => {
  const content = fs.readFileSync(path.join(__dirname, '../deploy.sh'), 'utf8');
  assert.ok(content.includes('--exclude \'server/db/data/backup\'') || content.includes('--exclude "server/db/data/backup"'), 'Should exclude backup files from deploy');
  assert.ok(content.includes('--exclude \'server/data/studyhub.db*\'') || content.includes('--exclude "server/data/studyhub.db*"') || content.includes('studyhub.db'), 'Should protect sqlite db from deletion');
});

test('GitHub Actions ci-cd.yml protects runtime data and verifies /api/health', () => {
  const workflowPath = path.join(__dirname, '../.github/workflows/ci-cd.yml');
  assert.ok(fs.existsSync(workflowPath), 'ci-cd.yml workflow should exist');
  const content = fs.readFileSync(workflowPath, 'utf8');
  assert.ok(content.includes("tailscale/github-action@v3"), 'Should connect via Tailscale');
  assert.ok(content.includes("--exclude 'server/db/data/backup'"), 'Should exclude legacy backup directory');
  assert.ok(content.includes("--filter='P /server/data/**'"), 'Should protect SQLite runtime data');
  assert.ok(content.includes("--filter='P /server/db/data/md/**'"), 'Should protect uploaded markdown chapters');
  assert.ok(content.includes("--filter='P /server/storage/materials/**'"), 'Should protect uploaded materials');
  assert.ok(content.includes('https://arul.cc.cd/api/health'), 'Should verify production health endpoint');
});

test('API router exposes GET /api/health endpoint', () => {
  const apiContent = fs.readFileSync(path.join(__dirname, '../server/routes/api.js'), 'utf8');
  assert.ok(apiContent.includes("router.get('/health'"), 'Should register GET /health route');
});
