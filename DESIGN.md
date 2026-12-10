# StudyHub TI Design System (`DESIGN.md`)

## Direction & Origin

- **Product:** StudyHub TI, a D3 Teknik Informatika learning, chapter reading, CBT exam, and interactive PHP/SQL sandbox portal.
- **Reference:** Adapted from the owner's Android app `MusicLocalWrapped` (`MikuSongsTracker`, MikuRay Material 3 Expressive style) for lightweight, distraction-free web studying.
- **Identity:** Hatsune Miku teal-charcoal palette paired with clean matte surfaces, 9-lobe scalloped badges, concentric segmented controls, and stacked grouped menu cards.
- **Dial:** `ENERGY 2 / RHYTHM 2 / MOTION 1`
- **Design Read:** Reading this as: a lightweight academic study portal for D3 Teknik Informatika students, in a MikuRay Material 3 Expressive matte dark-teal style (with a Miku Paper light reading mode), dial ENERGY 2 / RHYTHM 2 / MOTION 1.

## Color Palette (Core + 1 Deliberate Accent)

Two fully working themes toggled from the navigation bar (`dark` default faithful to `MusicLocalWrapped`, plus `light` Miku Paper for bright daytime reading). Every text pairing meets WCAG AA (`>= 4.5:1`), and interactive control borders meet WCAG 1.4.11 (`>= 3.0:1`).

### Dark Mode (Default: MikuRay Night Desk)

| Role | Token | Hex | Contrast Verified |
|---|---|---|---|
| Canvas background | `--miku-bg` | `#0E1513` | Base |
| Card surface | `--miku-card` | `#161D1C` | Matte, zero blur |
| Card elevated / hover | `--miku-card-elevated` | `#1A2120` | Subtle lift |
| Chip / segmented track / nested card | `--miku-chip` | `#252B2A` | Track contrast |
| Code / editor surface | `--miku-code-bg` | `#0B1110` | Deep matte |
| Secondary container / structural divider | `--miku-secondary-container` | `#334B47` | Subtle framing |
| Interactive control border | `--miku-border-interactive` | `#6E8580` | `4.35:1` on Card |
| Primary accent (active pills, titles, CTAs) | `--miku-primary` | `#82D5C8` | `10.03:1` on Card |
| Brand teal (focal highlight border/badge) | `--miku-brand` | `#39C5BB` | `6.21:1` with OnPrimary |
| Text on primary fill | `--miku-on-primary` | `#003731` | `7.73:1` on Primary |
| Active nav / chip container | `--miku-primary-container` | `#005048` | Pill fill |
| Text on primary container | `--miku-on-primary-container` | `#9EF2E4` | `7.26:1` on Container |
| Primary text | `--miku-on-surface` | `#DDE4E1` | `13.26:1` on Card |
| Secondary text | `--miku-on-surface-variant` | `#BEC9C6` | `10.08:1` on Card |
| Semantic success (Mint) | `--miku-mint` | `#7FD192` | `9.32:1` on Card |
| Semantic warning | `--miku-warning` | `#FFB74D` | `9.89:1` on Card |
| Semantic danger / error (Coral) | `--miku-error` | `#FFB4AB` | `10.08:1` on Card |

### Light Mode (Miku Paper Daylight Study)

| Role | Token | Hex | Contrast Verified |
|---|---|---|---|
| Canvas background | `--miku-bg` | `#F2F7F6` | Base |
| Card surface | `--miku-card` | `#FFFFFF` | Crisp paper |
| Card elevated / hover | `--miku-card-elevated` | `#EAF2F0` | Subtle hover |
| Chip / segmented track / nested card | `--miku-chip` | `#E4EFEC` | Track surface |
| Code / editor surface | `--miku-code-bg` | `#101A18` | High-contrast code |
| Secondary container / structural divider | `--miku-secondary-container` | `#CFE0DC` | Subtle framing |
| Interactive control border | `--miku-border-interactive` | `#5D736E` | `5.07:1` on Card |
| Primary accent | `--miku-primary` | `#006B60` | `6.42:1` on Card |
| Brand teal (focal badge) | `--miku-brand` | `#007F74` | Icon / border accent |
| Text on primary fill | `--miku-on-primary` | `#FFFFFF` | `6.42:1` on Primary |
| Active nav / chip container | `--miku-primary-container` | `#BFECE4` | Pill fill |
| Text on primary container | `--miku-on-primary-container` | `#003731` | `10.27:1` on Container |
| Primary text | `--miku-on-surface` | `#121E1C` | `17.10:1` on Card |
| Secondary text | `--miku-on-surface-variant` | `#3D514D` | `8.46:1` on Card |
| Semantic success (Mint) | `--miku-mint` | `#1A6B3C` | `6.54:1` on Card |
| Semantic warning | `--miku-warning` | `#8F5100` | `6.28:1` on Card |
| Semantic danger / error | `--miku-error` | `#A9323B` | `6.55:1` on Card |

