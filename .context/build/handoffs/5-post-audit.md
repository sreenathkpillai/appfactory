# Phase 5 Post-Audit: CLI Compose Command + Preview Harness (Tasks 10-11)

**Auditor:** Devil's Advocate
**Date:** 2026-04-03
**Scope:** `bin/appfactory.ts`, `src/compose/compose-config.ts`, `examples/compose.yaml`, `harness/` (all files)

---

## Summary

Phase 5 built the CLI `compose` command and the Vite + React preview harness. The CLI wiring is clean, the compose config schema is minimal and correct, and the harness provides a dynamic component preview via query params. However, the example `compose.yaml` will fail at runtime due to a dependency graph conflict between the features it selects. The harness has a security concern with arbitrary dynamic imports and lacks any mechanism to actually load components from the feature library. Several carry-over items from Phase 4 remain unresolved.

**Totals:** 1 CRITICAL, 3 HIGH, 4 MEDIUM, 3 LOW

---

## Findings

### CRITICAL-1: Example `compose.yaml` Will Fail at Runtime Due to Dependency Conflict

**File:** `examples/compose.yaml` + `features/dashboard/feature.json` + `features/auth-login/feature.json`

**Issue:** The example config selects `auth-login`, `dashboard`, `sidebar-nav`, and `landing-page`. The dependency graph resolves as follows:

1. `auth-login` requires `["core-nextjs", "design-system"]` and declares `conflicts: ["auth-credentials"]`
2. `dashboard` requires `["core-nextjs", "auth-credentials", "design-system"]`
3. The resolver auto-expands `auth-credentials` as a dependency of `dashboard`
4. `auth-login` conflicts with `auth-credentials`

The `findConflictingSelected()` function in `resolver.ts` would check if `auth-credentials` (the dep being auto-added) conflicts with `auth-login` (already selected). `auth-login.conflicts` includes `auth-credentials` and both are category `"auth"`, so the substitution path would fire -- `auth-login` substitutes for `auth-credentials`. This produces a warning but does not error.

However, this substitution is semantically wrong. `dashboard` requires `auth-credentials` because it depends on the specific auth patterns that feature provides (session checks, middleware patterns). `auth-login` is a login *page* feature with a different purpose -- it is not a drop-in replacement for the base auth credential infrastructure. The resolver treats them as interchangeable because they share a category, but they provide different things.

**Actual behavior:** The compose command would run, dashboard would be assembled expecting `auth-credentials` server files (which were not included because `auth-login` "substituted"), and the generated project would have broken imports or missing auth infrastructure.

**Impact:** The canonical example in the repo produces a broken project. Any user running the getting-started path will hit this immediately.

**Fix:** Either:
1. Change `dashboard.requires` from `["auth-credentials"]` to `["auth-login"]` (or a more generic `auth` virtual feature)
2. Change `compose.yaml` to use `auth-credentials` instead of `auth-login`
3. Introduce a "provides" concept where `auth-login` declares it `provides: ["auth"]` and `dashboard` declares it `requires: ["auth"]` (virtual capabilities)

Option 3 is the proper fix but requires schema changes. Option 1 or 2 are quick fixes. The deeper issue is that `auth-credentials` and `auth-login` have overlapping but non-identical responsibilities, and the conflict/substitution mechanism cannot express "provides the same interface."

---

### HIGH-1: Harness Dynamic Import Is Unconstrained -- Arbitrary Path Execution

**File:** `harness/src/App.tsx` (lines 27-29)

**Issue:** The `componentPath` comes directly from `window.location.search` (a user-controlled URL parameter) and is passed to `import(/* @vite-ignore */ componentPath)`. In development mode with Vite, this can import any file on the filesystem that Vite's dev server can resolve, including:
- `../../src/compose/assembler.ts` (factory internals)
- `../../../.env` (environment variables, if Vite resolves it)
- Any node_modules code

The `@vite-ignore` directive suppresses Vite's warning about dynamic imports, which exists precisely to prevent this pattern.

