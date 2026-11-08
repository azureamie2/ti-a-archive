# Design Document: Multi-Semester Architecture, Universal Tools, & CBT Exam Polish

**Date:** 2026-11-09  
**Status:** In Review  
**Target:** Web Study Platform (StudyHub TI)

---

## 1. Intent & Problem Statement

Currently, the web platform is tightly coupled to Semester 1 UTS (Midterm Exam) materials. The user wants to scale the platform into a comprehensive 4-semester learning system, make core developer tools universally accessible, rebrand the homepage copy away from being UTS-only, and eliminate a confusing UI bug in the Computer-Based Testing (CBT) quiz engine.

### Core Problems Being Solved:
1. **Single-Semester Limitation:** Only Semester 1 exists without clear separation between Midterm (Pre-UTS) and Final Exam (Post-UTS) curricula.
2. **Hard-to-Reach Tools:** Interactive tools (PHP Training and SQL Database Sandbox) are currently buried inside subject pages (`alpro` and `basdat`), making them cumbersome to access for quick practice.
3. **UTS-Centric Branding:** Badges and hero banners currently read "StudyHub UTS" and "Persiapan Ujian Tengah Semester", which fails to reflect full semester coverage.
4. **CBT Quiz Color Bug & Answer Leaking:** When students click options during an exam or practice session, buttons immediately light up green or red, confusing students into thinking answers are prematurely verified or leaked before submission.

---

## 2. Goals, Non-Goals, & Anti-Goals

### Goals:
- **4-Semester Structure:** Support Semesters 1, 2, 3, and 4 on the homepage via a continuous scroll layout with a quick-jump anchor bar.
- **Pre-UTS and Post-UTS Sections:** Every semester has two explicit sections labeled **"Pre-UTS"** and **"Post-UTS"**.
- **Semester 1 Content:**
  - **Pre-UTS:** All 8 current active subjects with complete materials, reading chapters, and quiz banks.
  - **Post-UTS:** The same 8 subjects with clean placeholder states ("Materi Post-UTS segera hadir / Persiapan UAS").
- **Semesters 2, 3, and 4 Placeholders:** Both Pre-UTS and Post-UTS sections exist for Semesters 2, 3, and 4, rendered with polished placeholder cards indicating upcoming curricula.
- **Universal Developer Tools:** Dedicated standalone routes for `/tools/php` (PHP Training) and `/tools/sql` (Database Sandbox), accessible from the global Navbar and a quick-action banner on the homepage, while preserving their existing availability inside subject views.
- **Branding Refresh:** Rebrand navbar logo badge from `StudyHub UTS` to `StudyHub TI`, and hero heading to a general portal identity ("Portal Pembelajaran & Ujian Mandiri Mahasiswa Teknik Informatika").
- **CBT Quiz Color Fix:**
  - During an ongoing quiz/exam, selected options use a neutral active selection style (e.g. indigo/cyan outline and subtle fill).
  - Green (correct) and red (incorrect) styling, answer icons, and explanations are strictly reserved for the post-submission evaluation screen or explicit review mode.

### Non-Goals:
- Populating full PDF materials, chapters, and question banks for Semesters 2–4 or Semester 1 Post-UTS in this phase.
- Modifying backend SQLite schema destructively; existing subject slugs and material storage paths remain intact.

### Anti-Goals:
- Do not break existing subject URLs (e.g., `/subject/alpro`, `/subject/matdas`).
- Do not make the long-scroll homepage difficult to navigate on mobile or desktop; sticky anchor tabs must enable 1-click jumping to any semester.
- Never reveal correct/incorrect status while the timer is running or before exam answers are finalized.

---

## 3. Detailed Architectural Decisions

### A. Homepage Multi-Semester Layout (Concept A)
- **Top Quick Jump Bar:** Sticky or floating header pill list: `[Semester 1] [Semester 2] [Semester 3] [Semester 4]`.
  - Clicking smoothly scrolls to `#semester-1`, `#semester-2`, `#semester-3`, or `#semester-4`.