## Typography

- **Primary UI & Reading (`Plus Jakarta Sans`):** Clean humanist geometric sans-serif with warm terminals that pair naturally with Material 3 Expressive rounded geometry and keep long Indonesian study notes comfortable to read.
- **Code & Technical Identifiers (`JetBrains Mono`):** Used exclusively for PHP/SQL code blocks, course codes (`TI101`), timers, and keyboard shortcuts (`Ctrl+K`). Never used for decorative uppercase section eyebrows.
- **Fluid Scale:** Display H1 uses `clamp(1.75rem, 3.2vw, 2.5rem)`, section headings `clamp(1.2rem, 1.8vw, 1.4rem)`, body `0.9375rem` (15px, line-height 1.65) for extended study comfort.
- **Case:** Natural title and sentence case across headings, tabs, and labels. No ALL-CAPS wide-tracked eyebrows.

## Shape, Elevation & Identity Motifs

- **Standalone Card:** `24px` border radius, matte `var(--miku-card)`, flat on the canvas (zero `backdrop-blur`, zero floating shadow).
- **Stacked Grouped Cards (`MikuCard` `TOP` / `MIDDLE` / `BOTTOM`):** `28px` outer corners, `6px` inner corners, `4px` gap between sibling rows. Groups related courses, highlights, and settings cleanly without heavy dividers.
- **Concentric Segmented Pill (`MikuSegmentedControl`):** `28px` outer track (`var(--miku-chip)`), `6px 8px` inset padding, `22px` inner active pill (`var(--miku-primary)` + `var(--miku-on-primary)`), `44px` minimum height.
- **Scalloped 9-Lobe Miku Badge (`ScallopedBadge`):** Pure inline SVG vector adapted from `MusicLocalWrapped` (`uwu_bg_icon.xml`) framing key subject and tool icons.
- **Section Header (`MikuSectionHeader`):** `38px` circular icon badge (`#82D5C8` to `#ADCAE6` gradient in dark mode; `#BFECE4` to `#D4E7F8` in light mode, the single purposeful gradient motif) paired with bold primary-colored title.
- **Trailing Chevron (`MikuChevronBadge`):** `28px` circular chip container holding a subtle chevron on navigable list rows.
- **Overlays Only:** Dropdown menus and modal dialogs use matte elevated surfaces with a restrained elevation shadow and a simple dimmed scrim (no glassmorphism stack).

## Artwork, Route Backdrops & Favicon (Owner-Approved)

- **Browser Tab Icon & Brand Mark:** MikuRay round launcher icon (`/miku-favicon.png` 64x64 and `/miku-icon.png` 192x192, 10.9 KB) used in `<link rel="icon">` and navbar brand link.
- **Home Greeting Banner (`MikuBannerCard`):** MikuRay `banner-sheet.webp` (124 KB, `fetchpriority="high"`) framed in a `28px` outer card with `12px` inset and `19px` inner radius, `Cookie9Avatar` (`avatar-profile.webp`), and a `#0E1513/85` high-contrast greeting dock.
- **Per-Route Page Backdrops (`MikuPageBackdrop`):** Pre-optimized WebP wallpapers (`21-171 KB`, zero canvas/blur loops) swapped automatically per route behind a WCAG-verified flat scrim (`rgba(14, 21, 19, 0.78)` dark / `rgba(242, 247, 246, 0.86)` light):
  - `/` (Beranda): MikuRay `bg-home.webp`
  - `/subject/alpro`, `/subject/arsikom`, `/tools/php`: `bg-retro-desk.webp`
  - `/subject/basdat`, `/subject/ketkom`, `/subject/matdas`, `/tools/sql`: `bg-starlight.webp`
  - `/subject/psi`, `/subject/bindo`: `bg-cosmos.webp`
  - `/admin`: `bg-chibi-ok.webp`
- **Contextual Quiz Reactions:** CBT result card displays `chibi-cheer.webp` (`>= 70%`) or `chibi-retry.webp` (`< 70%`).

## Performance & Motion Guardrails

- **Zero heavy runtime effects:** No `ascii.rest` canvas loops, no pointer-tracked WebGL/CSS glow shaders, no stacked `backdrop-filter` blur layers, no click-spark canvas overlays.
- **MOTION 1 (Calm):** Only subtle `150ms` hover, focus, and active state transitions. All transitions and optional celebration confetti respect `prefers-reduced-motion: reduce`.
- **Responsive Shell:** Single-row matte sticky top bar on desktop; compact MikuRay bottom navigation bar on mobile (`< 768px`) with reserved safe-area scroll padding and `>= 44x44px` tap targets.
