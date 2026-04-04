# App Factory — Getting Started

## What This Project Is

App Factory is an **AI-driven component factory** — a living library of functional component templates and visual skins that AI draws from (via RAG) to generate working applications during stakeholder conversations.

It is NOT a CRUD scaffolder (that was its v1 identity). It is a component library that AI assembles from.

## Before You Start Any Work

1. **Read the implementation plan:** `.context/build/component-factory-implementation.md`
2. **Read the latest phase handoff:** `.context/build/handoffs/<latest-phase#>-handoff.md`
3. **Read the project CLAUDE.md:** `CLAUDE.md` in the project root
4. **Read the audit findings:** `docs/analysis/2026-04-03-plan-audit.md`

## Execution Rules

### Plan Execution
- **Always use subagent-driven development** (`superpowers:subagent-driven-development`)
- Dispatch a fresh subagent per task, review between tasks
- Sequential execution when phases share dependencies — do not parallelize phases

### Devil's Advocate Protocol
Run a devil's advocate audit at **two gates per phase** using **ultrathink depth**:

**Pre-phase audit:**
1. Before starting a phase, launch a subagent with adversarial instructions
2. The subagent must use ultrathink/superthink depth for maximum reasoning
3. It challenges all assumptions in the upcoming phase's tasks
4. Findings saved to `.context/build/handoffs/<phase#>-pre-audit.md`
5. Incorporate findings before starting implementation

**Post-phase audit:**
1. After completing a phase, launch a subagent with adversarial instructions
2. Same ultrathink depth — exhaustive review of completed work
3. It reviews all completed work against the plan, checks for regressions, validates quality gates
4. Findings saved to `.context/build/handoffs/<phase#>-post-audit.md`
5. **MANDATORY: Fix ALL critical and high findings in the code before writing the handoff.** Do not proceed with gaps. Medium findings fix if under 30 min effort, otherwise document as tech debt in the handoff.
6. When starting the next phase, check the previous handoff's **unresolved items** — if any deferred findings affect the upcoming work, fix them first

### Phase Handoff Protocol
After each phase (and after the post-audit), write a handoff document to `.context/build/handoffs/<phase#>-handoff.md` containing:

- **What was built** — files created/modified with paths
- **Key decisions** — any choices made during implementation
- **Deviations** — where you departed from the plan and why
- **Audit findings** — summary of pre-audit and post-audit results, what was addressed
- **Codebase state** — what works, what doesn't yet, what can be verified
- **Prerequisites for next phase** — what the next agent needs before starting
- **Open questions** — anything unresolved that the next agent should be aware of

The next agent MUST read this handoff before starting their phase.

## Current State

### What Exists (Day 1 — completed)
- `src/compose/schema.ts` — Zod schema for `feature.json` manifests (Zod 4 compatible)
- `src/compose/catalog.ts` — Catalog loader + AI-readable prompt serializer
- `features/` — 7 feature directories with `feature.json` manifests:
  - `core-nextjs`, `auth-credentials`, `design-system`, `crud-model`, `dashboard`, `landing-page`, `sidebar-nav`
- `scripts/validate-catalog.ts` — Validation script (run: `npx tsx scripts/validate-catalog.ts`)
- All 7 features load and validate. Catalog prompt is ~1,562 tokens.

### What Needs to Happen Next
Phase 1 of the implementation plan: variant/skin schemas + catalog update.

Note: The existing `features/auth-credentials/` directory will be renamed to `features/auth-login/` in Phase 2 (Task 3) when the first complete feature is built.

## Code Quality Standards

- **No file over 300 lines** unless absolutely necessary. If a file approaches 300 lines, split it by responsibility.
- **One clear responsibility per file.** If you can't describe what a file does in one sentence, it's doing too much.
- **Lean directory structure.** Don't create directories speculatively. A directory earns its existence by having 3+ related files.
- **No dead code, no commented-out code, no placeholder functions.** Every line ships or it doesn't exist.
- **Imports at the top, exports at the bottom, logic in between.**
- **Name files for what they do, not what they are.** `resolve-dependencies.ts` over `resolver.ts`. `merge-prisma-schemas.ts` over `utils.ts`.

## Key Architecture Decisions

1. **Tailwind 4 color system:** Uses `@theme inline` + CSS custom properties from `palette.ts`. NOT `tailwind.config.ts` (that's Tailwind 3). This was a critical audit finding.
2. **Variant + skin composition:** Merged at generation time via AI RAG. AI reads both files, generates a single unified component. No runtime composition.
3. **Backend code:** Lives in `server/` within each feature directory. Prisma fragments, API routes, middleware patterns.
4. **Preview harness:** Vite (not Next.js) for ~1s startup. Used by autonomous design loop.
5. **Skin compatibility:** Skins declare `compatibleWith` — no cartesian product assumption.
6. **Post-generation validation:** 5-step quality gate (TypeScript, imports, Tailwind classes, data-testid, Prisma).

## Quick Reference

```bash
# Validate the catalog
npx tsx scripts/validate-catalog.ts

# Type check the factory
npx tsc --noEmit

# Run the existing generator (v1, still works)
npx tsx bin/appfactory.ts generate -c examples/appfactory.config.yaml -o ./output

# Future: compose from component library
appfactory compose -c compose.yaml -o ./output
```

## Key Files

| File | Purpose |
|---|---|
| `.context/build/component-factory-implementation.md` | Full implementation plan |
| `.context/build/handoffs/` | Phase handoffs + audit results |
| `docs/analysis/2026-04-03-plan-audit.md` | Devil's advocate audit of the plan |
| `docs/analysis/2026-04-02-initial-spec-analysis.md` | Analysis of the original spec |
| `src/compose/` | Composition engine code |
| `features/` | Component library (variants + skins) |
| `src/generators/` | Legacy generators (reference during migration) |
| `CLAUDE.md` | Project-level instructions |
