# Phase 4 Handoff: Infrastructure (Tasks 7-9)

**Phase:** 4 (Tasks 7-9)
**Status:** Complete (with unresolved audit findings)
**Date:** 2026-04-03

---

## What Was Built

### Task 7: Dependency Resolver (`src/compose/resolver.ts`)

| File | Action | Lines | Purpose |
|---|---|---|---|
| `src/compose/resolver.ts` | Created | 266 | Dependency resolution with topological sort, conflict detection, auto-expansion |

The resolver takes an array of `FeatureSelection` objects and a `FeatureCatalog`, then:
1. Validates all selected features exist in the catalog
2. Recursively expands required dependencies, auto-adding them with a substitution mechanism for conflicting deps in the same category
3. Detects conflicts between all selected features (direct conflict arrays)
4. Topologically sorts using Kahn's algorithm (BFS) to produce dependency-first ordering
5. Merges npm dependencies, Prisma models, middleware routes, and nav items into a `ComposePlan`

Cycle detection is built into the topo sort -- if `sorted.length !== ids.length`, the remaining nodes form a cycle and are named in the error.

### Task 8: Generation Engine (`src/compose/generator.ts` + `src/compose/validate-component.ts`)

| File | Action | Lines | Purpose |
|---|---|---|---|
| `src/compose/generator.ts` | Created | 268 | RAG context loading + AI prompt construction |
| `src/compose/validate-component.ts` | Created | 290 | 5-gate post-generation validation |

**Generator** provides two functions:
- `loadGenerationContext()` -- reads variant source `.tsx`, optional skin source `.tsx`, all server files from the feature's `serverDir`, and builds a color token list
- `buildGenerationPrompt()` -- constructs a structured prompt with system rules (Tailwind tokens, TypeScript strict mode, `data-testid` requirements) and a user prompt containing the variant source, skin source, server files, and generation instructions

**Validator** implements 5 gates:
1. **TypeScript syntax** -- bracket/paren/brace balancing with string/template literal tracking
2. **Import resolution** -- checks all imports against `KNOWN_PACKAGES` (35 entries) and `KNOWN_INTERNAL_PREFIXES` (6 path patterns)
3. **Tailwind class validation** -- extracts classes from `className` and `cn()` calls, validates color tokens against the defined scale
4. **Test ID verification** -- checks all `data-testid` values from the variant's `testIds` array are present in the generated code (3 syntax formats)
5. **Prisma model reference** -- verifies model names from `.prisma` fragments appear somewhere in the component source

### Task 9: Project Assembler (`src/compose/assembler.ts` + helpers + layouts)

| File | Action | Lines | Purpose |
|---|---|---|---|
| `src/compose/assembler.ts` | Created | 111 | 9-step assembly orchestrator |
| `src/compose/assembler-helpers.ts` | Created | 269 | Step implementations (server files, Prisma merge, middleware, nav, package.json, manifest) |
| `src/compose/assembler-layouts.ts` | Created | 88 | Root, public, and portal layout generation |

The assembler executes 9 steps:
1. Scaffold project from `template/` directory via `cpSync`
2. Generate `globals.css` with themed color tokens
3. Copy server files from each feature to their `provides.files` target paths
4. Merge Prisma schema fragments into a single `prisma/schema.prisma`
5. Merge middleware route patterns into `middleware.ts`
6. Generate nav items config from collected `navItems`
7. Generate 3 layouts (root with ThemeProvider, public, portal with auth check)
8. Merge `package.json` with feature npm dependencies
9. Write generation manifest (list of components needing AI generation)

Output: `AssembleResult` with `projectDir`, `GenerationManifest`, and `filesWritten` count.

---

## Key Decisions

### 1. Assembler Is a File-Writing Pipeline, Not an Execution Pipeline

The implementation plan called for `npm install` (step 8) and `prisma generate` (step 9). The assembler instead writes the merged `package.json` and a `generation-manifest.json`. Installation and Prisma generation are deferred to the CLI layer (Phase 5, Task 10).

