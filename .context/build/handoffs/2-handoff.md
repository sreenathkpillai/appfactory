# Phase 2 Handoff: First Feature + Color System

**Phase:** 2 (Tasks 3-4) + Architecture Change
**Status:** Complete
**Date:** 2026-04-03

---

## What Was Built

### Task 3: auth-login Feature

| File | Action | Purpose |
|------|--------|---------|
| `features/auth-login/feature.json` | Created | Feature manifest (auth category, hasVariants/hasSkins true) |
| `features/auth-login/variants/variant.json` | Created | 3 variant entries: email-password-basic, social-oauth, hybrid |
| `features/auth-login/variants/email-password-basic.tsx` | Created | Simple credentials login form (137 lines) |
| `features/auth-login/variants/social-oauth.tsx` | Created | Google + GitHub OAuth buttons with email fallback (143 lines) |
| `features/auth-login/variants/hybrid.tsx` | Created | Combined credentials + OAuth login (218 lines) |
| `features/auth-login/skins/skin.json` | Created | 3 skin entries: glassmorphism, minimal-centered, split-screen |
| `features/auth-login/skins/glassmorphism.tsx` | Created | Frosted glass card on gradient mesh background (35 lines) |
| `features/auth-login/skins/minimal-centered.tsx` | Created | Clean centered card on neutral background (23 lines) |
| `features/auth-login/skins/split-screen.tsx` | Created | Two-column branding + form layout (53 lines) |
| `features/auth-login/server/auth.ts` | Created | Full NextAuth config with CredentialsProvider |
| `features/auth-login/server/auth.config.ts` | Created | Edge-safe NextAuth config (JWT, callbacks, route protection) |
| `features/auth-login/server/admin-auth.ts` | Created | `requireAdmin()` and `requireAuth()` helpers |
| `features/auth-login/server/route.ts` | Created | NextAuth API route handler (GET + POST) |
| `features/auth-login/server/middleware.fragment.ts` | Created | Middleware fragment for route protection |
| `features/auth-login/server/user.prisma` | Created | User Prisma model fragment |

### Task 4: Tailwind 4 Color System

| File | Action | Purpose |
|------|--------|---------|
| `src/compose/color-config.ts` | Created | `generateColorCSS()` function (286 lines of CSS output) |

**`generateColorCSS()`** takes a `ColorInput` (primary, secondary, accent hex + optional semantic colors), calls `palette.ts`'s `generatePalettes()` to build 50-950 scales, then emits a complete CSS file containing:
- `@custom-variant dark` declaration for Tailwind 4 class-based dark mode
- `:root` block with all color scales as CSS custom properties
- `.dark` block with inverted scales for dark mode
- `@theme inline` block mapping custom properties to Tailwind tokens
- Glassmorphism utilities (`.glass`, `.glass-strong`, `.glass-subtle`)
- Glow effects, gradient text, scrollbar styling, focus rings
- Fluid typography, gradient mesh backgrounds, sidebar gradients
- Reduced motion media query

### Architecture Change: pnpm Workspaces + Bundled Template

| File | Action | Purpose |
|------|--------|---------|
| `pnpm-workspace.yaml` | Created | Declares `template` and `harness` as workspace packages |
| `template/` | Created | Pre-built Next.js project (package.json, tsconfig, prisma, src/) |
| `src/scaffold/bootstrap.ts` | Rewritten | Switched from `create-next-app` + npm to `cpSync(TEMPLATE_DIR)` + `pnpm install` |

**Rationale:** `create-next-app` was slow (~60s), non-deterministic (version drift), and brittle (network failures). The bundled template is a checked-in Next.js project that gets copied via `cpSync`. Dependencies are resolved via `pnpm install` against the template's own `package.json`. This is faster, deterministic, and works offline.

---

## Key Decisions

### Feature Structure

1. **auth-login requires `["core-nextjs", "design-system"]`.** These dependencies don't exist in the catalog yet, so dependency resolution would fail if enforced. The catalog loader currently validates that required features exist in the catalog, so loading auth-login standalone would error. This is acceptable because in production the full catalog will always be loaded together.

2. **All 3 skins declare `compatibleWith: ["email-password-basic", "social-oauth", "hybrid"]`.** Every skin works with every variant. This is correct for auth-login where skins are pure layout wrappers and variants are self-contained forms. This may not hold for other features.

3. **Server files use `@/` imports for cross-module references** (e.g., `import { prisma } from "@/lib/prisma"`). These resolve in the output project, not in the feature directory. The files are not independently compilable from the features directory.

4. **`auth.ts` uses relative import for `auth.config`.** `import { authConfig } from "./auth.config"` -- this is correct because both files land in `src/lib/` in the output project. The comment notes the generation engine may adjust this.

5. **Variants hardcode headings** ("Welcome back", "Sign in to your account"). The `feature.json` defines `loginHeading` and `loginSubheading` parameters, but the variant TSX files don't read them. This means parameterization is declared but not wired.

### Color System

6. **Dark mode uses inverted scale mapping.** `darkInvertedScale()` maps step 50 to the value of 950, 100 to 900, etc. This is a common approach but can produce poor contrast ratios for mid-range steps (400-600) depending on the input color.