In production (the built `dist/`), this is less dangerous because only bundled modules are available. But the harness is a dev tool, and in dev mode this is an open filesystem read via URL manipulation.

**Impact:** In dev mode, any file accessible to Vite's module graph can be imported and executed via URL parameter. Low practical risk (developer tool, localhost only), but violates the principle of least privilege and would be flagged in any security review.

**Fix:** Restrict `componentPath` to a known prefix (e.g., must start with `./components/` or `@/components/`) and validate against a whitelist or glob pattern. Alternatively, use Vite's `import.meta.glob` to pre-define importable paths.

### HIGH-2: Harness Has No Mechanism to Load Actual Feature Library Components

**File:** `harness/src/App.tsx` + `harness/vite.config.ts`

**Issue:** The harness expects a `?component=path/to/component` URL parameter, but:
1. The `vite.config.ts` only aliases `@/` to `harness/src/`, not to the feature library
2. No alias or resolver points to `features/` or `src/compose/`
3. There is no documentation or script that copies or symlinks feature components into the harness
4. The `@vite-ignore` dynamic import would need a relative or absolute path that Vite can resolve, and feature `.tsx` files in `features/<id>/variants/` are outside the harness root

In practice, to preview `features/auth-login/variants/email-password-basic.tsx`, a user would need to know the exact relative path from the harness entry point (`../../features/auth-login/variants/email-password-basic`), and the component would need all its imports (`@/lib/utils`, `@/components/ui/button`) to resolve -- which they would not, because the harness has different path aliases than the generated project.

**Impact:** The harness cannot actually preview any existing feature component without manual configuration. It is a shell that works in theory but not in practice.

**Fix:**
1. Add a Vite alias for `features/` (e.g., `features: resolve(__dirname, "../features")`)
2. Add aliases for common component imports (`@/components/ui/`, `@/lib/`) pointing to stub implementations in the harness
3. Or: add a `harness/components/` directory with re-exports that bridge feature imports
4. Document the workflow: how to preview a specific component, what URL to use, what stubs are needed

### HIGH-3: CLI Compose Command Uses `pnpm install` but `compose.yaml` Does Not Declare Package Manager

**File:** `bin/appfactory.ts` (line 103) vs `src/compose/assembler-helpers.ts` (`mergePackageJson`)

**Issue:** The CLI hardcodes `pnpm install` (line 103) and `pnpm exec prisma generate` (line 108). However:
1. The generated project's `package.json` (from `mergePackageJson`) does not set a `packageManager` field
2. The template may or may not have a `pnpm-lock.yaml`
3. The existing `generate` command (line 33) calls `generate()` from `src/index.js`, which may use `npm` (the original factory used npm per CLAUDE.md: "npm run build", "npm run dev")

This creates an inconsistency: the `generate` command produces npm-based projects, while `compose` produces pnpm-based projects. The project CLAUDE.md documents npm commands (`npm run build`, `npm run dev`) but the CLI runs pnpm.

**Impact:** If pnpm is not installed on the user's machine, the compose command fails at step 6 with a cryptic "command not found" error. Mixed npm/pnpm usage across generate vs compose is confusing.

**Fix:** Either:
1. Make the package manager configurable via compose config or CLI flag
2. Detect which package manager is available (check for `pnpm`, fall back to `npm`)
3. Standardize on one package manager across both commands
4. At minimum, add `packageManager` field to the generated `package.json`

---

### MEDIUM-1: `compose-config.ts` Does Not Validate Color Hex Strings

**File:** `src/compose/compose-config.ts` (lines 14-18)

**Issue:** The `colors` schema uses `z.string()` for primary, secondary, and accent. Any string passes validation: `"not-a-color"`, `"rgb(255,0,0)"`, `"blue"`. The downstream `generateColorCSS()` in `color-config.ts` expects hex codes (`#RRGGBB`) and will produce garbage CSS or throw if given non-hex input.

