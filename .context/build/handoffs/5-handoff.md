# Phase 5 Handoff: CLI Compose Command + Preview Harness (Tasks 10-11)

**Phase:** 5 (Tasks 10-11)
**Status:** Complete (with unresolved audit findings)
**Date:** 2026-04-03

---

## What Was Built

### Task 10: CLI Compose Command

| File | Action | Lines | Purpose |
|---|---|---|---|
| `bin/appfactory.ts` | Modified | 151 | Added `compose` subcommand alongside existing `generate` command |
| `src/compose/compose-config.ts` | Created | 35 | Zod schema + loader for compose YAML config |
| `examples/compose.yaml` | Created | 14 | Example compose configuration selecting 4 features |

The CLI now has two commands:
- `appfactory generate -c <config.yaml> -o <dir>` -- original monolithic generation
- `appfactory compose -c <compose.yaml> -o <dir>` -- composable feature-based generation

The `compose` command executes an 8-step pipeline:
1. Load and validate compose config YAML
2. Load the feature catalog from `features/`
3. Map config feature entries to `FeatureSelection[]`
4. Resolve dependencies via the Phase 4 resolver (topological sort, auto-expansion)
5. Assemble project via the Phase 4 assembler (template copy, server files, Prisma merge, middleware, nav, package.json, generation manifest)
6. Install dependencies (`pnpm install`)
7. Generate Prisma client (`pnpm exec prisma generate`)
8. Print summary with next steps

### Task 11: Preview Harness

| File | Action | Lines | Purpose |
|---|---|---|---|
| `harness/index.html` | Created | 12 | Vite entry point |
| `harness/src/main.tsx` | Created | 10 | React root mount |
| `harness/src/App.tsx` | Created | 51 | Dynamic component loader via URL query params |
| `harness/src/globals.css` | Created | 208 | Full design token system (light + dark mode) |
| `harness/src/lib/utils.ts` | Created | 6 | `cn()` Tailwind merge utility |
| `harness/package.json` | Created | 28 | Vite + React + Tailwind 4 dependencies |
| `harness/vite.config.ts` | Created | 17 | Vite config with React, Tailwind, path aliases |
| `harness/tsconfig.json` | Created | 22 | TypeScript config for the harness |

The harness is a standalone Vite + React 19 application that dynamically imports and renders components via URL query parameters:
- `?component=path/to/component` -- the component to preview
- `?theme=dark` -- toggle dark mode
- `?wrapper=path/to/skin` -- optional skin wrapper

It includes the full design token system (primary/secondary/accent/neutral scales, semantic tokens, dark mode, glass utilities) matching what generated projects use. A pre-built `dist/` exists.

---

## Key Decisions

### 1. Compose Config Is Minimal (Separate from Generate Config)

The compose config (`compose-config.ts`) is a separate, smaller schema from the generate config (`src/config/schema.ts`). It only requires `app` (name, slug, description), `colors` (primary, secondary, accent), and `features[]` (feature id, optional variant, optional skin, optional parameters).

This means compose and generate have different config formats. A user cannot use the same YAML for both commands. This is intentional -- compose configs are simpler because most structure comes from the feature catalog.

### 2. CLI Uses pnpm for Compose, Generate Uses npm

The compose command hardcodes `pnpm install` and `pnpm exec prisma generate`. The original generate command delegates to `generate()` in `src/index.js` which likely uses npm (per the project CLAUDE.md). This creates a package manager split between the two commands. Flagged as HIGH-3 in the audit.

### 3. Harness Is Self-Contained (Not a Workspace Member)

The harness has its own `package.json` and `node_modules` rather than being a pnpm workspace member. This keeps it independent -- it can be deleted or replaced without affecting the factory. However, it means duplicate dependencies (React, Tailwind) and no shared types.

### 4. Dynamic Import via URL Parameter

The harness uses `import(/* @vite-ignore */ componentPath)` with the component path from `window.location.search`. This is the simplest possible dynamic loading but has security implications (arbitrary path import in dev mode) and practical limitations (no aliases for feature library paths). Flagged as HIGH-1 and HIGH-2 in the audit.

---

## Deviations from Plan

| Plan | Actual | Reason |
|---|---|---|
| Compose config with hex validation | Hex strings accepted without validation | Schema uses `z.string()` not `z.string().regex()` |
| Harness loads feature components | Harness shell only -- no path resolution to features/ | Missing Vite aliases and import bridges |
| npm/pnpm consistency | pnpm hardcoded in compose, npm in generate | No alignment decision made |

---

## Post-Audit Findings Summary

The Phase 5 post-audit (`5-post-audit.md`) found 1 CRITICAL, 3 HIGH, 4 MEDIUM, 3 LOW findings:

| Severity | Finding | Status |
|---|---|---|
| CRITICAL | Example `compose.yaml` fails (dashboard requires auth-credentials, auth-login conflicts) | **Unresolved** |
| HIGH | Harness dynamic import accepts arbitrary paths | **Unresolved** |
| HIGH | Harness cannot load feature library components (no aliases/bridge) | **Unresolved** |
| HIGH | CLI hardcodes pnpm, generate uses npm | **Unresolved** |
| MEDIUM | Color strings not validated as hex | **Unresolved** |
| MEDIUM | Feature/variant/skin IDs not cross-validated against catalog | **Unresolved** |
| MEDIUM | Harness colors hardcoded, not from compose config | **Unresolved** |
| MEDIUM | CLI step count inflated | **Unresolved** |
| LOW | Generic example description | Acceptable |
| LOW | Harness tsconfig disables unused checks | **Unresolved** |
| LOW | Harness dist/ in working tree | **Unresolved** |

