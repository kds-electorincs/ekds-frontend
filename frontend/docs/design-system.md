# KDS Electronics Design System

Single source of truth for design tokens in `src/styles/tokens.css` and MUI integration in `src/theme.js`.

## 1. Color Palette
- **Primary (Midnight Navy)**: `--color-primary-500` (`#243A5E`), dark `--color-primary-700` (`#16243C`), light `--color-primary-300` (`#8FB6D8`).
- **Neutral Scale**: 10-step slate scale (`--color-neutral-50` `#F8FAFC` to `--color-neutral-950` `#090D16`).
- **Semantic**: Success (`#10B981` / `#047857`), Warning (`#F59E0B` / `#B45309`), Danger (`#EF4444` / `#B91C1C`), Info (`#3B82F6` / `#1D4ED8`).
- **Roles**: `--surface-page` (`#F6F9FC`), `--surface-card` (`#FFFFFF`), `--border-subtle` (`#E2ECF5`), `--text-primary` (`#16243C`), `--text-secondary` (`#475569`).

## 2. Typography
- **Font**: Self-hosted variable `@fontsource-variable/inter` (`Inter Variable`) with metric-matched `Inter Fallback` (`size-adjust: 107%`, `font-display: swap`).
- **Scale**: Fluid `clamp()` tokens (`--text-xs` through `--text-display`). Body minimum is `1rem` (16px) on mobile to prevent iOS input zoom.
- **Line Heights & Measure**: Body `1.55–1.65`, Headings `1.15–1.3`, Prose max-width `68ch`.

## 3. Spacing, Radius, Elevation & Z-Index
- **Spacing**: 4px base (`--space-1` = 4px up to `--space-16` = 64px).
- **Radius**: 3 steps (`--radius-sm` 6px, `--radius-md` 10px, `--radius-lg` 16px).
- **Elevation**: 3 steps (`--shadow-sm`, `--shadow-md`, `--shadow-lg`).
- **Z-Index**: `--z-base` (1), `--z-dropdown` (1000), `--z-sticky` (1100), `--z-overlay` (1200), `--z-modal` (1300), `--z-toast` (1400).

## 4. Breakpoints & Motion
- **Breakpoints**: Mobile-first, tested at 320, 360, 390, 430, 768 (`md`), 1024 (`lg`), 1280, 1440 (`xl`), 1920px. Max content container: `1320px`.
- **Motion**: `150ms–220ms` with `cubic-bezier(0.16, 1, 0.3, 1)` (`--ease-out`). All animations and smooth scroll disable under `prefers-reduced-motion: reduce`.