- **Semester Section Architecture:**
  - **Semester 1:**
    - Subheader: **Pre-UTS (8 Mata Kuliah Aktif)** → Grid of 8 active subject cards.
    - Subheader: **Post-UTS (Persiapan Materi Akhir Semester)** → Grid of 8 subject cards with "Post-UTS" badge and modal/card notice that materials are being compiled.
  - **Semesters 2, 3, and 4:**
    - Header: **Semester 2 / 3 / 4 (D3 Teknik Informatika)**.
    - Pre-UTS & Post-UTS subsections with styled placeholder cards (e.g., "Mata Kuliah Semester Ini Segera Dibuka", icon, subtle glowing border).

### B. Universal Tools Architecture
- **Route Setup in React Router:**
  - `/tools/php`: Full-page standalone view of `PHPSandbox`.
  - `/tools/sql`: Full-page standalone view of `SQLSandbox`.
- **Navbar Integration:**
  - Add a "Tools & Sandbox" dropdown or direct links in `Navbar.tsx` alongside "Beranda" and "Dashboard & Leaderboard".
- **Homepage Quick Banner:**
  - Add an interactive feature card in the hero/tools section allowing 1-click launch of PHP editor or SQL sandbox.

### C. Branding & Copy Updates
- **Logo Badge:** `StudyHub UTS` → `StudyHub TI` (emerald border, monospace styling).
- **Hero Title:** "Portal Pembelajaran & Ujian Mandiri Mahasiswa Teknik Informatika".
- **Hero Subtitle:** "Akses modul perkuliahan terstandarisasi Pre-UTS & Post-UTS Semester 1–4, ringkasan teori mendalam, simulasi CBT, serta sandbox praktikum interaktif."
- **Tagline Pills:** Update "Standar Kurikulum Semester 1" to "Kurikulum Semester 1–4 (Pre & Post UTS)".

### D. CBT Quiz Engine Fix (`CBTQuiz.tsx`)
- **Bug Root Cause:** 
  - Lines 584–592 in `CBTQuiz.tsx` styled active selections in exam mode with `emerald` (green), causing users to think the option was confirmed correct.
  - In practice mode, clicking an incorrect answer immediately turned the button red, giving the impression of premature error marking without a dedicated check trigger.
- **Fix Implementation:**
  - During quiz execution (before submission), any selected option is styled with neutral active indicators: `bg-indigo-500/10 border-indigo-500/40 text-indigo-300 ring-1 ring-indigo-500/30`.
  - The correct answer (green) and incorrect answer (red) highlighting, icons (`CheckCircle2`, `XCircle`), and answer rationale are **only** displayed on the submission evaluation screen (`isSubmitted === true && result !== null`).
  - Optional practice mode toggle: In Practice mode, users can optionally request instant feedback per question via a clean "Cek Jawaban" button, but standard selection remains neutral by default.

---

## 4. Work Breakdown & Implementation Steps
1. **Design Document & Builder Review:** Finalize design doc and run builder check.
2. **CBT Quiz Bug Fix:** Update selection state classes in `client/src/components/CBTQuiz.tsx` to neutral colors; verify evaluation result displays correctly after submit.
3. **Universal Tools Setup:** Add `/tools/php` and `/tools/sql` routes in `App.tsx` and integrate into `Navbar.tsx`.
4. **Semester Data & Types:** Update `types.ts` and mock metadata for Semester 1 (Pre & Post UTS) and Semesters 2–4.
5. **Homepage Redesign:** Build the long-scroll multi-semester layout with Pre-UTS and Post-UTS grids and sticky jump bar.
6. **Verification & Deployment:** Test locally (typecheck, lint, build), commit, push to GitHub, pull on VPS, reseed, rebuild, and restart `web-study.service`.
