# Multi-Semester Architecture, Universal Tools, & CBT Polish Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transform StudyHub into a 4-semester platform with Pre-UTS and Post-UTS sections, make PHP Training and SQL Sandbox universally accessible, rebrand the site copy from UTS-only to a full engineering study portal, and fix the CBT quiz selection color leakage bug.

**Architecture:** 
- A long-scroll homepage featuring Semesters 1 through 4, with sticky quick-jump anchor pills.
- Every semester contains two distinct, beautifully styled sub-sections: **"Pre-UTS"** and **"Post-UTS"**.
- Dedicated standalone routes `/tools/php` and `/tools/sql` integrated into top Navbar navigation and homepage quick-launch banner.
- CBT quiz option selection refactored to use neutral active selection highlights during quiz flow, deferring green/red validation strictly to post-submission evaluation.

**Tech Stack:** React 19, TypeScript, Tailwind CSS, Vite 8, Lucide React, Express v5, Better-SQLite3.

**Spec:** `docs/superpowers/specs/2026-11-09-multi-semester-cbt-upgrade-design.md`

## Global Constraints
- Exact naming for exam phases: use English **"Pre-UTS"** and **"Post-UTS"** (not pra/pasca).
- Logo badge must read: `StudyHub TI` with green monospace badge.
- Hero main title: `"Portal Pembelajaran & Ujian Mandiri Mahasiswa Teknik Informatika"`.
- Do not break existing subject routes: `/subject/:slug` must continue functioning for all 8 active Semester 1 subjects.
- Universal tools must remain accessible inside subject tabs (`alpro` and `basdat`) in addition to their new global routes.
- Zero premature answer leaking in CBT: options clicked during an active exam must never show green or red until the test is submitted.

## Review Focus
1. **Active Option Click in CBT Exam Mode:** Clicking an answer option in exam mode must render with neutral `indigo` active styling (`border-indigo-500/40 bg-indigo-500/10 text-indigo-200`) and NOT `emerald` (green).
2. **Active Option Click in CBT Practice Mode:** In practice mode, selecting an option must remain clean and neutral until the user submits or explicitly chooses to verify, without sudden full-page red flash.
3. **Anchor Navigation Smooth Scroll:** Clicking any semester pill in the quick-jump bar must smoothly scroll to the exact target semester heading (`#semester-1`, `#semester-2`, etc.) without clipping behind the sticky navbar.
4. **Direct URL Access for Tools:** Navigating directly to `/tools/php` or `/tools/sql` in the browser URL must render the full interactive sandbox with back navigation to Home.
5. **Mobile Responsiveness of 4-Semester Layout:** On smaller screens, the quick jump bar must remain horizontally scrollable and grid cards must adapt gracefully.

---

### Task 1: Fix CBT Quiz Option Selection Color Bug

**Files:**
- Modify: `client/src/components/CBTQuiz.tsx:575-620`
- Test: Verify in browser that option selection displays neutral active styling and evaluation colors appear strictly upon submission.

**Interfaces:**
- Consumes: `mode: 'exam' | 'practice'`, `selectedAnswers: Record<string, number>`, `isSubmitted: boolean`, `result: QuizEvaluationResult | null`.
- Produces: Cleaned CSS classes for option tiles in `CBTQuiz.tsx`.

- [ ] **Step 1: Inspect and rewrite option tile styling in `client/src/components/CBTQuiz.tsx`**
  - Replace the green `emerald` styling on `isChosen && !showRationale` with a neutral active state:
    `bg-indigo-500/15 border-indigo-500/50 text-indigo-200 ring-1 ring-indigo-500/40`.
  - In practice mode, ensure selection stays neutral unless `isSubmitted` or evaluation is finalized so students are not alarmed by premature red/green indicators.
  - Retain the post-submission evaluation screen which properly highlights correct (green) and incorrect (red) answers with rationale.

- [ ] **Step 2: Verify quiz option behavior with build test**
  - Run: `cd client && npm run build`
  - Expected: Clean compilation with 0 TypeScript or styling errors.

- [ ] **Step 3: Commit Task 1**
  ```bash
  git add client/src/components/CBTQuiz.tsx
  git commit -m "fix(cbt): use neutral active state on option selection to prevent premature answer leaking"
  ```

