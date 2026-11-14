# Editorial Aurora & Fluted Glass Redesign with Ink-Bleed Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transform StudyHub into an anti-slop, editorial web experience inspired by Tidewell and Northline, featuring organic aurora and fluted glass backgrounds, Instrument Serif typography, two distinct themes (Midnight Dark & Editorial White), zero emoji slop, and a tactile click-originating ink-bleed theme change transition.

**Architecture:** 
- Typography hierarchy combining `Instrument Serif` (editorial display headlines), `Inter` / `Plus Jakarta Sans` (clean sans body), and `JetBrains Mono` (technical badges/tags).
- Ambient fluted glass lighting system built with CSS vertical linear ribs and diffuse organic aurora color gradients, adapting seamlessly across dark and light modes.
- Floating capsule navigation bar centered at the viewport top with frosted backdrop blur and circular action buttons.
- Click-originating ink-bleed transition engine in `client/src/lib/theme.ts` combining document view transitions with an expanding liquid ink canvas ripple.
- Complete emoji purge: replace all emoji symbols (⚡, 💡, :3) with crisp Lucide SVG icons and monospaced micro-labels.

**Tech Stack:** React 19, TypeScript, Tailwind CSS, Vite 8, Lucide React, HTML5 Canvas / CSS View Transitions.

**Spec:** `docs/superpowers/specs/2026-11-10-aurora-fluted-ink-bleed-redesign.md`

## Global Constraints
- Absolute zero emoji policy: no emojis anywhere in UI copy, badges, titles, buttons, or tooltips.
- Primary headline typeface: `Instrument Serif` (loaded from Google Fonts).
- Default theme: `Midnight Dark` (`#030712` base).
- Alternate theme: `Editorial White` (`#ffffff` / `#f8fafc` base with dark charcoal `#0f172a` ink typography).
- Theme changer: must expand from the exact click event coordinates `(e.clientX, e.clientY)`.
- All existing functionality must remain 100% working: 4-semester layout, Pre-UTS / Post-UTS sections, `/tools/php`, `/tools/sql`, CBT quiz engine, reader view.

## Review Focus
1. **Ink-Bleed Ripple Animation:** When clicking the theme switcher button, does a liquid ink droplet expand radially from the button location to cover the viewport and smoothly reveal the other theme without screen flash or layout breakage?
2. **Editorial White Theme Legibility:** Are all cards, text headings, body paragraphs, and tags in Editorial White crisp, high-contrast, and free of unreadable low-contrast gray text?
3. **Fluted Glass Alignment:** Does the fluted glass vertical rib overlay render smoothly across desktop and mobile without causing horizontal scrolling or interfering with interactive clicks?
4. **Emoji Eradication:** Are all emojis completely absent from Homepage, Navbar, SubjectPage, ReaderView, CBTQuiz, and ToolPage?
5. **Floating Pill Nav Usability:** Does the centered floating capsule navbar remain accessible and responsive across mobile and desktop viewports?

---

### Task 1: Fonts & Fluted Glass CSS Token Architecture

**Files:**
- Modify: `client/index.html:8-12`
- Modify: `client/tailwind.config.js:8-25`
- Modify: `client/src/index.css:1-120`

**Interfaces:**
- Consumes: Google Fonts API (`Instrument Serif`, `Inter`, `JetBrains Mono`).
- Produces: `font-serif` class mapping to `Instrument Serif`, CSS custom properties and fluted glass utility classes `.fluted-glass-overlay`, `.aurora-backdrop`.

- [ ] **Step 1: Load `Instrument Serif` in `client/index.html`**
  - Add Google Fonts stylesheet link including `Instrument+Serif:ital@0;1` alongside `Inter` and `JetBrains Mono`.

- [ ] **Step 2: Extend Tailwind Typography in `client/tailwind.config.js`**
  - Add `fontFamily.serif: ['"Instrument Serif"', 'Georgia', 'serif']` and `fontFamily.mono: ['"JetBrains Mono"', 'monospace']`.
  - Add theme colors for midnight base (`#030712`) and editorial white (`#fbf9f5`).

- [ ] **Step 3: Define Fluted Glass & Aurora CSS Rules in `client/src/index.css`**
  - Implement `.fluted-glass-grid` with repeating vertical hairline ribs (`repeating-linear-gradient`).
  - Configure root CSS variables for dark and light modes ensuring seamless palette shifts.
  - Remove all legacy generic styling overrides.

- [ ] **Step 4: Verify build and font integration**
  - Run: `cd client && npm run build`
  - Expected: Build passes with 0 errors.

