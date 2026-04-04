# Phase 3 Handoff: Component Standard + Design System

**Phase:** 3 (Tasks 5-6)
**Status:** Complete
**Date:** 2026-04-03

---

## What Was Built

### Task 5: Component Template Standard

| File | Action | Purpose |
|---|---|---|
| `docs/component-standard.md` | Created | Canonical reference for all feature authors (470 lines) |

The standard defines 9 sections: feature directory structure, feature.json manifest, variant files, variant metadata, skin files, skin metadata, server files, quality gates, and naming conventions. It includes a Tailwind token table, testId contract, and capability tag vocabulary.

### Task 6: Design System Feature (9 Variants, 0 Skins)

| File | Action | Purpose |
|---|---|---|
| `features/design-system/feature.json` | Created | Feature manifest: category `ui`, requires `core-nextjs`, hasVariants true |
| `features/design-system/variants/variant.json` | Created | 9 variant entries with metadata, capabilities, testIds |
| `features/design-system/variants/button-gradient.tsx` | Created | Gradient button with shimmer hover effect, 3 color variants, 4 sizes |
| `features/design-system/variants/button-outline.tsx` | Created | Bordered button with transparent bg, 4 style variants, 3 sizes |
| `features/design-system/variants/button-minimal.tsx` | Created | Text-only button with underline hover, 3 style variants, 3 sizes |
| `features/design-system/variants/card-glass.tsx` | Created | Glassmorphism card with backdrop blur, 6 compound components |
| `features/design-system/variants/card-solid.tsx` | Created | Opaque card with shadow elevation, 6 compound components |
| `features/design-system/variants/input-standard.tsx` | Created | Label-above input with error message, forwardRef |
| `features/design-system/variants/input-floating.tsx` | Created | Floating label with animated transition, forwardRef |
| `features/design-system/variants/badge-pill.tsx` | Created | Pill badge with solid/subtle/outline variants, 5 colors |
| `features/design-system/variants/badge-dot.tsx` | Created | Status dot badge with optional ping animation, 5 colors |

### Pre-Audit Fixes (Applied Before Task 6)

| File | Action | Purpose |
|---|---|---|
| `src/compose/variant-schema.ts` | Modified | Added `testIds: z.array(z.string()).min(1)` field |
| `features/auth-login/variants/variant.json` | Modified | Added `testIds` arrays to all 3 variant entries |
| `features/auth-login/variants/email-password-basic.tsx` | Modified | Added 6 `data-testid` attributes |
| `features/auth-login/variants/social-oauth.tsx` | Modified | Added 6 `data-testid` attributes |
| `features/auth-login/variants/hybrid.tsx` | Modified | Added 8 `data-testid` attributes |
| `src/compose/color-config.ts` | Modified | Added `--surface-hover`, `--surface-alt`, `--text-muted` tokens |

---

## Key Decisions

### 1. No Skins for Design System (Skins Are Page-Level Only)

The pre-audit identified that the variant/skin wrapper model (`children: ReactNode`) does not make sense for atomic UI components. You cannot wrap a `<Button>` in a layout shell the way you wrap a login form in a glassmorphism card.

**Decision:** `design-system` sets `hasVariants: true` with no `hasSkins` field (effectively false). Skins only apply to page-level features like auth-login, dashboard, etc. Visual variation within primitives is handled by CVA internal variants (e.g., `variant: "primary" | "secondary" | "ghost"`).

This resolves the "variant means two different things" confusion from the pre-audit. Feature-level variants are structural alternatives (gradient button vs outline button vs minimal button). CVA variants are style props within a single structural choice.

### 2. Badge Gets 2 Variants (Not 1)

The pre-audit flagged that a single badge variant offers no choice to the AI. The plan originally had 1 badge variant.

**Decision:** Two badge variants with meaningfully different use cases:
- `badge-pill` -- traditional rounded tag/label with solid, subtle, and outline treatments
- `badge-dot` -- compact status indicator with a colored dot and optional ping animation

These are structurally different components, not just style variations of the same thing. `badge-pill` is for labeling; `badge-dot` is for live status.

### 3. pnpm Workspaces + Bundled Template

Carried from Phase 2. The project uses pnpm workspaces with the template as a checked-in Next.js project. `bootstrap.ts` uses `cpSync` instead of `create-next-app`.

### 4. Design-System Components Use Named Exports (Deviation from Standard)

All 9 variants use named exports (`export { ButtonGradient, buttonVariants }`) instead of the standard's required default export. This was flagged as CRITICAL in the post-audit.

The likely rationale: components like cards have 6 compound exports (`Card`, `CardHeader`, etc.) which cannot be expressed as a single default export. Buttons export both the component and the `buttonVariants` CVA config for reuse.

**This needs resolution.** Either update the standard to allow named exports for component-level features, or refactor the variants to use default exports with supplementary exports moved elsewhere.

---

## Deviations from Plan

| Plan | Actual | Reason |
|---|---|---|
| 8 variants (3 buttons, 2 cards, 2 inputs, 1 badge) | 9 variants (3 buttons, 2 cards, 2 inputs, 2 badges) | Pre-audit: 1 badge variant is meaningless in a choice system |
| 3 skins (clean-modern, glassmorphism, brutalist) | 0 skins | Pre-audit: skin wrapper model doesn't apply to atomic components |
| Total: 8 variants + 3 skins = 11 files | Total: 9 variants + 0 skins = 9 files | Net -2 files |
| Default exports per standard | Named exports throughout | Not yet reconciled with standard |

---

## Pre-Audit Findings Summary

The Phase 3 pre-audit (`3-pre-audit.md`) identified 4 CRITICAL, 3 HIGH, 4 MEDIUM, and 1 LOW findings across auth-login compliance, token mismatches, and the variant/skin model question. Key blocking items that were resolved:

| Finding | Resolution |
|---|---|
| CRITICAL: No testIds in variant schema | Added to `variant-schema.ts` |
| CRITICAL: No data-testid in auth-login variants | Added to all 3 variant TSX files |
| CRITICAL: Variant/skin model breaks for primitives | Decided: hasSkins false for design-system |
| CRITICAL: Badge with 1 variant is meaningless | Added badge-dot as second variant |
| HIGH: Token mismatches (surface-hover, text-muted) | Added missing tokens to color-config.ts |
| HIGH: Standard doesn't address non-skin features | Not yet resolved (post-audit LOW finding) |

---

## Post-Audit Findings Summary

The Phase 3 post-audit (`3-post-audit.md`) found 1 CRITICAL, 2 HIGH, 4 MEDIUM, 3 LOW findings:

| Severity | Finding | Status |
|---|---|---|
| CRITICAL | All 9 variants use named exports (standard requires default) | **Unresolved** |
| HIGH | `red-600/700/800` in button-gradient (non-semantic Tailwind default) | **Unresolved** |
| HIGH | `border-white/*` in card-glass (raw color, redundant with `glass` class) | **Unresolved** |
| MEDIUM | Generic testIds (`button`, `card`) lack feature-level specificity | Acceptable with documentation |
| MEDIUM | Card compound sub-components have no testIds | **Unresolved** |
| MEDIUM | `text-white` on solid surfaces | Acceptable (correct behavior) |
| MEDIUM | Shimmer `via-white/20` | Acceptable (decorative effect) |
| LOW | Missing explicit `hasSkins: false` in feature.json | **Unresolved** |
| LOW | Component standard lacks primitives exemption for skins | **Unresolved** |
| LOW | No skins directory (correct, but not explained in standard) | Acceptable |

---

## Unresolved Items

### Must-Fix (Blocking for Phase 4)

1. **Named exports vs default exports.** The standard says default exports. All 9 design-system variants and the generation engine's import assumptions need to be aligned. Either fix the variants or update the standard. Recommend updating the standard to allow named exports for component-level features since compound components (Card + 5 sub-components) cannot use default export.

2. **`red-600/700/800` in button-gradient.tsx.** Replace with error token variations or extend the error scale in the color system.

3. **`border-white/*` in card-glass.tsx.** Remove redundant inline borders; `glass` CSS class already handles themed borders.

### Should-Fix

4. Add `"hasSkins": false` explicitly to `features/design-system/feature.json`.
5. Add primitives exemption note to `docs/component-standard.md` section 1 or 5.
6. Add testIds to card compound sub-components (`card-header`, `card-title`, etc.).
7. `core-nextjs` feature stub still does not exist (carried from Phase 2).
8. auth-login parameter wiring still not implemented (carried from Phase 2).
9. auth-login `next-auth.d.ts` still missing from server directory (carried from Phase 2).

---

## Codebase State

### Feature Catalog

| Feature | Variants | Skins | Server Files | Status |
|---|---|---|---|---|
| `auth-login` | 3 (email-password-basic, social-oauth, hybrid) | 3 (glassmorphism, minimal-centered, split-screen) | 6 (auth.ts, auth.config.ts, admin-auth.ts, route.ts, middleware.fragment.ts, user.prisma) | Complete |
| `design-system` | 9 (3 buttons, 2 cards, 2 inputs, 2 badges) | 0 | 0 | Complete (post-audit items pending) |
| `core-nextjs` | -- | -- | -- | Not yet created |

**Total catalog:** 2 features, 12 variants, 3 skins, 6 server files.

### Key Files

| File | Purpose |
|---|---|
| `docs/component-standard.md` | Canonical feature authoring standard |
| `src/compose/variant-schema.ts` | Zod schema for variant.json validation |
| `src/compose/color-config.ts` | CSS generation from hex color inputs |
| `src/scaffold/bootstrap.ts` | Project scaffolding via template copy |
| `src/colors/palette.ts` | Color scale generation (50-950 from hex) |

### What Works

- Feature directory structure validated for 2 features
- Variant schema validates testIds requirement
- Color system generates complete themed CSS with dark mode
- Catalog loader can parse both features
- Bootstrap copies bundled template via cpSync

### What Does Not Yet Work

- No assembler to compose features into a generated project
- No generation engine to run quality gates
- No dependency resolver (auth-login requires core-nextjs which doesn't exist)
- Named export pattern in design-system conflicts with standard

---

## Prerequisites for Phase 4

Phase 4 scope: Assembler (Task 7-8) -- the engine that reads the catalog, resolves dependencies, selects variants/skins, and writes the output project.

### Blocking

1. **Resolve the export pattern.** The assembler needs to know how to import components. If variants use named exports, the assembler's import generation must use `import { Component } from` syntax. If default, `import Component from`. This must be decided before the assembler is built.

2. **Fix the 3 post-audit must-fix items** (named exports, red-600, border-white) so the assembler builds against clean reference features.

### Recommended

3. **Create `core-nextjs` feature stub.** The assembler will need to resolve `requires: ["core-nextjs"]` for both auth-login and design-system. At minimum this needs a `feature.json` with the base Next.js files declared in `provides`.

4. **Define the assembler's variant selection interface.** The assembler needs to pick one variant per feature. How does it decide? Config file explicit choice? AI selection from `whenToUse` + `capabilities`? Default to lowest complexity? This should be specified before implementation.

5. **Define the skin composition contract.** The assembler wraps a variant in a skin. The skin receives `children`. But skin files are in `features/<feature>/skins/` -- the assembler needs to know how to import the skin, pass the variant as children, and write the composed page. The template for this composition should be designed before coding.
