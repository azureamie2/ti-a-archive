# Design Document: Editorial Aurora & Fluted Glass Redesign with Ink-Bleed Theme Transition

**Date:** 2026-11-10  
**Status:** In Review  
**Target:** Web Study Platform (StudyHub TI)

---

## 1. Intent & Problem Statement

The user felt the existing UI looked like generic "AI slop" (cluttered dark gradients, loud saturated badge colors, repetitive emoji decorations like ⚡, 💡, :3). They requested a completely different, museum-grade aesthetic inspired by **Tidewell**, **Northline**, and **Fernwood**, along with an organic **Ink-Bleed theme change animation** inspired by `codemure-official/ink-bleed-theme-changer`.

### Core Aesthetic Transformation:
1. **Zero Emoji Slop:** Eradicate all emojis (⚡, 💡, :3, etc.) across the entire app. Use crisp Lucide SVG icons, clean borders, and monospaced micro-labels instead.
2. **Atmospheric Fluted Glass & Aurora Background:**
   - Multi-layered organic aurora light diffuse gradients.
   - Architectural fluted glass vertical light pillar overlay (`repeating-linear-gradient` vertical glass ribs), giving dramatic lighting and depth.
3. **Refined Editorial Typography:**
   - Display headlines using high-contrast editorial serif (`Instrument Serif` / Georgia).
   - Clean geometric UI body font (`Inter` / `Plus Jakarta Sans`).
   - Technical tags and codes in `JetBrains Mono`.
4. **Two Distinct, First-Class Themes:**
   - **Theme 1: Midnight Dark (Default)** — Deep obsidian `#030712`, fluted light beams, frosted glass pill navigation, solid white pill CTA buttons, translucent dark glass cards.
   - **Theme 2: Editorial White (Light)** — Architectural clean white `#ffffff` and `#f8fafc`, soft warm sunlight fluted lines, charcoal/obsidian typography `#0f172a`, solid obsidian pill buttons, crisp bordered cards.
5. **Ink-Bleed Theme Transition Effect:**
   - When the theme toggle button is clicked, a radial liquid ink bloom expands from the exact cursor/button coordinates across the entire screen, smoothly revealing the alternate theme without layout flash.

---

## 2. Goals, Non-Goals, & Anti-Goals

### Goals:
- **Fluted Glass & Aurora Visual System:** Implement the layered background styling (radial aurora light blooms + fluted glass vertical stripes) for both dark and light modes.
- **Floating Frosted Glass Navigation:** Modern capsule-style pill navigation floating at the top with backdrop blur, fine hairline borders, and circular action icons.
- **Two Full Themes:** Completely style every view (Homepage, SubjectPage, CBTQuiz, ReaderView, ToolPage, DashboardPage, AdminPage) to look stunning in both Midnight Dark and Editorial White.
- **Ink-Bleed Transition:** Implement an ink-spread canvas/SVG mask animation originating from the toggle button coordinates when switching themes, with fallback to instant transition if `prefers-reduced-motion` is active.
- **Zero Emoji Policy:** Remove all casual emojis from badges, cards, buttons, and status indicators.
- **Preserve Functionality:** Keep all 4-semester structures, Pre-UTS/Post-UTS sections, standalone `/tools/php` and `/tools/sql` routes, CBT quiz flow, and backend data integrity.

### Non-Goals:
- Heavy external 3D libraries (Three.js/Babylon) that bloat bundle size; use lightweight Canvas2D / WebGL / SVG mask shaders and CSS fluted overlays.
- Altering backend database schemas or API endpoints.

### Anti-Goals:
- Never use generic low-effort AI slop (no generic neon glow pills, no neon cyan borders, no emojis).
- Do not degrade accessibility or text contrast ratios in either Midnight Dark or Editorial White.

---

## 3. Detailed Architectural Decisions