---

### Task 2: Create Universal Standalone Routes for PHP Training & SQL Sandbox

**Files:**
- Create: `client/src/pages/ToolPage.tsx`
- Modify: `client/src/App.tsx:40-55`
- Modify: `client/src/components/Navbar.tsx:48-95`

**Interfaces:**
- Consumes: `<PHPSandbox />` from `client/src/components/PHPSandbox.tsx`, `<SQLSandbox />` from `client/src/components/SQLSandbox.tsx`.
- Produces: New URL paths `/tools/php` and `/tools/sql`, and "Tools & Sandbox" navbar dropdown.

- [ ] **Step 1: Create `client/src/pages/ToolPage.tsx`**
  - Component renders either `PHPSandbox` or `SQLSandbox` based on prop/route (`tool: 'php' | 'sql'`).
  - Includes a top breadcrumb / header with a back button to `"← Kembali ke Beranda"`, tool badge, and descriptive subtitle.

- [ ] **Step 2: Add routes in `client/src/App.tsx`**
  - Add `<Route path="/tools/php" element={<ToolPage tool="php" />} />`
  - Add `<Route path="/tools/sql" element={<ToolPage tool="sql" />} />`

- [ ] **Step 3: Update `client/src/components/Navbar.tsx`**
  - Change logo badge from `UTS` to `TI`.
  - Add a "Tools & Sandbox" menu item in the navbar header with a clean dropdown menu linking to:
    1. `PHP Training & Playground` (`/tools/php`)
    2. `SQL Database Sandbox` (`/tools/sql`)

- [ ] **Step 4: Verify tool navigation with build test**
  - Run: `cd client && npm run build`
  - Expected: Clean build, all route elements and links properly typed.

- [ ] **Step 5: Commit Task 2**
  ```bash
  git add client/src/pages/ToolPage.tsx client/src/App.tsx client/src/components/Navbar.tsx
  git commit -m "feat(tools): add universal standalone routes and navbar menu for php and sql sandboxes"
  ```

---

### Task 3: Build Multi-Semester Data Structure & Types

**Files:**
- Create: `client/src/data/semestersData.ts`
- Modify: `client/src/types.ts`

**Interfaces:**
- Consumes: `Subject` interface from `client/src/types.ts`.
- Produces: `SemesterData` interface and `SEMESTERS_CONFIG` constant providing metadata for Semesters 1, 2, 3, and 4 (each with Pre-UTS and Post-UTS subject descriptors).

- [ ] **Step 1: Extend `client/src/types.ts`**
  - Add interface `SemesterSection`:
    ```typescript
    export type ExamPeriod = 'pre_uts' | 'post_uts';

    export interface SemesterCardItem {
      id: string;
      slug: string;
      name: string;
      code?: string;
      description: string;
      isAvailable: boolean;
      statusBadge?: string;
    }

    export interface SemesterInfo {
      semester: number;
      title: string;
      description: string;
      preUts: {
        title: string;
        description: string;
        items: SemesterCardItem[];
      };
      postUts: {
        title: string;
        description: string;
        items: SemesterCardItem[];
      };
    }
    ```

- [ ] **Step 2: Create `client/src/data/semestersData.ts`**
  - Export static curriculum configuration for Semesters 1, 2, 3, and 4.
  - Semester 1 Pre-UTS: Maps to the 8 existing active subjects (`alpro`, `basdat`, `psi`, `arsikom`, `ketkom`, `bindo`, `pancasila`, `matdas`).
  - Semester 1 Post-UTS: Maps to the same 8 subject names with `isAvailable: false`, `statusBadge: "Materi Post-UTS Segera Hadir"`.
  - Semesters 2, 3, 4: Standard D3 Teknik Informatika curriculum placeholders (e.g. Struktur Data, Pemrograman Berorientasi Objek, Jaringan Komputer, Rekayasa Perangkat Lunak, dll.) with Pre-UTS and Post-UTS subsections.

- [ ] **Step 3: Verify TypeScript typing**
  - Run: `cd client && npm run build`
  - Expected: Clean compilation.