7. **Glassmorphism dark mode uses hardcoded RGBA values** (`rgba(20, 28, 46, 0.75)`, `rgba(14, 20, 36, 0.78)`). These are bluish tints that may clash with non-blue color schemes. The standard says no hardcoded colors, but these are opacity/blur effects where exact values matter.

8. **`generateColorCSS()` produces a single monolithic CSS string.** It includes base styles, utilities, and theme mapping all in one output. If a feature only needs the color tokens (not glassmorphism utilities), it gets everything.

### Architecture

9. **Template is a full Next.js project, not a skeleton.** It includes `node_modules/` (gitignored), `package.json` with all standard deps, `tsconfig.json`, `postcss.config.mjs`, and `prisma/` directory. The assembler adds feature-specific files on top.

---

## Deviations from Plan

1. **Architecture change not in original plan.** The switch from `create-next-app` to bundled template + pnpm workspaces was an emergent decision during Phase 2. The plan assumed `create-next-app` would continue to be used in Phase 4 (Task 9, Assembler). This deviation improves the system but means the assembler task (Task 9) needs to work with `cpSync` + `pnpm install` instead of `create-next-app`.

2. **`design-system` feature.json created early.** The plan places design-system in Phase 3 (Task 6), but a `features/design-system/feature.json` already exists without variants or skins. This was likely created as a dependency stub so auth-login's `requires: ["design-system"]` would validate.

3. **No `core-nextjs` feature exists.** auth-login requires it, but it doesn't exist in the catalog. The catalog loader would throw an error if both features were loaded together. This is a known gap -- `core-nextjs` needs to be created before full catalog validation works.

---

## Audit Findings

No formal pre/post audit was run for Phase 2. Retroactive findings:

| Severity | Finding |
|----------|---------|
| **HIGH** | **Missing `data-testid` attributes.** None of the 3 variant TSX files contain `data-testid` attributes. The component standard (Task 5) requires them. The `variant.json` also lacks `testIds` fields (schema gap from Phase 1). Both the implementation and schema need updating. |
| **HIGH** | **Undeclared parameter wiring.** `feature.json` declares `loginHeading`, `loginSubheading`, `appName` parameters, but variant TSX files hardcode these strings. The generation engine has no mechanism to inject parameter values into TSX templates yet. |
| **HIGH** | **Missing `core-nextjs` feature.** auth-login requires it. Running `validate-catalog.ts` with auth-login loaded will throw a dependency error. |
| **MEDIUM** | **`bg-surface-hover` token used but not defined.** The social-oauth and hybrid variants use `hover:bg-surface-hover`, but `color-config.ts` does not define `--color-surface-hover` or `--surface-hover` in the `@theme inline` block. This will produce a Tailwind warning or invisible hover state. |
| **MEDIUM** | **`bg-surface-alt` token used in minimal-centered skin but not defined.** The skin uses `bg-surface-alt` but this token doesn't exist in `color-config.ts`. |
| **MEDIUM** | **`text-text-muted` token used in variants but not defined.** Variants reference `text-text-muted` and `placeholder:text-text-muted`, but `color-config.ts` defines `--text-tertiary` (not `--text-muted`). The component standard says to use `text-text-muted` but the color system uses `text-text-tertiary`. |
| **MEDIUM** | **Duplicated SVG icon components.** `GoogleIcon` and `GitHubIcon` are duplicated verbatim between `social-oauth.tsx` and `hybrid.tsx`. These should be shared, or at minimum the duplication should be documented as intentional (features are self-contained). |
| **LOW** | **auth.config.ts uses `as unknown as Record<string, unknown>` casts** for role access. This works but is fragile. A proper `next-auth.d.ts` type augmentation is listed in `provides.files` but not included in the server directory. |
| **LOW** | **`color-config.ts` hardcodes dark glass RGBA values** that assume a blue-ish dark theme. Non-blue color schemes may look inconsistent. |

---

## Codebase State

- **Works:** Feature directory structure is complete. Catalog loads auth-login with 3 variants and 3 skins. `color-config.ts` generates valid CSS with `@theme inline`. Bootstrap copies template via `cpSync`.
- **Partially works:** auth-login can't be loaded alongside dependency features (`core-nextjs` doesn't exist). Token names have mismatches between components and color system.
- **Not yet working:** No assembler to combine features into a project. No generation engine. No dependency resolver.

---

## Prerequisites for Phase 3

1. **Reconcile token names.** Before building design-system as the second reference feature, fix the mismatch between `text-text-muted` (used in variants) and `text-text-tertiary` (defined in color-config). Also add `--surface-hover` and `--surface-alt` tokens to `color-config.ts`, or update components to use existing tokens.

2. **Decide on `data-testid` approach.** Add `testIds` to variant schema, then add testids to auth-login variant TSX files. This should happen before design-system is built so the second feature is correct from the start.

3. **Create `core-nextjs` feature stub** (at minimum a `feature.json` with `hasVariants: false, hasSkins: false`) so catalog validation passes.

4. **Component standard doc (Task 5) should be written first** so design-system (Task 6) follows the standard from day one.