- [ ] **Step 5: Commit Task 1**
  ```bash
  git add client/index.html client/tailwind.config.js client/src/index.css
  git commit -m "feat(design): setup instrument serif font and fluted glass css tokens"
  ```

---

### Task 2: Organic Ink-Bleed Theme Transition Engine

**Files:**
- Modify: `client/src/lib/theme.ts`
- Create: `client/src/components/InkBleedCanvas.tsx`
- Modify: `client/src/index.css` (view transition & ink mask keyframes)

**Interfaces:**
- Consumes: Click coordinates `Point { x: number, y: number }`, `localStorage('studyhub_theme')`.
- Produces: `toggleThemeWithInkBleed(event?: React.MouseEvent | Point)` hook/function, `<InkBleedCanvas />` overlay component.

- [ ] **Step 1: Create `client/src/components/InkBleedCanvas.tsx`**
  - Canvas overlay component that animates an organic liquid ink droplet expanding from origin `(x, y)` outwards with ease `power3.out`.
  - Uses radial gradient with turbulent organic perimeter that consumes the screen in ~600ms, then fades out as the underlying DOM swaps themes.
  - Automatically respects `prefers-reduced-motion` (instant swap fallback).

- [ ] **Step 2: Refactor `client/src/lib/theme.ts`**
  - Export `useTheme()` providing `theme`, `isDark`, `toggleTheme(e?: React.MouseEvent | Point)`.
  - If `document.startViewTransition` is supported, combine it with circular clip-path transition originating from `(x, y)`:
    ```css
    clip-path: circle(0px at x y) -> circle(150vmax at x y)
    ```
  - Bind global keyboard shortcut `T` to toggle theme from center screen if no input focused.

- [ ] **Step 3: Test ink-bleed theme switching with build**
  - Run: `cd client && npm run build`
  - Expected: Clean TypeScript compilation.

- [ ] **Step 4: Commit Task 2**
  ```bash
  git add client/src/lib/theme.ts client/src/components/InkBleedCanvas.tsx client/src/index.css
  git commit -m "feat(theme): implement click-originating ink-bleed theme change transition"
  ```

---

### Task 3: Floating Frosted Pill Navbar & Fluted Aurora Background Component

**Files:**
- Create: `client/src/components/FlutedBackground.tsx`
- Modify: `client/src/components/Navbar.tsx`

**Interfaces:**
- Consumes: `useTheme()` from `client/src/lib/theme.ts`, `Subject[]` metadata.
- Produces: `<FlutedBackground />` component mounted in `App.tsx`, centered floating capsule `<Navbar />`.

- [ ] **Step 1: Create `client/src/components/FlutedBackground.tsx`**
  - Renders atmospheric background:
    - Layer 1: Base background color (`#030712` in dark, `#ffffff` in light).
    - Layer 2: Ethereal diffuse aurora blobs (cyan, emerald, indigo in dark; soft sky, mint, amber in light).
    - Layer 3: Fluted vertical glass rib overlay (`repeating-linear-gradient` with top/bottom fade).
  - Fixed behind content (`pointer-events-none -z-10`).

- [ ] **Step 2: Redesign `client/src/components/Navbar.tsx`**
  - Center floating frosted capsule:
    - Left: Minimal brand wordmark `StudyHub` with clean `TI` monospaced pill.
    - Center: Rounded pill menu `Semester 1` • `Semester 2` • `Semester 3` • `Semester 4` • `Tools` • `Leaderboard`.
    - Right: Circular button for Search (`Ctrl+K`), circular button for Theme Switcher (triggering ink-bleed with mouse coordinates `(e.clientX, e.clientY)`), user profile avatar/login.
  - Pure SVG icons only, zero emojis.

- [ ] **Step 3: Integrate into `client/src/App.tsx`**
  - Mount `<FlutedBackground />` at the root layout level so every page benefits from the fluted ambient lighting.

- [ ] **Step 4: Verify navigation & background compilation**
  - Run: `cd client && npm run build`
  - Expected: Build succeeds without errors.

- [ ] **Step 5: Commit Task 3**
  ```bash
  git add client/src/components/FlutedBackground.tsx client/src/components/Navbar.tsx client/src/App.tsx
  git commit -m "feat(nav): add floating frosted capsule navbar and ambient fluted aurora background"
  ```

---

### Task 4: Homepage Editorial Redesign (Hero, Floating Glass Card, Stats Ribbon, Zero Emoji)