The `generate` command's config schema (`src/config/schema.ts`) may have hex validation -- this is a regression in the compose config.

**Impact:** Invalid color values silently pass config validation and produce broken CSS downstream.

**Fix:** Add hex validation: `z.string().regex(/^#[0-9a-fA-F]{6}$/, "Must be a hex color (#RRGGBB)")`.

### MEDIUM-2: `compose-config.ts` Does Not Validate Feature Variant/Skin IDs Against Catalog

**File:** `src/compose/compose-config.ts` + `bin/appfactory.ts`

**Issue:** The compose config schema validates structure but not content. A user can specify `variant: "nonexistent-variant"` and it passes config validation. The error only surfaces later when the resolver or generator tries to find the variant in the catalog. This is a two-phase validation issue -- config validation happens at step 1, but semantic validation happens at step 4.

**Impact:** Late error messages. User gets a "variant not found" error deep in the pipeline instead of at config load time.

**Fix:** Add a post-load validation step that cross-references feature/variant/skin IDs against the loaded catalog. This could be a separate validation function called between steps 2 and 3 in the CLI.

### MEDIUM-3: Harness `globals.css` Color Tokens Are Hardcoded, Not Derived from Config

**File:** `harness/src/globals.css`

**Issue:** The harness CSS defines its own hardcoded color scale (purple primary, green secondary, orange accent). These do not match the compose.yaml colors (purple primary `#6d28d9`, blue secondary `#0ea5e9`, amber accent `#f59e0b`). The secondary palette is completely different (green in harness vs blue in config).

For the harness to be useful as a preview tool, it should reflect the colors the user configured. Currently it shows a fixed color scheme regardless of the compose config.

**Impact:** Preview does not match the actual generated project's color scheme. Misleading for design review.

**Fix:** Either:
1. Generate `harness/src/globals.css` dynamically from the compose config colors (using `generateColorCSS()`)
2. Accept a `?colors=primary,secondary,accent` query param and inject CSS variables
3. Read a config file at harness startup

### MEDIUM-4: CLI Step Count is Hardcoded to 8 But Only 7 Steps Do Actual Work

**File:** `bin/appfactory.ts` (line 50)

**Issue:** `setTotalSteps(8)` declares 8 steps. The actual `step()` calls are:
1. Loading compose config
2. Loading feature catalog
3. Mapping feature selections
4. Resolving dependencies
5. Assembling project
6. Installing dependencies
7. Generating Prisma client
8. Done

Step 8 ("Done") is not a real step -- it is a completion message. Step 3 ("Mapping feature selections") is a trivial array map that takes zero time. This inflates the progress indication and makes the UX feel padded. The `step()` function likely increments a counter shown to the user.

**Impact:** Cosmetic. Progress bar or step counter shows 8 steps when there are really 5-6 meaningful operations.

**Fix:** Remove step 3 (inline the map into step 2) and step 8 (print summary without calling `step()`). Set `setTotalSteps(6)`.

---

### LOW-1: `compose.yaml` Example Omits `description` on App

**File:** `examples/compose.yaml` (line 4)

**Issue:** The config includes `description: "A modern SaaS application"` which is fine, but several features have `parameters.appDescription` that defaults to empty string. The compose CLI passes `config.app.description` to the assembler, but the assembler uses it as `appDescription` which feeds into `mergePackageJson` as the package description. The flow works but the example description is generic boilerplate that would be carried into the generated `package.json`.

**Impact:** Minor. Generic description in generated project metadata.

**Fix:** Document that `description` should be meaningful as it appears in `package.json` and potentially in the landing page hero.

### LOW-2: Harness `tsconfig.json` Disables Unused Locals/Parameters Checks

**File:** `harness/tsconfig.json` (lines 16-17)

**Issue:** `noUnusedLocals: false` and `noUnusedParameters: false` relax TypeScript strictness. The global CLAUDE.md says "Strict TypeScript (no `any`)." While these specific flags are not about `any`, they permit dead code in the harness.