- [ ] **Step 4: Commit Task 3**
  ```bash
  git add client/src/types.ts client/src/data/semestersData.ts
  git commit -m "feat(semesters): define multi-semester data models for pre-uts and post-uts curricula"
  ```

---

### Task 4: Implement 4-Semester Long Scroll Layout & Hero Refresh on Homepage

**Files:**
- Modify: `client/src/pages/HomePage.tsx`

**Interfaces:**
- Consumes: `subjects: Subject[]`, `SEMESTERS_CONFIG` from `client/src/data/semestersData.ts`.
- Produces: Long-scroll responsive view with quick-jump anchor bar, Pre-UTS & Post-UTS cards, universal tools banner, and updated branding.

- [ ] **Step 1: Update Hero Section Branding & Copy**
  - Badge: "Portal Pembelajaran Teknik Informatika (D3 TI)".
  - Heading: `"Portal Pembelajaran & Ujian Mandiri Mahasiswa Teknik Informatika"`
  - Subtitle: `"Akses modul perkuliahan terstandarisasi Pre-UTS & Post-UTS Semester 1–4, ringkasan teori mendalam, simulasi CBT, serta sandbox praktikum interaktif."`
  - Tagline pills: `"Kurikulum Semester 1–4 (Pre & Post UTS)"`, `"Akses Terbuka"`, `"8 Mata Kuliah Terintegrasi"`.

- [ ] **Step 2: Add Sticky Quick Jump Anchor Bar**
  - Sticky nav bar under hero with anchor pills: `Semester 1`, `Semester 2`, `Semester 3`, `Semester 4`.
  - Smooth scroll with CSS `scroll-mt-24` on section IDs `#semester-1`, `#semester-2`, `#semester-3`, `#semester-4`.

- [ ] **Step 3: Add Universal Tools Quick Banner**
  - Prominent banner above or alongside semester list showcasing:
    - **PHP Interactive Sandbox** → button to `/tools/php`
    - **SQL Relational Database Sandbox** → button to `/tools/sql`

- [ ] **Step 4: Render Semester 1 with Pre-UTS and Post-UTS Sections**
  - Section Pre-UTS: Displays the 8 active cards with dynamic counts (Berkas, Bab, Soal), leading to `/subject/:slug`.
  - Section Post-UTS: Displays the same 8 subject cards with a distinctive "Post-UTS" indigo badge and notice indicating materials for the second half of the semester are being compiled.

- [ ] **Step 5: Render Semesters 2, 3, and 4 Placeholders**
  - Each has clear headers (`Semester 2`, `Semester 3`, `Semester 4`), divided into **Pre-UTS** and **Post-UTS**.
  - Renders cards with subtle glowing borders and informative badges (*"Segera Hadir"*).

- [ ] **Step 6: Verify homepage build and visual layout**
  - Run: `cd client && npm run build`
  - Expected: Build succeeds without warnings.

- [ ] **Step 7: Commit Task 4**
  ```bash
  git add client/src/pages/HomePage.tsx
  git commit -m "feat(home): implement 4-semester long scroll layout with pre-uts and post-uts sections"
  ```

---

### Task 5: End-to-End Build, Verification, & VPS Deployment

**Files:**
- Verify: Full client & server workspace, git status, live service on VPS (`root@100.121.100.102`).

- [ ] **Step 1: Run comprehensive local test and build**
  - Run: `npm run seed && npm run build`
  - Expected: Database seeded without error, Vite build generates optimized client bundles.

- [ ] **Step 2: Push commit to GitHub repository**
  - Run: `git push origin main`
  - Expected: Main branch updated on `origin`.

- [ ] **Step 3: Deploy to VPS server**
  - Connect via Tailscale SSH:
    ```bash
    ssh -o ConnectTimeout=10 root@100.121.100.102 "cd /var/www/web-study && git pull origin main && npm run seed && cd client && npm run build && systemctl restart web-study.service && systemctl status web-study.service | tail -5"
    ```
  - Expected: Service restarted successfully and status is active (running).

- [ ] **Step 4: Live verification**
  - Verify via curl or browser that the homepage returns 200 OK and includes the updated multi-semester anchors and universal tools.