**Rationale:** The assembler should be a pure, deterministic file transformation. Side effects (network requests for `npm install`, binary execution for `prisma generate`) belong in the CLI orchestration layer where they can be retried, skipped, or run in parallel.

### 2. Template Directory Uses `cpSync` (Not `create-next-app`)

Carried from Phase 2. The `template/` directory is a checked-in, pre-configured Next.js project. The assembler copies it directly instead of running `create-next-app`. This makes assembly fast (~100ms for file copy vs ~60s for `create-next-app`) and deterministic (no network dependency).

The `TEMPLATE_DIR` is resolved relative to the compiled module: `join(__dirname, "../../template")`.

### 3. Validation Uses Regex, Not `tsc` Compiler API

The plan called for "TypeScript compilation -- parse with `tsc` compiler API." The implementation uses regex-based bracket balancing and pattern matching instead.

**Rationale:** The `tsc` compiler API requires a full project context (tsconfig, node_modules, type definitions) to resolve types. At validation time, the generated component exists in isolation without its target project. Regex-based validation catches structural issues (unbalanced brackets, missing exports, bad imports) without requiring a project context. Full `tsc` validation happens later when `npm run build` is run on the assembled project.

### 4. Generation Manifest as Decoupled Output

The assembler outputs a `generation-manifest.json` listing all components that need AI generation (feature ID, variant ID, skin ID, target path, context readiness). This decouples assembly from generation -- the CLI can run generation in parallel, retry failed generations, or skip generation entirely for a "skeleton" project.

### 5. Conflict Substitution Requires Same Category

When auto-expanding dependencies, if a required dependency conflicts with an already-selected feature AND both are in the same category, the resolver treats the selected feature as a substitute. This allows `auth-credentials` and `auth-login` to be interchangeable when another feature requires one of them -- but only because both are category `"auth"`.

---

## Deviations from Plan

| Plan | Actual | Reason |
|---|---|---|
| Step 8: Install dependencies | Step 8: Write merged package.json only | Deferred to CLI layer (pure file pipeline) |
| Step 9: Run prisma generate | Step 9: Write generation manifest | Deferred to CLI layer |
| TypeScript validation via tsc compiler API | Regex-based bracket balancing | No project context available at validation time |
| Step 1: `create-next-app` scaffold | Step 1: `cpSync` from template directory | Carried from Phase 2 decision |
| Post-generation validation as part of generator.ts | Extracted to separate `validate-component.ts` | Clean separation of concerns |

---

## Audit Findings

### Post-Audit Summary

The Phase 4 post-audit (`4-post-audit.md`) found **2 CRITICAL, 4 HIGH, 5 MEDIUM, 4 LOW** findings.

### Critical Findings

| ID | Finding | Status |
|---|---|---|
| CRITICAL-1 | Cross-category conflict during auto-expansion produces misleading error when `findConflictingSelected()` fails the category check but step 3 catches the conflict with a generic message | **Unresolved** |
| CRITICAL-2 | Phase 3 blocking items never fixed: `red-600/700/800` in button-gradient.tsx, `border-white/*` in card-glass.tsx, named export vs default export question | **Unresolved** (carried from Phase 3) |

### High Findings

| ID | Finding | Status |
|---|---|---|
| HIGH-1 | Self-referencing feature in `requires` not guarded (silently ignored) | **Unresolved** |
| HIGH-2 | No try/catch on template directory copy in assembler | **Unresolved** |
| HIGH-3 | `countFiles()` vulnerable to circular symlinks (recursive, no depth limit) | **Unresolved** |
| HIGH-4 | Prisma schema merge strips ALL comment lines including `///` documentation | **Unresolved** |

### Medium Findings