**Impact:** Dead code is not caught by the TypeScript compiler in the harness.

**Fix:** Set both to `true`. Fix any resulting errors.

### LOW-3: Harness `dist/` Is Committed (Built Artifacts in Source)

**File:** `harness/dist/`

**Issue:** The harness `dist/` directory (containing `index.html`, `assets/index-C6SVspdU.css`, `assets/index-CvWnSTZ9.js`) appears to be tracked or at least present in the working tree. Built artifacts should not be committed. The hash in filenames will change on every rebuild, creating noisy diffs.

**Impact:** Repository bloat. Noisy git diffs on rebuild.

**Fix:** Add `harness/dist/` to `.gitignore`. Remove from tracking if committed.

---

## File Size Compliance

| File | Lines | Status |
|---|---|---|
| `bin/appfactory.ts` | 151 | OK |
| `src/compose/compose-config.ts` | 35 | OK |
| `harness/src/App.tsx` | 51 | OK |
| `harness/src/main.tsx` | 10 | OK |
| `harness/src/globals.css` | 208 | OK |
| `harness/src/lib/utils.ts` | 6 | OK |

All files well under the 300-line limit. No file size concerns.

---

## Responsibility Check

| File | Single Responsibility | Assessment |
|---|---|---|
| `bin/appfactory.ts` | CLI entry point: command definitions and orchestration | Clear |
| `src/compose/compose-config.ts` | Compose YAML schema and loader | Clear |
| `harness/src/App.tsx` | Dynamic component preview shell | Clear |
| `harness/src/globals.css` | Design token definitions | Clear |
| `harness/src/lib/utils.ts` | Tailwind merge utility | Clear |

---

## Carry-Over Items From Phase 4

The Phase 4 post-audit identified 2 CRITICAL, 4 HIGH, 5 MEDIUM, 4 LOW findings. Status:

| Phase 4 ID | Severity | Finding | Fixed in Phase 5? |
|---|---|---|---|
| CRITICAL-1 | CRITICAL | Cross-category conflict during auto-expansion | No |
| CRITICAL-2 | CRITICAL | Phase 3 blocking items (red-600, border-white, exports) | No |
| HIGH-1 | HIGH | Self-referencing feature in requires | No |
| HIGH-2 | HIGH | No try/catch on template copy | No |
| HIGH-3 | HIGH | countFiles() symlink vulnerability | No |
| HIGH-4 | HIGH | Prisma schema merge strips comments | No |
| MEDIUM-1-5 | MEDIUM | Various (string escaping, server file mapping, etc.) | No |

**None of the Phase 4 findings were addressed in Phase 5.** The carry-over debt is accumulating.

---

## Summary Table

| ID | Severity | Finding | Status |
|---|---|---|---|
| CRITICAL-1 | CRITICAL | Example `compose.yaml` fails at runtime (auth-login vs auth-credentials conflict in dashboard deps) | Must fix |
| HIGH-1 | HIGH | Harness dynamic import accepts arbitrary paths (dev mode security) | Must fix |
| HIGH-2 | HIGH | Harness cannot actually load feature library components (no aliases or bridge) | Must fix |
| HIGH-3 | HIGH | CLI hardcodes pnpm but generated projects may expect npm | Must fix |
| MEDIUM-1 | MEDIUM | Color strings not validated as hex | Fix |
| MEDIUM-2 | MEDIUM | Feature/variant/skin IDs not validated against catalog at config time | Document or fix |
| MEDIUM-3 | MEDIUM | Harness colors hardcoded, don't reflect compose config | Fix or document as known limitation |
| MEDIUM-4 | MEDIUM | CLI step count inflated (8 steps, 6 meaningful) | Cosmetic, accept or fix |
| LOW-1 | LOW | Generic example description | Document |
| LOW-2 | LOW | Harness tsconfig disables unused checks | Fix |
| LOW-3 | LOW | Harness dist/ directory in working tree | Add to gitignore |
