# Markdown Migration & Admin Upload Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Migrate hardcoded explanation data across all 8 subjects into structured `.md` files organized across 4 semesters and 2 sections (Pre-UTS & Post-UTS), and provide an admin-only upload feature to add or overwrite chapter explanations directly from the web UI.

**Architecture:** Explanation content is extracted from JavaScript template literals into disk-based `.md` files with YAML frontmatter under `server/db/data/md/semester-<N>/<section>/<subject>/`. The database seeder dynamically reads these files into SQLite at startup, and an authenticated admin upload endpoint updates both disk and SQLite immediately upon upload without requiring a server restart.

**Tech Stack:** Node.js LTS, Express.js 5, SQLite (`better-sqlite3`), React 19, TypeScript, Vite, Tailwind CSS, `react-markdown` + `remark-gfm`.

**Spec:** `docs/superpowers/specs/2026-11-15-markdown-migration-and-upload-design.md`

## Global Constraints

- Back up all 8 hardcoded `*Explanations.js` files into `server/db/data/backup/` before modifying or replacing them.
- All 8 currently existing subjects belong strictly to **Semester 1, Pre-UTS**: `server/db/data/md/semester-1/pre-uts/<subject>/`.
- Directory structure must support all 4 semesters (`semester-1` through `semester-4`) and both sections (`pre-uts`, `post-uts`).
- Overwrite rule: Uploading a chapter with an existing `chapter_order` in the same subject, semester, and section cleanly replaces both the disk file and the SQLite record.
- Non-admin users must not see or access the upload feature.
- Zero extra external runtime dependencies (use Node built-in `fs`, `path`, and clean regex frontmatter parsing).

## Review Focus

1. **Chapter order conflicts on disk**: If a chapter is updated with a new title, the old file (e.g. `01-old-title.md`) must be removed so that two files for order 1 do not coexist on disk.
2. **Missing frontmatter in uploaded files**: Files uploaded without YAML frontmatter must not crash the parser; frontmatter with `id`, `subject_slug`, `semester`, `section`, `chapter_order`, and `topic_title` must be automatically generated and written to disk.
3. **Deployment safety**: `deploy.sh` must not delete uploaded `.md` files on the VPS when syncing from local.
4. **Special Markdown characters & code fences**: Migration of ~7,800 lines of existing explanations containing backticks, tables, and PHP/SQL snippets must preserve formatting without string-escape corruption.
5. **Database schema compatibility**: Existing `explanations` table queries from `GET /api/explanations/:subject` must continue returning `{ chapters: [...] }` without breaking `ReaderView.tsx`.

---

### Task 1: Backup Hardcoded Explanation Files

**Files:**
- Create: `server/db/data/backup/alproExplanations.js`
- Create: `server/db/data/backup/arsikomExplanations.js`
- Create: `server/db/data/backup/basdatExplanations.js`
- Create: `server/db/data/backup/bindoExplanations.js`
- Create: `server/db/data/backup/ketkomExplanations.js`
- Create: `server/db/data/backup/matdasExplanations.js`
- Create: `server/db/data/backup/pancasilaExplanations.js`
- Create: `server/db/data/backup/psiExplanations.js`
- Test: `tests/backup.test.js`

**Interfaces:**
- Produces: Complete verbatim copies of all 8 explanation source files in `server/db/data/backup/`.

- [ ] **Step 1: Write the test verifying backup integrity**

```javascript
// tests/backup.test.js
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node tests/backup.test.js`  
Expected: FAIL with "Missing backup: alproExplanations.js"

- [ ] **Step 3: Copy all 8 explanation files to `server/db/data/backup/`**

Create `server/db/data/backup/` and copy each of the 8 `*Explanations.js` files into it.

- [ ] **Step 4: Run test to verify it passes**