---

## Accumulated Technical Debt

### Carried from Phase 3 (Never Fixed)

1. Named exports vs default exports in design-system variants
2. `red-600/700/800` in `button-gradient.tsx` (non-semantic)
3. `border-white/*` in `card-glass.tsx` (raw color)

### Carried from Phase 4 (Never Fixed)

4. Cross-category conflict during auto-expansion produces misleading error
5. Self-referencing feature in `requires` not guarded
6. No try/catch on template directory copy in assembler
7. `countFiles()` vulnerable to circular symlinks
8. Prisma schema merge strips all comments
9. Nav config string interpolation has no escaping
10. Server file target resolution fragile for multi-route features
11. Generation prompt does not specify component name

### New from Phase 5

12. Example `compose.yaml` fails at runtime (dependency conflict)
13. Harness cannot load actual feature components
14. pnpm vs npm inconsistency across commands
15. No hex validation on compose config colors

**Total unresolved items: 15** (3 from Phase 3, 8 from Phase 4, 4 from Phase 5)

---

## Codebase State

### Feature Catalog

| Feature | Category | Requires | Variants | Skins | Server Files | Status |
|---|---|---|---|---|---|---|
| `core-nextjs` | core | -- | No | No | -- | Stub (exists but minimal) |
| `auth-login` | auth | core-nextjs, design-system | 3 | 3 | 6 | Complete |
| `auth-credentials` | auth | -- | No | No | -- | Exists |
| `design-system` | ui | core-nextjs | 9 | 0 | 0 | Complete (audit items pending) |
| `dashboard` | page | core-nextjs, auth-credentials, design-system | No | No | -- | Exists |
| `landing-page` | page | core-nextjs, design-system | No | No | -- | Exists |
| `sidebar-nav` | ui | core-nextjs, design-system | No | No | -- | Exists |
| `crud-model` | data | -- | No | No | -- | Exists |

**Total catalog:** 8 features, 12 variants, 3 skins

### Compose Pipeline Status

| Pipeline Stage | Module | Status |
|---|---|---|
| Config loading | `compose-config.ts` | Works (no hex validation) |
| Catalog loading | `catalog.ts` | Works |
| Dependency resolution | `resolver.ts` | Works (carry-over bugs) |
| Project assembly | `assembler.ts` + helpers | Works (carry-over bugs) |
| AI generation | `generator.ts` | Prompt-only (no AI call wired) |
| Post-gen validation | `validate-component.ts` | Works |
| CLI orchestration | `bin/appfactory.ts` | Works (pnpm hardcoded) |
| Preview harness | `harness/` | Shell only (cannot load real components) |

### What Works

- `appfactory generate` -- original flow, untouched
- `appfactory compose` -- CLI parses config, loads catalog, resolves deps, assembles project, installs, generates Prisma client, prints summary
- Harness builds and serves (Vite dev server + production build)
- Compose config Zod validation catches structural errors

### What Does Not Yet Work

- Example `compose.yaml` will hit a dependency conflict at resolution time
- Harness cannot preview actual feature components (no path bridging)
- No AI generation step is wired into the compose pipeline (prompt is built but never sent)
- No end-to-end test of `appfactory compose` producing a buildable project

---

## Prerequisites for Phase 6

### Blocking

1. **Fix `compose.yaml` dependency conflict.** The example must produce a working resolution. Either update `dashboard.requires` to reference `auth-login` instead of `auth-credentials`, or restructure the auth feature graph so `auth-login` and `auth-credentials` share a common base that `dashboard` can depend on. This is a design decision about the auth feature taxonomy.

2. **Decide the auth feature graph.** The current graph has `auth-login` (login page + NextAuth + skins) and `auth-credentials` (base auth infra). Dashboard depends on `auth-credentials`. But `auth-login` conflicts with `auth-credentials`. This implies `auth-login` is meant to *replace* `auth-credentials` entirely, providing everything `auth-credentials` does plus a login page. If so, `dashboard` should depend on either `auth-login` OR `auth-credentials` (not exclusively `auth-credentials`). The resolver's substitution mechanism was designed for this, but the example still breaks because of how auto-expansion interacts with explicit selection.

3. **Fix pnpm vs npm inconsistency.** The compose command will fail on machines without pnpm. At minimum, detect the package manager or make it configurable.

### Recommended

4. **Wire the harness to the feature library.** Add Vite aliases so `features/` components can be imported. Create minimal stubs for `@/components/ui/*` and `@/lib/*` so feature components' imports resolve.

5. **Add hex validation to compose config colors.** One-line fix: `z.string().regex(/^#[0-9a-fA-F]{6}$/)`.

6. **Run an end-to-end test.** Execute `appfactory compose -c examples/compose.yaml -o /tmp/test` and verify the output builds. This has never been done.

7. **Address the Phase 3/4 debt.** 11 items have been carried across two phases. The `red-600` and `border-white` findings in design-system variants are particularly important because they are RAG context that will teach the AI bad patterns.

---

## Key Files

| File | Purpose |
|---|---|
| `bin/appfactory.ts` | CLI entry point with `generate` and `compose` commands |
| `src/compose/compose-config.ts` | Compose YAML schema (Zod) and loader |
| `examples/compose.yaml` | Example compose config (currently broken -- see CRITICAL-1) |
| `harness/src/App.tsx` | Preview harness component loader |
| `harness/src/globals.css` | Design token system for preview |
| `harness/vite.config.ts` | Harness Vite configuration |
| `harness/package.json` | Harness dependencies |
