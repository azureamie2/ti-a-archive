# Design Document: Markdown Migration & Admin Upload for Explanations

**Date:** 2026-11-15  
**Topic:** Migration from hardcoded JavaScript explanation data to Markdown (`.md`) files with Admin upload capability on subject pages.

---

## 1. Intent & The Why

Currently, all explanation content across 8 subjects (~7,863 lines of Markdown strings) is hardcoded inside JavaScript files located in `server/db/data/*Explanations.js` as multiline template literals.
This architecture has significant drawbacks:
- Editing requires modifying JavaScript source code, risking syntax breakages.
- Git diffs mix code logic with prose.
- Authors lack standard Markdown tooling (syntax highlighting, linting, preview).
- Adding or updating chapters requires redeploying code rather than updating content files.

The goal is to:
1. **Completely migrate** all explanation content from hardcoded JavaScript objects into native `.md` files.
2. **Back up** all original hardcoded JS explanation files into a secure backup directory before removing/replacing them.
3. **Make disk-based `.md` files the source of truth**, with the database seeder dynamically loading them into SQLite at startup/seed time.
4. **Provide an Admin-only "Upload .md" interface** directly on the subject page (`/subject/:slug?tab=explanations`), enabling administrators to upload `.md` files directly.
5. **Support overwrite behavior**: Uploading a chapter with an existing chapter order or slug replaces the existing chapter content on disk and in the database.
6. **Preserve full deployment workflow**: Files can be committed to Git, pushed to GitHub, pulled onto the VPS (`root@100.121.100.102`), and automatically seeded on start.

---

## 2. Goals, Non-Goals, & Anti-Goals

### Goals
- **Safe Migration**: Create an automated migration script that reads the existing 8 JS files, backs them up to `server/db/data/backup/`, and extracts every chapter into formatted `.md` files under `server/db/data/md/<subject_slug>/`.
- **Structured Metadata**: Use YAML frontmatter or standard filename conventions (`XX-topic-slug.md`) with frontmatter (`id`, `topic_title`, `chapter_order`, `subject_slug`) so metadata and content are cleanly separated in `.md` files.
- **Dynamic Seeder**: Refactor `server/db/explanationsData.js` to scan `server/db/data/md/` recursively, parse `.md` files, and produce the array of explanation objects required by `server/db/seeders.js`.
- **Admin Upload API**: Add `POST /api/admin/explanations/upload` protected by `adminAuth` middleware. It accepts uploaded `.md` files (or markdown text + metadata), validates them, writes them to `server/db/data/md/<subject_slug>/`, and updates SQLite immediately.
- **Admin Subject UI**: On `/subject/:slug?tab=explanations`, if an authenticated user has `role === 'admin'`, render an "Upload Chapter (.md)" action button. Clicking opens a modal allowing file drag-and-drop/selection, chapter title & order configuration, preview, and submission.
- **Immediate Reflection**: After upload, reload the subject's chapter list and reader view instantly without needing a full application rebuild.

### Non-Goals
- Changing quiz questions storage (`questionsData.js`) or study materials storage (`server/storage/materials/`).
- Bypassing the SQLite database for queries: the frontend continues fetching structured data via `GET /api/explanations/:subject`.
- Public editing: non-admin users cannot upload or edit chapters.

### Anti-Goals
- **Data Loss**: Never delete or overwrite files without verified backups.
- **Downtime / Schema Incompatibility**: The API response format `{ chapters: [...] }` and `Chapter` TypeScript interface must remain 100% compatible with existing frontend components (`ReaderView.tsx`).

---

## 3. Architecture & Technical Decisions

### 3.1 Content Organization on Disk (4 Semesters, Pre-UTS & Post-UTS)
All migrated explanation files will reside in a structured multi-semester hierarchy:
```
server/db/data/
  backup/
    alproExplanations.js
    arsikomExplanations.js
    basdatExplanations.js
    bindoExplanations.js
    ketkomExplanations.js
    matdasExplanations.js
    pancasilaExplanations.js
    psiExplanations.js
  md/
    semester-1/
      pre-uts/
        alpro/
          01-konsep-dasar-algoritma-php.md
          02-tipe-data-dasar-dan-array.md
          ...
        arsikom/
        basdat/
        bindo/
        ketkom/
        matdas/
        pancasila/
        psi/
      post-uts/
        alpro/
        basdat/
        ...
    semester-2/
      pre-uts/
      post-uts/
    semester-3/
      pre-uts/
      post-uts/
    semester-4/
      pre-uts/
      post-uts/
```

The 8 backed-up hardcoded files are strictly migrated to `server/db/data/md/semester-1/pre-uts/<subject>/`.