### A. Typography & Google Fonts
Load `Instrument Serif` from Google Fonts in `index.html` alongside `Inter` and `JetBrains Mono`.
- Headings: `font-serif tracking-tight font-normal text-slate-100 dark:text-slate-100 light:text-slate-900`
- Monospace tags: `font-mono text-[10px] tracking-wider uppercase`
- Body copy: `font-sans text-xs sm:text-sm leading-relaxed`

### B. Two Theme Palettes
- **Midnight Dark (Class `dark` on `<html>`):**
  - Background: `#030712`
  - Cards: `rgba(15, 23, 42, 0.5)` with `border-white/10` and `backdrop-blur-xl`
  - Pill Nav: `rgba(255, 255, 255, 0.08)` with `border-white/15`
  - Text: Headings `#ffffff`, Body `#94a3b8`, Muted `#64748b`
  - Primary CTA: `#fdfbf7` with text `#0f172a`
  - Secondary CTA: `rgba(255, 255, 255, 0.06)` with `border-white/15`
- **Editorial White (Class `light` on `<html>`):**
  - Background: `#ffffff` / `#f8fafc`
  - Cards: `#ffffff` with `border-slate-200` and `shadow-sm`
  - Pill Nav: `rgba(248, 250, 252, 0.9)` with `border-slate-200`
  - Text: Headings `#0f172a`, Body `#475569`, Muted `#94a3b8`
  - Primary CTA: `#0f172a` with text `#ffffff`
  - Secondary CTA: `#f1f5f9` with text `#1e293b` and `border-slate-200`

### C. Fluted Glass Overlay Component
Create a reusable background component `<FlutedBackground />` or CSS classes in `index.css`:
- Layer 1: Base background color (`#030712` in dark, `#ffffff` in light).
- Layer 2: Diffuse aurora blobs (cyan, emerald, violet in dark; subtle sky, mint, amber in light).
- Layer 3: Fluted vertical glass ribbing (`repeating-linear-gradient` with hairline vertical lines and vertical gradient fade).

### D. Ink-Bleed Theme Transition Mechanism
In `client/src/lib/theme.tsx` or `InkBleedTransition.ts`:
- An interactive transition overlay that captures click coordinates `(e.clientX, e.clientY)`.
- Renders an expanding organic circular ink droplet mask using HTML5 Canvas or CSS `@keyframes` / WebGL clip-path across the screen.
- Toggles `document.documentElement.classList` (`dark` <-> `light`) mid-spread and smoothly dissolves the overlay.
- Automatically handles keyboard shortcut (`T`) and respects `prefers-reduced-motion`.

### E. Page Refactoring & Component Polishing
- **Navbar:** Floating pill navbar centered on top with glass blur, logo on left, capsule links in center, circular search and theme-toggle icons on right.
- **HomePage:** Restyled with editorial headline, floating quick-access card on right, Northline-style metric stats ribbon, and 4-semester Pre/Post-UTS cards styled with clean hairline borders and zero emojis.
- **SubjectPage & ReaderView:** Polished reading interface with clean light/dark modes, distraction-free typography, and crisp code blocks.
- **CBTQuiz & ToolPage:** Clean contrast-adjusted backgrounds, neutral pill selections, and crisp typography.

---

## 4. Work Breakdown & Implementation Steps
1. **Design Spec Approval & Builder Review**
2. **Typography & CSS Setup:** Load Google Fonts (`Instrument Serif`), define fluted glass CSS patterns and dark/light color tokens in `index.css` and `tailwind.config.js`.
3. **Ink-Bleed Animation Engine:** Implement the click-originating ink-spread canvas/mask component and hook it to the theme toggle.
4. **Navbar & Layout Redesign:** Build the floating frosted pill navigation bar and `<FlutedBackground />`.
5. **HomePage Redesign:** Refactor hero, stats ribbon, semester sections, and universal tool cards with zero emojis.
6. **Inner Pages Polish:** Ensure SubjectPage, ReaderView, CBTQuiz, and ToolPage render cleanly in both dark and light modes.
7. **Verification & VPS Deployment:** Build, test locally, commit, push, and deploy to live server.