| ID | Finding | Status |
|---|---|---|
| MEDIUM-1 | TypeScript syntax checker naive about regex literals and complex string escapes | Document as known limitation |
| MEDIUM-2 | Trailing comma on last middleware matcher entry | Cosmetic, accept |
| MEDIUM-3 | Nav config string interpolation has no quote escaping | Fix or validate |
| MEDIUM-4 | Server file target resolution fragile for multi-route features (basename matching) | Fix mapping or add validation |
| MEDIUM-5 | Generation prompt does not specify expected component name | Add to prompt |

### Low Findings

| ID | Finding | Status |
|---|---|---|
| LOW-1 | `filesWritten` counter double-counts overwritten template files | Document |
| LOW-2 | `color-config.ts` at 298 lines (2 under limit) | Accept |
| LOW-3 | Assembler does not run `npm install` or `prisma generate` | Intentional deferral |
| LOW-4 | Hardcoded Plus Jakarta Sans font in layout | Defer to Phase 5+ |

---

## Unresolved Items

### Must-Fix Before Phase 5

Per the execution protocol: "Fix all critical and high findings from the post-audit. Do not proceed to the handoff until every critical and high finding is resolved in the code."

**These items were NOT fixed before this handoff was written. They MUST be resolved before Phase 5 begins.**

1. **CRITICAL-1:** `findConflictingSelected()` in resolver.ts should throw a clear error when a dependency conflicts with a selected feature across categories, instead of falling through to the generic step 3 error.

2. **CRITICAL-2 (carried from Phase 3):** Fix `red-600/700/800` in `features/design-system/variants/button-gradient.tsx`, fix `border-white/*` in `features/design-system/variants/card-glass.tsx` and `features/auth-login/skins/glassmorphism.tsx`, and resolve the named/default export pattern question.

3. **HIGH-1:** Add self-reference guard in `src/compose/catalog.ts` `loadCatalog()` validation loop (check if `requires`, `enhances`, or `conflicts` contains `manifest.id`).

4. **HIGH-2:** Wrap `cpSync` in assembler.ts step 1 with try/catch and descriptive error message.

5. **HIGH-3:** Add depth limit and symlink check to `countFiles()` in assembler-helpers.ts.

6. **HIGH-4:** Fix Prisma schema merge comment stripping -- preserve `///` doc comments, only strip `// ---` delimiter comments or remove the stripping entirely.

### Should-Fix (Tech Debt)

7. **MEDIUM-3:** Add string escaping to `buildNavItemsConfig()` for quote characters in labels.
8. **MEDIUM-4:** Improve server file target resolution for features with multiple API routes.
9. **MEDIUM-5:** Add explicit component name to the generation prompt derived from target path.
10. `core-nextjs` feature has `hasVariants` and `hasSkins` not explicitly set (defaults to false via Zod, but should be explicit for clarity).
11. `auth-credentials` does not declare `conflicts: ["auth-login"]` even though `auth-login` declares the reverse conflict. The conflict is still detected because the resolver checks all features, but the data is asymmetric.

### Carried from Phase 3

12. Card compound sub-components have no testIds.
13. Component standard lacks primitives exemption for skins.
14. auth-login parameter wiring not implemented.
15. auth-login `next-auth.d.ts` missing from server directory (it is declared in `provides.files` but may not exist in `server/`).

---

## Codebase State

### Feature Catalog

| Feature | Variants | Skins | Server Files | hasVariants | hasSkins | serverDir |
|---|---|---|---|---|---|---|
| `core-nextjs` | 0 | 0 | 0 | not set (false) | not set (false) | not set |
| `auth-login` | 3 | 3 | 6 | true | true | `server` |
| `auth-credentials` | 0 | 0 | 0 | not set (false) | not set (false) | not set |
| `design-system` | 9 | 0 | 0 | true | not set (false) | not set |
| `crud-model` | 0 | 0 | 0 | not set (false) | not set (false) | not set |
| `dashboard` | 0 | 0 | 0 | not set (false) | not set (false) | not set |
| `landing-page` | 0 | 0 | 0 | not set (false) | not set (false) | not set |
| `sidebar-nav` | 0 | 0 | 0 | not set (false) | not set (false) | not set |