### 3.2 File Format & Frontmatter
Each `.md` file contains YAML frontmatter followed by Markdown body:
```markdown
---
id: exp_alpro_modul1
subject_slug: alpro
semester: 1
section: pre-uts
chapter_order: 1
topic_title: "Modul I: Konsep Dasar Algoritma & PHP"
---

# Modul I: Konsep Dasar Algoritma & PHP
...
```
A lightweight, dependency-free regex parser handles parsing in Node.js (extracting `---` delimiter blocks).

### 3.3 Dynamic Seeder (`explanationsData.js`)
Instead of importing static JS files, `server/db/explanationsData.js` will:
1. Scan `server/db/data/md/` recursively across all semesters (`semester-1` to `semester-4`) and sections (`pre-uts`, `post-uts`).
2. Read and parse frontmatter (`id`, `subject_slug`, `semester`, `section`, `chapter_order`, `topic_title`) and body (`content_markdown`).
3. Return the array of chapter objects sorted by `semester`, `section`, `subject_slug`, and `chapter_order`.
4. Ensure SQLite table `explanations` supports `semester` (INTEGER) and `section` (TEXT) columns (or preserves backward compatibility for existing queries).
5. Fall back safely to empty array if directory doesn't exist yet, logging clear warnings.

### 3.4 Backend Admin Upload Route (`server/routes/admin.js`)
Endpoint: `POST /api/admin/explanations/upload`
- **Auth**: Protected by existing `adminAuth` middleware.
- **Payload**: Accepts `multipart/form-data` or JSON containing:
  - `subject_slug` (string, required)
  - `semester` (number, default 1, range 1-4)
  - `section` (string, default 'pre-uts', either 'pre-uts' or 'post-uts')
  - `chapter_order` (number, required)
  - `topic_title` (string, required or auto-extracted from frontmatter/first `#` header)
  - `content` / file (raw markdown or uploaded `.md` file)
- **Deterministic ID & Overwrite Resolution (Builder Call)**:
  - Chapter ID is deterministically set to `exp_${subject_slug}_s${semester}_${section}_ch${chapter_order}` (or matches existing chapter ID if one already exists).
  - Any previous `.md` file with the same `chapter_order` prefix in `server/db/data/md/semester-${semester}/${section}/${subject_slug}/` is removed so filename changes do not leave stale duplicate files.
  - The content is normalized: if frontmatter is missing, frontmatter with `id`, `subject_slug`, `semester`, `section`, `chapter_order`, and `topic_title` is serialized and prepended to the Markdown file before saving to disk.
  - Disk file and SQLite row are updated atomically in the same operation, ensuring 100% consistency.
- **Processing**:
  1. Validates subject slug, semester (1-4), and section ('pre-uts' | 'post-uts').
  2. Resolves deterministic ID and cleans up old file for that chapter order if title slug changed.
  3. Writes normalized `.md` file with frontmatter to `server/db/data/md/semester-${semester}/${section}/${subject_slug}/<filename>`.
  4. Upserts into SQLite `explanations` table via `INSERT OR REPLACE INTO explanations ...`.
  5. Returns success status and updated chapter object.

### 3.5 Frontend Admin UI (`SubjectPage.tsx` / `ReaderView.tsx`)
- On `SubjectPage.tsx`, detect if `user?.role === 'admin'`.
- In the `explanations` tab (above or beside `ReaderView` table of contents), display an `Upload Chapter (.md)` button.
- Clicking opens a clean modal:
  - File picker accepting `.md` files.
  - Automatically parses frontmatter on client if present (extracting title & order) or allows admin to manually enter/edit Chapter Order and Title.
  - Displays toggle/warning: "If a chapter with this order already exists, it will be overwritten."
  - Upload progress / submit button.
- Upon upload completion:
  - Shows success notification.
  - Calls `fetchExplanations(subject.slug)` to refresh chapters state.
  - Switches active chapter in `ReaderView` to the uploaded chapter.

---

## 4. Constraints & Deployment Compatibility

- **Git & VPS Sync**:
  - `server/db/data/md/` is tracked in git. Pushing `.md` files to GitHub and running `git pull` on the VPS makes changes available immediately.
  - On the VPS, uploading via the web UI writes directly to `server/db/data/md/<subject_slug>/` and updates SQLite in real-time.
  - In `deploy.sh`, `rsync` is updated to exclude deleting newly uploaded `.md` files or SQLite DB, ensuring local deploys never wipe production-uploaded content.
- **Runtime Integrity**:
  - The SQLite database remains the fast serving layer for reader traffic.
  - Starting the server on VPS automatically calls `seedDatabase()`, synchronizing any `.md` files from git into SQLite.
  - Web uploads update both the disk `.md` file and SQLite row immediately without requiring server restart.

---

## 5. Left to the Builder
- Helper utility for slugifying filenames (e.g. converting `Modul 1: Konsep Dasar` to `modul-1-konsep-dasar`).
- Frontmatter parser regex in `server/lib/markdownHelper.js` or inline parser.
- Modal animation and styling conforming to existing Tailwind UI aesthetic.
