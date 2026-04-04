# Component Factory Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transform App Factory from a monolithic CRUD scaffolder into an AI-driven component factory with a living library of functional variants and visual skins that AI selects from via RAG to generate working applications.

**Architecture:** Features are directories containing functional variants (10-20 per feature), visual skins (10-15 structurally distinct per feature), and backend code (API routes, Prisma fragments, server components). AI matches conversational intent to features via metadata, selects the best variant + skin, reads them as RAG context, and generates a tailored component with post-generation validation (TypeScript compilation, import resolution, Tailwind class verification). The library grows via autonomous design loops (Playwright for browser-based visual review) and human curation. Colors use Tailwind CSS 4's `@theme inline` with CSS custom properties generated from arbitrary hex inputs via `palette.ts` (kept from current system).

**Tech Stack:** TypeScript, Zod 4, Tailwind CSS 4 (`@theme inline` with CSS custom properties), Next.js 15 (App Router), Playwright MCP (browser preview/testing), Vite (preview harness), Claude Code skills (frontend-design, webapp-testing)

---

## Execution Protocol

### Before Each Phase
1. **Read the handoff** from the previous phase at `.context/build/handoffs/<phase#>-handoff.md`
2. **Run devil's advocate audit (ultrathink)** — launch a subagent with `model: "opus"` that challenges all assumptions in the upcoming phase's tasks. The subagent must use **ultrathink depth** — maximum reasoning budget, exhaustive analysis. Save findings to `.context/build/handoffs/<phase#>-pre-audit.md`
3. **Incorporate findings** — update task implementation to address audit issues before starting work