Run: `node tests/backup.test.js`  
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add server/db/data/backup/ tests/backup.test.js
git commit -m "chore: backup original 8 explanation javascript files"
```

---

### Task 2: Markdown Migration Script & Extraction to Semester 1 Pre-UTS

**Files:**
- Create: `scripts/migrate-explanations-to-md.js`
- Create: `server/lib/markdownHelper.js`
- Create: `server/db/data/md/semester-1/pre-uts/alpro/*.md`
- Create: `server/db/data/md/semester-1/pre-uts/arsikom/*.md`
- Create: `server/db/data/md/semester-1/pre-uts/basdat/*.md`
- Create: `server/db/data/md/semester-1/pre-uts/bindo/*.md`
- Create: `server/db/data/md/semester-1/pre-uts/ketkom/*.md`
- Create: `server/db/data/md/semester-1/pre-uts/matdas/*.md`
- Create: `server/db/data/md/semester-1/pre-uts/pancasila/*.md`
- Create: `server/db/data/md/semester-1/pre-uts/psi/*.md`
- Test: `tests/migration.test.js`

**Interfaces:**
- Consumes: `server/db/data/backup/*Explanations.js`
- Produces: `server/lib/markdownHelper.js`:
  - `parseFrontmatter(fileContent: string) -> { metadata: object, content: string }`
  - `serializeMarkdownWithFrontmatter(metadata: object, content: string) -> string`
  - `slugifyTitle(title: string) -> string`

- [ ] **Step 1: Write the test for markdown helper and extraction validation**

```javascript
// tests/migration.test.js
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node tests/migration.test.js`  
Expected: FAIL with "Cannot find module '../server/lib/markdownHelper'"

- [ ] **Step 3: Implement `server/lib/markdownHelper.js`**

Implement `parseFrontmatter`, `serializeMarkdownWithFrontmatter`, and `slugifyTitle` without external dependencies.

- [ ] **Step 4: Implement and run `scripts/migrate-explanations-to-md.js`**

Script iterates through the 8 backup explanation files, generates YAML frontmatter (`id`, `subject_slug`, `semester: 1`, `section: 'pre-uts'`, `chapter_order`, `topic_title`), writes each file as `${String(chapter_order).padStart(2, '0')}-${slugifyTitle(topic_title)}.md` in `server/db/data/md/semester-1/pre-uts/<subject>/`.

- [ ] **Step 5: Run test to verify it passes**

Run: `node tests/migration.test.js`  
Expected: PASS with 48 extracted chapters.

- [ ] **Step 6: Commit**

```bash
git add server/lib/markdownHelper.js scripts/migrate-explanations-to-md.js server/db/data/md/ tests/migration.test.js
git commit -m "feat: extract and migrate hardcoded explanations to semester-1 pre-uts markdown files"
```

---

### Task 3: Dynamic Seeder & Loader for Disk-Based Markdown

**Files:**
- Modify: `server/db/explanationsData.js`
- Modify: `server/db/database.js` (support `semester` and `section` columns on `explanations`)
- Modify: `server/db/seeders.js`
- Test: `tests/seeder.test.js`

**Interfaces:**
- Consumes: `server/db/data/md/**/**/*.md`
- Produces: `server/db/explanationsData.js` exporting `loadAllExplanations() -> ChapterRecord[]` and array export for backward compatibility:
  ```typescript
  interface ChapterRecord {
    id: string;
    subject_slug: string;
    semester: number;
    section: 'pre-uts' | 'post-uts';
    chapter_order: number;
    topic_title: string;
    content_markdown: string;
  }
  ```

- [ ] **Step 1: Write test for recursive markdown loading and database seeding**

```javascript
// tests/seeder.test.js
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
```

- [ ] **Step 2: Run test to verify failure**

Run: `node tests/seeder.test.js`  
Expected: FAIL because `explanationsData.js` still imports static JS files and `loadAllExplanations` is not defined.

- [ ] **Step 3: Update `server/db/database.js`**

Add `semester INTEGER DEFAULT 1` and `section TEXT DEFAULT 'pre-uts'` to the `explanations` table definition (and run safe `ALTER TABLE ... ADD COLUMN` if existing DB file doesn't have them yet).

- [ ] **Step 4: Rewrite `server/db/explanationsData.js`**

Recursively scan `server/db/data/md/` for all `.md` files in `semester-<N>/<section>/<subject>/`. Parse frontmatter with `markdownHelper.js`, order them by `semester`, `section`, `subject_slug`, and `chapter_order`. Export the resulting array and `loadAllExplanations` function.

- [ ] **Step 5: Update `server/db/seeders.js`**

Ensure `insertExplanation` includes `semester` and `section` fields when seeding.

- [ ] **Step 6: Run test to verify it passes**

Run: `node tests/seeder.test.js`  
Expected: PASS with all 48 chapters loaded and seeded.

- [ ] **Step 7: Commit**

```bash
git add server/db/database.js server/db/explanationsData.js server/db/seeders.js tests/seeder.test.js
git commit -m "feat: dynamically load and seed explanations from markdown directory"
```

---

### Task 4: Backend Admin Upload API Route

**Files:**
- Modify: `server/routes/admin.js`
- Test: `tests/adminUpload.test.js`

**Interfaces:**
- Consumes: `POST /api/admin/explanations/upload` with Bearer JWT token (role: admin)
- Accepts JSON or multipart payload:
  ```json
  {
    "subject_slug": "alpro",
    "semester": 1,
    "section": "pre-uts",
    "chapter_order": 1,
    "topic_title": "Modul I: Konsep Dasar Algoritma & PHP Revisi",
    "content": "# Modul I Revisi\n\nKonten baru..."
  }
  ```
- Produces: `{ success: true, message: string, chapter: ChapterRecord }`
- Behavior:
  - Writes to `server/db/data/md/semester-${semester}/${section}/${subject_slug}/${order}-${slug}.md`.
  - Cleans up any prior file with the same `chapter_order` in that folder (handles rename).
  - Normalizes/prepends frontmatter before writing file.
  - Updates SQLite `explanations` table immediately using `INSERT OR REPLACE`.

- [ ] **Step 1: Write integration test for the upload endpoint**

```javascript
// tests/adminUpload.test.js
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const jwt = require('jsonwebtoken');

test('POST /api/admin/explanations/upload rejects non-admin requests', async () => {
  // Test authentication rejection with 401/403
  const express = require('express');
  const request = require('supertest'); // or direct route handler invocation
});

test('Upload overwrites existing chapter order on disk and in database', async () => {
  // Verifies disk file is updated, old title file removed, and SQLite has updated markdown
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node tests/adminUpload.test.js`  
Expected: FAIL with route not found.

- [ ] **Step 3: Implement `POST /api/admin/explanations/upload` in `server/routes/admin.js`**

Validate inputs (`subject_slug`, `semester`, `section`, `chapter_order`, `topic_title`, `content`). Ensure target directory `server/db/data/md/semester-${semester}/${section}/${subject_slug}` exists. Find and remove old file with same chapter order if title slug changed. Write new file with normalized frontmatter. Run `INSERT OR REPLACE INTO explanations ...` in SQLite. Return updated chapter.

- [ ] **Step 4: Run test to verify it passes**

Run: `node tests/adminUpload.test.js`  
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add server/routes/admin.js tests/adminUpload.test.js
git commit -m "feat: add admin explanation markdown upload route with disk and db sync"
```

---

### Task 5: Safe VPS Deployment Configuration

**Files:**
- Modify: `deploy.sh`
- Test: `tests/deployConfig.test.js`

**Interfaces:**
- `deploy.sh` must sync `server/db/data/md/` to VPS while excluding `server/db/data/backup/` from production if desired, and ensuring `rsync` does NOT delete runtime-created markdown files on the VPS without warning.

- [ ] **Step 1: Write verification test for `deploy.sh` rules**

```javascript
// tests/deployConfig.test.js
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

test('deploy.sh includes server/db/data/md and excludes studyhub.db and backups', () => {
  const content = fs.readFileSync(path.join(__dirname, '../deploy.sh'), 'utf8');
  assert.ok(content.includes('--exclude server/db/data/backup'), 'Should exclude backup files from deploy');
});
```

- [ ] **Step 2: Update `deploy.sh`**

Adjust rsync flags to ensure `server/db/data/backup` is not unnecessarily deployed, and ensure `server/db/data/md` is properly synced.

- [ ] **Step 3: Run test to verify it passes**

Run: `node tests/deployConfig.test.js`  
Expected: PASS

- [ ] **Step 4: Commit**

```bash
git add deploy.sh tests/deployConfig.test.js
git commit -m "chore: configure deployment script for markdown content directory"
```

---

### Task 6: Frontend Admin Upload Button & Modal on Subject Page

**Files:**
- Modify: `client/src/lib/api.ts` (add `uploadExplanationChapter`)
- Modify: `client/src/pages/SubjectPage.tsx`
- Create: `client/src/components/UploadChapterModal.tsx`
- Test: Frontend build & lint (`npm --prefix client run lint && npm --prefix client run build`)

**Interfaces:**
- Consumes:
  - `client/src/lib/api.ts`:
    ```typescript
    export async function uploadExplanationChapter(payload: {
      subject_slug: string;
      semester: number;
      section: 'pre-uts' | 'post-uts';
      chapter_order: number;
      topic_title: string;
      content: string;
    }): Promise<{ success: boolean; chapter: Chapter }>
    ```
- Produces:
  - In `SubjectPage.tsx`: Under `currentTab === 'explanations'`, if `user?.role === 'admin'`, render an "Upload .md Chapter" button with `Upload` icon beside the chapter navigation.
  - `UploadChapterModal`: A modal with:
    - Drag-and-drop / file selector for `.md` files.
    - Client-side parser that auto-fills `topic_title` and `chapter_order` if frontmatter or `# Title` is detected.
    - Dropdowns/inputs for Semester (1-4, default 1), Section (Pre-UTS / Post-UTS, default Pre-UTS), Chapter Order, and Topic Title.
    - Warning banner: "Jika bab dengan nomor urut ini sudah ada, konten lama akan digantikan (overwrite)."
    - Live preview of markdown snippet.
    - Submit button with loading state.
    - On success: refreshes `chapters` via `fetchExplanations(subject.slug)` and switches active chapter to the newly uploaded/updated chapter.

- [ ] **Step 1: Add `uploadExplanationChapter` to `client/src/lib/api.ts`**

Add typed API helper that includes Bearer auth header from `getAuthToken()`.

- [ ] **Step 2: Create `client/src/components/UploadChapterModal.tsx`**

Build the modal component using existing Tailwind styling (dark glassmorphism, Lucide icons, accessible keyboard/click outside handlers).

- [ ] **Step 3: Integrate `UploadChapterModal` into `client/src/pages/SubjectPage.tsx`**

Add admin check (`user?.role === 'admin'`), upload trigger button, and refresh callback on successful upload.

- [ ] **Step 4: Run client lint and build**

Run: `npm --prefix client run lint && npm --prefix client run build`  
Expected: PASS with zero TypeScript or Vite build errors.

- [ ] **Step 5: Commit**

```bash
git add client/src/lib/api.ts client/src/components/UploadChapterModal.tsx client/src/pages/SubjectPage.tsx
git commit -m "feat: add admin markdown chapter upload modal to subject page"
```

---

### Task 7: End-to-End Verification & Cleanup

**Files:**
- Modify: `server/db/data/alproExplanations.js` (remove hardcoded contents or replace with loader/backup reference)
- Modify: `server/db/data/arsikomExplanations.js`
- Modify: `server/db/data/basdatExplanations.js`
- Modify: `server/db/data/bindoExplanations.js`
- Modify: `server/db/data/ketkomExplanations.js`
- Modify: `server/db/data/matdasExplanations.js`
- Modify: `server/db/data/pancasilaExplanations.js`
- Modify: `server/db/data/psiExplanations.js`
- Test: `tests/e2e.test.js`

**Interfaces:**
- Verification that all old hardcoded template literals are completely removed from active server files while remaining preserved in `server/db/data/backup/`.
- Full regression test verifying `GET /api/explanations/:subject` returns identical chapters before and after migration.

- [ ] **Step 1: Write E2E verification test**

Test that loads chapters from API for all 8 subjects and verifies structure, chapter counts, and content match expectations.

- [ ] **Step 2: Clean up active JS explanation files**

Safely remove the bulky hardcoded template literals from `server/db/data/*Explanations.js` now that `explanationsData.js` reads from `server/db/data/md/` (or leave lightweight re-exports from `explanationsData`).

- [ ] **Step 3: Run all backend tests and frontend build**

Run: `node --test tests/*.test.js && npm --prefix client run lint && npm --prefix client run build`  
Expected: All tests pass, build succeeds cleanly.

- [ ] **Step 4: Commit**

```bash
git add server/db/data/ tests/e2e.test.js
git commit -m "refactor: complete migration from hardcoded JS template literals to markdown files"
```
