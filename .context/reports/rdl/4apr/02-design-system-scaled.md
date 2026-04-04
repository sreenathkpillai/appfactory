# RDL Cycle 2: Design System Scaled to 35 Variants

**Date:** 2026-04-04
**Status:** Complete with findings

## What Was Built
35 design system variants across 7 component types, organized into subdirectories:

| Type | Dir | Count | Variants |
|------|-----|-------|----------|
| Buttons | `buttons/` | 8 | gradient, outline, minimal, glow, magnetic, pill, split-icon, liquid |
| Cards | `cards/` | 7 | glass, solid, bento, elevated, bordered, interactive, spotlight |
| Inputs | `inputs/` | 7 | standard, floating, underline, pill, search, textarea, select |
| Badges | `badges/` | 7 | pill, dot, glow, count, tag, removable, status-bar |
| Toggles | `toggles/` | 3 | switch, checkbox, radio |
| Avatars | `avatars/` | 3 | initials, image, group |
| **Total** | | **35** | |

## Playwright Visual Verification

### What Works Well
- **Buttons**: Gradient fills, glow shadows, pill shapes, split-icon dividers all render correctly
- **Badges**: All 7 variants render beautifully — pill with color variants, dot with status colors, glow halos, count with bounce animation, tag with uppercase treatment, removable with X, status bar with progress
- **Avatars**: Deterministic color hashing, image loading + fallback, overlapping group with "+N" remainder
- **Cards**: Glass backdrop-blur, solid surface, bordered with accent hover, interactive spotlight, gradient border rotation
- **Toggles**: Switch track + thumb, checkbox box, radio dots — all custom styled
- **Dark mode**: Full coverage working, deep purple-950 background, proper contrast

### Issues Found

1. **`@theme inline` cannot use `var()` references** — Tailwind CSS 4 processes `@theme` at build time before CSS custom properties resolve. Fix: use literal hex values. Applied to both harness and `color-config.ts`.

2. **`@source` directive required** — Tailwind's Vite plugin only scans `src/` by default. Feature components in `../features/` were invisible. Fix: `@source "../../features"` in globals.css.

3. **No error/success/warning/info color scales** — `@theme` defines `--color-error: #ef4444` but components reference `error-500`, `error-600`. These class names don't resolve because there's no 50-950 scale for semantic colors. Fix needed: add full scales for error, success, warning, info.

4. **Search input SVG icon** — Inline SVG lacks explicit width/height, renders at viewport size. Fix: add `w-4 h-4` or `width="16" height="16"`.

5. **Select chevron SVG** — Same oversized SVG issue.

6. **Floating label input** — Input field not visible in some contexts due to `placeholder=" "` trick not working with all label positioning.

## Skill Improvements Made

Updated `skills/component-designer/references/quality-checklist.md` with:
- Tailwind CSS 4 `@theme inline` must use literal hex, never `var()`
- `@source` must include features directory
- All Tailwind classes must be static strings (no dynamic construction)
- Inline SVGs must have explicit width/height attributes

## Infrastructure Fixes

- Fixed `src/compose/color-config.ts` `themeColorVars()` to output literal hex instead of `var()` references
- Added `@source "../../features"` to harness globals.css
- Reorganized variants into type subdirectories (buttons/, cards/, etc.)
- Updated `variant.json` with new file paths

## Next Steps
- Add full 50-950 scales for error, success, warning, info semantic colors
- Fix oversized SVG icons in search input and select
- Fix floating label input visibility
- Add HeadlessUI and Phosphor icons per user request
- Proceed to auth-login feature design (Cycle 3)