**Files:**
- Modify: `client/src/pages/HomePage.tsx`
- Modify: `client/src/data/semestersData.ts`

**Interfaces:**
- Consumes: `subjects: Subject[]`, `SEMESTERS_CONFIG`.
- Produces: Anti-slop homepage layout with editorial serif headline, floating quick-access card, Northline metric stats ribbon, 4-semester long scroll cards.

- [ ] **Step 1: Audit and clean `client/src/data/semestersData.ts`**
  - Remove any emoji characters from titles, descriptions, and badges.
  - Standardize clean codes and micro-labels.

- [ ] **Step 2: Implement Editorial Hero in `client/src/pages/HomePage.tsx`**
  - Title in `font-serif text-4xl sm:text-6xl md:text-7xl font-normal tracking-tight`:
    `"Master your computer science craft, semester by semester."`
  - Clean two-column hero:
    - Left column: Editorial headline, crisp subtitle, cream/solid pill primary CTA, glass pill secondary CTA.
    - Right column: Tidewell-style floating frosted glass card for quick access to active Semester 1 courses.

- [ ] **Step 3: Implement Northline-Style Metric Stats Ribbon**
  - 4-column minimal stat strip below hero:
    `4` Semester Terstruktur • `8` Mata Kuliah Pre-UTS • `270+` Bank Soal Terstandar • `100%` Akses Terbuka.

- [ ] **Step 4: Restyle 4-Semester Long Scroll Cards & Universal Tool Cards**
  - Remove all emoji characters (no ⚡, 💡, :3).
  - Use subtle frosted glass borders (`border-white/10 dark:border-white/10 light:border-slate-200`).
  - Clean monospaced tags (`PRE-UTS`, `POST-UTS`, `TI101`).

- [ ] **Step 5: Verify homepage build and aesthetic consistency**
  - Run: `cd client && npm run build`
  - Expected: Build passes cleanly.

- [ ] **Step 6: Commit Task 4**
  ```bash
  git add client/src/pages/HomePage.tsx client/src/data/semestersData.ts
  git commit -m "feat(home): redesign homepage with editorial serif typography, floating widget, and zero emojis"
  ```

---

### Task 5: Inner Pages Polish (SubjectPage, ReaderView, CBTQuiz, ToolPage) & Deployment

**Files:**
- Modify: `client/src/pages/SubjectPage.tsx`
- Modify: `client/src/components/ReaderView.tsx`
- Modify: `client/src/components/CBTQuiz.tsx`
- Modify: `client/src/pages/ToolPage.tsx`
- Modify: `client/src/components/CommandMenu.tsx`

**Interfaces:**
- Consumes: Entire application component tree.
- Produces: Flawless visual consistency across both dark and light themes, verified build, and live VPS deployment.

- [ ] **Step 1: Polish SubjectPage & ReaderView**
  - Adapt card surfaces, tabs, and chapter reader to support both Midnight Dark and Editorial White with high readability.
  - Ensure code blocks (`pre`, `code`) maintain high contrast in both themes.
  - Purge any stray emoji symbols from reader headers and quiz badges.

- [ ] **Step 2: Polish CBTQuiz & ToolPage**
  - Refine CBT question cards and option badges (`A`, `B`, `C`, `D`) for clean light/dark rendering.
  - Verify standalone `/tools/php` and `/tools/sql` display seamlessly under both themes.

- [ ] **Step 3: Run comprehensive local test and production build**
  - Run: `npm run seed && npm run build`
  - Expected: 0 build errors, 0 lint warnings.

- [ ] **Step 4: Commit Task 5**
  ```bash
  git add client/src/pages/SubjectPage.tsx client/src/components/ReaderView.tsx client/src/components/CBTQuiz.tsx client/src/pages/ToolPage.tsx client/src/components/CommandMenu.tsx
  git commit -m "feat(ui): complete inner pages light/dark adaptation and emoji eradication"
  ```

- [ ] **Step 5: Deploy to VPS server**
  - Create git bundle or push to remote:
    ```bash
    git bundle create /tmp/update_redesign.bundle abb984e..HEAD
    scp -o ConnectTimeout=10 /tmp/update_redesign.bundle root@100.121.100.102:/tmp/update_redesign.bundle
    ssh -o ConnectTimeout=10 root@100.121.100.102 "cd /var/www/web-study && git pull /tmp/update_redesign.bundle HEAD && npm run seed && cd client && npm run build && systemctl restart web-study.service && systemctl status web-study.service | tail -5"
    ```
  - Verify live HTTP status 200 OK.