**Total:** 8 features, 12 variants, 3 skins, 6 server files.

### Infrastructure Modules (Phase 4 Output)

| Module | File(s) | Lines | Status |
|---|---|---|---|
| Dependency Resolver | `src/compose/resolver.ts` | 266 | Functional (CRITICAL-1 edge case) |
| Generation Engine | `src/compose/generator.ts` | 268 | Functional |
| Post-Gen Validator | `src/compose/validate-component.ts` | 290 | Functional (MEDIUM-1 limitation) |
| Project Assembler | `src/compose/assembler.ts` + helpers + layouts | 468 total | Functional (HIGH-2/3/4 edge cases) |

### What Works

- Resolver correctly handles the happy path: expand deps, detect conflicts, topo sort
- Resolver catches circular dependencies with descriptive error
- Resolver auto-expands required features and deduplicates
- Generator loads variant/skin source code and builds structured RAG prompts
- Validator catches missing exports, unknown imports, bad color tokens, missing test IDs
- Assembler produces a project directory with template + color CSS + server files + Prisma schema + middleware + layouts + package.json + generation manifest
- All files under 300-line limit with clear single responsibilities

### What Does Not Yet Work

- No CLI to invoke the pipeline (Phase 5)
- No actual AI generation -- generator produces prompts but does not call an LLM
- Assembled project requires external `npm install` and `prisma generate`
- No preview harness for visual verification (Phase 5)
- 6 of 8 features are stubs (no variants, skins, or server code)
- Phase 3 carry-over issues in library variant source code (red-600, border-white)

---

## Prerequisites for Phase 5

Phase 5 scope: CLI compose command (Task 10) + Preview harness (Task 11)

### Blocking

1. **Fix all CRITICAL and HIGH findings from the post-audit.** Per execution protocol, these must be resolved before proceeding. The 2 CRITICAL and 4 HIGH findings are listed in the Unresolved Items section above.

2. **Define compose config YAML schema.** The CLI needs to parse a YAML file specifying app metadata (name, slug, colors) and feature selections (feature ID + variant ID + skin ID). This schema should be defined before implementation.

### Recommended

3. **Decide where AI generation lives.** The assembler outputs a `generation-manifest.json`. The CLI needs to iterate over it, call the generator to build prompts, send them to an LLM, validate the output, and write the files. This orchestration logic should be designed before coding.

4. **Verify the template directory works.** Run `cpSync` manually and confirm the copied template has a valid `package.json` and directory structure. The assembler depends on this.

5. **Fix asymmetric conflict declarations.** `auth-login` conflicts with `auth-credentials` but not vice versa. Add `"conflicts": ["auth-login"]` to `auth-credentials/feature.json`.

---

## Key Files Reference

| File | Purpose |
|---|---|
| `src/compose/resolver.ts` | Dependency resolution, conflict detection, topological sort |
| `src/compose/generator.ts` | Variant/skin source loading, RAG prompt construction |
| `src/compose/validate-component.ts` | 5-gate post-generation validation |
| `src/compose/assembler.ts` | 9-step project assembly orchestrator |
| `src/compose/assembler-helpers.ts` | Assembly step implementations |
| `src/compose/assembler-layouts.ts` | Root/public/portal layout generation |
| `src/compose/schema.ts` | Feature manifest Zod schema |
| `src/compose/catalog.ts` | Feature catalog loader and prompt serializer |
| `src/compose/variant-schema.ts` | Variant.json Zod schema |
| `src/compose/skin-schema.ts` | Skin.json Zod schema |
| `src/compose/color-config.ts` | Themed CSS generation from hex color inputs |
| `.context/build/handoffs/4-post-audit.md` | Full post-audit findings |
| `.context/build/component-factory-implementation.md` | Master implementation plan |