### After Each Phase
1. **Run devil's advocate audit (ultrathink)** — launch a subagent with `model: "opus"` that reviews all completed work against the plan. Same **ultrathink depth** — read every file that was created/modified, verify correctness, check for regressions. Save findings to `.context/build/handoffs/<phase#>-post-audit.md`
2. **MANDATORY: Fix all critical and high findings from the post-audit.** Do not proceed to the handoff until every critical and high finding is resolved in the code. Medium findings should be fixed if the effort is under 30 minutes; otherwise note them as tech debt in the handoff. Low findings are documented but not blocking.
3. **Write handoff** — create `.context/build/handoffs/<phase#>-handoff.md` with:
   - What was built (files created/modified, with paths)
   - Key decisions made during implementation
   - Deviations from the plan and why
   - Devil's advocate findings (pre and post) and how they were addressed
   - **Unresolved items** — any medium/low findings deferred as tech debt, with rationale
   - State of the codebase (what works, what doesn't yet)
   - Prerequisites for the next phase
   - Any open questions for the next agent

### Starting a New Phase
Before beginning any phase work, the agent MUST:
1. Read `.context/build/handoffs/<previous-phase#>-handoff.md`
2. Check the **unresolved items** section — if any deferred findings from the previous phase affect this phase's work, fix them first
3. Read `.context/build/handoffs/<this-phase#>-pre-audit.md` (generated during the pre-phase audit)
4. Only then begin task implementation

This ensures no gaps accumulate between phases. Post-audit findings are fixed before the handoff is written, and any deferred items are caught at the start of the next phase.

### Sequential Dependency Rule
Phases MUST execute sequentially — each phase depends on the previous phase's output. Do not parallelize phases. Within a phase, independent tasks may be parallelized.

### Code Quality Standards
- **No file over 300 lines** unless absolutely necessary (e.g., a large static data structure). If a file approaches 300 lines, split it by responsibility.
- **One clear responsibility per file.** If you can't describe what a file does in one sentence, it's doing too much.
- **Lean directory structure.** Don't create directories speculatively. A directory earns its existence by having 3+ related files. A single file belongs in its parent directory.
- **No dead code, no commented-out code, no placeholder functions.** Every line ships or it doesn't exist.
- **Imports at the top, exports at the bottom, logic in between.** Consistent file anatomy.
- **Name files for what they do, not what they are.** `resolve-dependencies.ts` over `resolver.ts`. `merge-prisma-schemas.ts` over `utils.ts`.

---

## Audit Corrections (from initial devil's advocate review)

Full audit: `docs/analysis/2026-04-03-plan-audit.md`

1. **CRITICAL FIX — Tailwind 4 color system:** Keep `@theme inline` + `palette.ts`. Tailwind 4 does NOT use `tailwind.config.ts` JS files. Components use CSS custom properties mapped via `@theme inline`.
2. **HIGH FIX — Backend code model:** Each feature has a `server/` directory with Prisma fragments, API routes, server components, middleware patterns.
3. **HIGH FIX — Project assembly:** Assembler is an explicit multi-step pipeline (scaffold → schema merge → route assembly → middleware merge → layout generation → dependency resolution).
4. **HIGH FIX — Schedule rescoped:** 14 tasks across ~12-14 working days, not 9.
5. **MEDIUM FIX — Skin compatibility:** Skins declare `compatibleWith`. No cartesian product claim.
6. **MEDIUM FIX — Post-generation validation:** 5-step quality gate on every generated component.
7. **MEDIUM FIX — Shared state:** `_shared/` directory provides core modules every project includes.
8. **MEDIUM FIX — Skin count:** Capped at 10-15 structurally distinct skins per component.
9. **LOW FIX — Self-bootstrapping deferred:** Moved to Phase 5 after template standard is proven.

---

## File Structure

```
appfactory/
├── bin/appfactory.ts                          # CLI — add compose, add-variant, add-skin commands
├── src/
│   ├── compose/
│   │   ├── schema.ts                          # EXISTING — feature.json Zod schema (update)
│   │   ├── catalog.ts                         # EXISTING — catalog loader (update)
│   │   ├── variant-schema.ts                  # NEW — variant.json Zod schema
│   │   ├── skin-schema.ts                     # NEW — skin.json Zod schema
│   │   ├── resolver.ts                        # NEW — dependency resolution + topo sort
│   │   ├── generator.ts                       # NEW — AI generation engine (variant + skin → component)
│   │   ├── assembler.ts                       # NEW — project assembly from generated components
│   │   ├── color-config.ts                    # NEW — Tailwind color config generator
│   │   └── bootstrap.ts                       # NEW — self-bootstrapping (new variants from existing)
│   ├── loops/
│   │   ├── design-loop.ts                     # NEW — autonomous skin generation + visual review
│   │   ├── test-loop.ts                       # NEW — autonomous variant testing
│   │   └── harness.ts                         # NEW — test harness management (start/stop dev server)
│   ├── config/                                # KEEP — backward compat
│   ├── generators/                            # KEEP — reference during extraction
│   ├── scaffold/                              # KEEP — create-next-app + npm install
│   └── utils/                                 # KEEP — logger, fs, exec, naming
├── features/
│   ├── auth-login/                            # Variants + skins + server/
│   ├── design-system/                         # Base UI components
│   ├── crud-table/                            # List/table views
│   ├── crud-form/                             # Create/edit forms
│   ├── dashboard-stats/                       # Dashboard page
│   ├── sidebar-nav/                           # Navigation
│   └── _shared/                               # Layouts, providers, core modules
├── harness/                                   # Vite-based component preview app
├── .context/build/handoffs/                   # Phase handoffs + audit results
└── package.json
```

---

## Phase 1: Foundation (Tasks 1-2) — ~1 day

**Dependency:** None (starting phase)
**Handoff:** `.context/build/handoffs/1-handoff.md`

### Task 1: Variant & Skin Schemas

**Files:**
- Create: `src/compose/variant-schema.ts`
- Create: `src/compose/skin-schema.ts`
- Modify: `src/compose/schema.ts`

- [ ] Create `variant-schema.ts` with Zod schema for `variant.json` (id, file, description, whenToUse, capabilities, complexity, dependencies)
- [ ] Create `skin-schema.ts` with Zod schema for `skin.json` (id, file, description, mood, style, bestFor, colorTokensUsed, compatibleWith)
- [ ] Update `schema.ts` — add `hasVariants`, `hasSkins`, `serverDir` fields to feature manifest
- [ ] Run: `npx tsc --noEmit 2>&1 | grep "src/compose"` — only pre-existing `node:` errors
- [ ] Commit: `feat: add variant and skin Zod schemas for component factory`

### Task 2: Update Catalog Loader

**Files:**
- Modify: `src/compose/catalog.ts`
- Modify: `scripts/validate-catalog.ts`

- [ ] Update `FeatureCatalog` interface — `LoadedFeature` with manifest + variants + skins + dir
- [ ] Load `variants/variant.json` and `skins/skin.json` when `hasVariants`/`hasSkins` is true
- [ ] Update `catalogToPrompt()` to include variant descriptions and skin metadata
- [ ] Update `scripts/validate-catalog.ts` to print variant/skin counts
- [ ] Run: `npx tsx scripts/validate-catalog.ts` — all features load
- [ ] Commit: `feat: catalog loader supports variant and skin metadata`

---

## Phase 2: First Feature + Color System (Tasks 3-4) — ~2 days

**Dependency:** Phase 1 (schemas + catalog)
**Handoff:** `.context/build/handoffs/2-handoff.md`

### Task 3: auth-login Feature

**Files:**
- Create: `features/auth-login/` (feature.json, variants/, skins/, server/)

- [ ] Write `feature.json` with `hasVariants: true, hasSkins: true`
- [ ] Write `variants/variant.json` with 3 variants (email-password-basic, social-oauth, hybrid)
- [ ] Write 3 variant `.tsx` files — extract from existing `generators/auth.ts` output, convert to Tailwind semantic tokens
- [ ] Write `skins/skin.json` with 3 skins (glassmorphism, minimal-centered, split-screen)
- [ ] Write 3 skin `.tsx` files — layout wrappers using Tailwind semantic tokens
- [ ] Extract server code into `server/` — auth.ts, auth.config.ts, admin-auth.ts, route.ts, middleware.fragment.ts, user.prisma
- [ ] Run: `npx tsx scripts/validate-catalog.ts` — shows `auth-login: 3 variants, 3 skins`
- [ ] Commit: `feat: auth-login feature with 3 variants, 3 skins, and server code`

### Task 4: Tailwind 4 Color System

**Files:**
- Create: `src/compose/color-config.ts`
- Reuse: `src/colors/palette.ts` (existing)

**CRITICAL:** Tailwind 4 uses `@theme inline` + CSS custom properties. NOT `tailwind.config.ts`. The existing `palette.ts` generates custom scales from arbitrary hex — this is preserved.

- [ ] Create `color-config.ts` — `generateColorCSS(input)` takes hex colors, uses `palette.ts` to generate scales, emits CSS with `:root`, `.dark`, `@theme inline`
- [ ] Test: `npx tsx -e "..."` — verify output contains valid `@theme inline` block
- [ ] Commit: `feat: Tailwind 4 color config using @theme inline with custom palette generation`

---

## Phase 3: Template Standard + Design System (Tasks 5-6) — ~2 days

**Dependency:** Phase 2 (auth-login as reference implementation)
**Handoff:** `.context/build/handoffs/3-handoff.md`

### Task 5: Component Template Standard

**Files:**
- Create: `docs/component-standard.md`

- [ ] Define variant file structure (exports, props interface, Tailwind tokens, import restrictions, `data-testid` contract)
- [ ] Define skin file structure (layout wrapper, `children` prop, `compatibleWith`, style tokens)
- [ ] Define server file structure (`.prisma` fragments, `.fragment.ts` merge patterns, static `.ts` copies)
- [ ] Commit: `docs: component template standard for variants and skins`

### Task 6: Design System Feature

**Files:**
- Rebuild: `features/design-system/`

- [ ] Update `feature.json` with `hasVariants: true, hasSkins: true`
- [ ] Write `variant.json` — button (3 variants), card (2), input (2), badge (1) = 8 variants
- [ ] Write 8 variant `.tsx` files — extract from `generators/components.ts`, convert to semantic tokens
- [ ] Write `skin.json` — 3 skins (clean-modern, glassmorphism, brutalist)
- [ ] Write 3 skin `.tsx` files
- [ ] Validate catalog loads correctly
- [ ] Commit: `feat: design-system feature with 8 variants and 3 skins`

---

## Phase 4: Infrastructure (Tasks 7-9) — ~3 days

**Dependency:** Phase 3 (template standard + 2 features as test data)
**Handoff:** `.context/build/handoffs/4-handoff.md`

### Task 7: Dependency Resolver

**Files:**
- Create: `src/compose/resolver.ts`

- [ ] Implement `resolve()` — expands selections with required features, detects conflicts, topological sort
- [ ] Define `ComposePlan` interface (ordered features, merged deps, prisma models, middleware routes, navItems)
- [ ] Test: circular deps, missing features, conflict detection, auto-expansion
- [ ] Commit: `feat: dependency resolver with topological sort and conflict detection`

### Task 8: Generation Engine

**Files:**
- Create: `src/compose/generator.ts`

- [ ] Implement `loadGenerationContext()` — reads variant source, skin source, server files
- [ ] Implement `buildGenerationPrompt()` — constructs the RAG prompt for AI
- [ ] Implement post-generation validation (TypeScript parse, import check, Tailwind class check)
- [ ] Commit: `feat: generation engine with variant+skin RAG and post-generation validation`

### Task 9: Project Assembler

**Files:**
- Create: `src/compose/assembler.ts`

- [ ] Step 1: Scaffold project (`create-next-app`)
- [ ] Step 2: Generate `globals.css` using `color-config.ts`
- [ ] Step 3: Copy server files from each feature to correct locations
- [ ] Step 4: Merge Prisma schema fragments into `prisma/schema.prisma`
- [ ] Step 5: Merge middleware route patterns into `middleware.ts`
- [ ] Step 6: Generate sidebar from collected navItems
- [ ] Step 7: Generate layouts from `_shared/` (root, portal, public)
- [ ] Step 8: Write merged `package.json` and install dependencies
- [ ] Step 9: Run `prisma generate`
- [ ] Output: project directory + generation manifest (components needing AI generation)
- [ ] Commit: `feat: project assembler with schema merge, middleware merge, and layout generation`

---

## Phase 5: CLI + Preview (Tasks 10-11) — ~2 days

**Dependency:** Phase 4 (assembler + generator)
**Handoff:** `.context/build/handoffs/5-handoff.md`

### Task 10: CLI — Compose Command

**Files:**
- Modify: `bin/appfactory.ts`

- [ ] Add `compose` command with `--config` and `--output` options
- [ ] Define compose config YAML schema (app name/slug/colors + feature selections with variant/skin)
- [ ] Wire: load config → load catalog → resolve → assemble → print generation manifest
- [ ] Test: `appfactory compose -c examples/compose.yaml -o /tmp/test` → project created, `npm run build` passes
- [ ] Commit: `feat: appfactory compose command`

### Task 11: Preview Harness

**Files:**
- Create: `harness/` (Vite-based preview app)

- [ ] Create minimal Vite + React + Tailwind app
- [ ] Add dynamic component loader (reads component path from URL params)
- [ ] Add theme/color provider wrapper
- [ ] Test: `cd harness && npm install && npm run dev` → renders a component at localhost:5173
- [ ] Commit: `feat: Vite preview harness for component-in-isolation rendering`

---

## Phase 6: Autonomous Loops (Tasks 12-13) — ~3 days

**Dependency:** Phase 5 (preview harness)
**Handoff:** `.context/build/handoffs/6-handoff.md`

### Task 12: Design Loop

**Files:**
- Create: `src/loops/design-loop.ts`
- Create: `src/loops/harness.ts`

- [ ] Build harness management (`startHarness()` / `stopHarness()`) — starts persistent Vite dev server, returns URL
- [ ] Build design loop orchestrator:
  1. Start harness (persistent, not per-iteration)
  2. Generate skin `.tsx` from description
  3. Write to harness watched directory (HMR picks it up)
  4. Navigate Playwright to harness URL
  5. Take screenshot
  6. Run measurable quality checks (axe-core contrast, touch target sizes, font sizes) — NOT subjective AI evaluation
  7. If failing, refine and repeat (max 5 iterations)
  8. If passing, write to `features/<feature>/skins/` and update `skin.json`
  9. Stop harness when done
- [ ] Add CLI: `appfactory design-loop --feature auth-login --count 3`
- [ ] Commit: `feat: autonomous design loop with Playwright visual review`

### Task 13: Test Loop

**Files:**
- Create: `src/loops/test-loop.ts`

- [ ] Build test loop — uses `data-testid` contract from `variant.json` to write deterministic assertions
- [ ] Playwright interactions: fill inputs, click buttons, verify state changes
- [ ] Add CLI: `appfactory test-loop --feature auth-login --variant email-password-basic`
- [ ] Commit: `feat: autonomous test loop with Playwright functional testing`

---

## Phase 7: Self-Bootstrap + Management (Task 14) — ~1 day

**Dependency:** Phase 6 + at least 3 features manually built
**Handoff:** `.context/build/handoffs/7-handoff.md`

### Task 14: Self-Bootstrapping + Library Status

**Files:**
- Create: `src/compose/bootstrap.ts`
- Create: `src/compose/status.ts`

- [ ] Build `bootstrapVariant()` — reads existing variant(s) as RAG context, generates new variant, runs post-generation validation, gates behind human review
- [ ] Build `bootstrapSkin()` — same pattern, runs design loop to validate
- [ ] Build `appfactory status` — library health dashboard (feature count, variant/skin counts, attention needed)
- [ ] Add CLI: `appfactory add-variant`, `appfactory add-skin`, `appfactory status`
- [ ] Commit: `feat: self-bootstrapping pipeline and library status dashboard`

---

## Post-Generation Quality Gates

Every generated component must pass before entering the library or a composed project:

1. **TypeScript compilation** — parse with `tsc` compiler API, fail on syntax/type errors
2. **Import resolution** — verify all imports resolve against the target project's file system and `node_modules`
3. **Tailwind class validation** — extract all class names, verify they reference defined tokens (no `bg-primary-850` or dynamic class construction)
4. **Variant contract verification** — confirm `data-testid` attributes declared in `variant.json` are present
5. **Prisma schema validation** — run `prisma validate` on merged schema fragments

---

## Schedule Summary

| Phase | Tasks | Days | Focus | Pre-Gate | Post-Gate |
|-------|-------|------|-------|----------|-----------|
| 1 Foundation | 1-2 | 1 | Schemas + catalog | DA ultrathink | DA ultrathink → handoff |
| 2 First Feature | 3-4 | 2 | auth-login + colors | DA ultrathink | DA ultrathink → handoff |
| 3 Template Standard | 5-6 | 2 | Standard + design system | DA ultrathink | DA ultrathink → handoff |
| 4 Infrastructure | 7-9 | 3 | Resolver + generator + assembler | DA ultrathink | DA ultrathink → handoff |
| 5 CLI + Preview | 10-11 | 2 | Compose command + harness | DA ultrathink | DA ultrathink → handoff |
| 6 Autonomous Loops | 12-13 | 3 | Design loop + test loop | DA ultrathink | DA ultrathink → handoff |
| 7 Self-Bootstrap | 14 | 1 | Bootstrap + status | DA ultrathink | DA ultrathink → handoff |
| **Total** | **14** | **~14** | | **7 audits** | **7 audits + handoffs** |
