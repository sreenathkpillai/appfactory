# App Factory — Getting Started

## What This Is

App Factory is a **Claude Code orchestration framework** — a set of markdown skills and a feature library that Claude Code uses to autonomously build, select, and assemble production-ready Next.js applications.

It is NOT a traditional CLI tool. The intelligence lives in **skills** (markdown instructions), not coded AI modules. Claude Code IS the AI — skills tell it how to operate.

## How It Works

```
Stakeholder conversation (Plaude transcribes to .context/meetings/)
  → Claude Code detects transcript update
  → Reads transcript, extracts feature requirements
  → Matches requirements to feature library (features/)
  → Selects best variant + skin per feature
  → Researches client brand (web search) for colors/style
  → Generates compose YAML config
  → Runs assembler pipeline (copy template, merge features, install)
  → Deploys working prototype
```

## Architecture

### Skills (the brain) — `skills/`
Markdown instructions that tell Claude Code what to do. These use Claude Code's native capabilities (file ops, web search, Playwright MCP, frontend-design skill).

| Skill | Purpose |
|-------|---------|
| `feature-selector` | Match requirements → feature library, output compose YAML |
| `brand-research` | Web search for client brand info, extract colors/tone |
| `meeting-listener` | Watch transcripts, extract requirements, invoke pipeline |
| `feature-research` | Research modern implementations, write feature briefs |
| `component-designer` | Design components via frontend-design + Playwright loop |
| `library-growth` | Autonomous loop: find gaps → research → design → test → commit |
| `session-orchestrator` | Full client session: pre-meeting → during → post → deploy |

### Feature Library (the catalog) — `features/`
Pre-built, tested components organized as features with functional variants and visual skins. Structure documented in `docs/component-standard.md`.

### Assembler (the muscle) — `src/compose/`
TypeScript pipeline that copies the template, generates CSS from colors, copies variant files, merges Prisma schemas, merges middleware, and installs dependencies. ~15s assembly time.

### Template (the skeleton) — `template/`
Bundled Next.js 16 project with React 19, Tailwind CSS 4, NextAuth v5, Prisma + Neon.

## Directory Structure

```
appfactory/
├── skills/                    # Markdown skills for Claude Code
├── features/                  # Feature library (variants + skins)
├── src/compose/               # Assembler pipeline (TypeScript)
├── template/                  # Next.js project skeleton
├── harness/                   # Vite preview gallery
├── bin/appfactory.ts          # CLI entry point
├── .context/
│   ├── meetings/              # Plaude drops transcripts here
│   ├── clients/               # Brand briefs per client
│   ├── compose/               # Generated compose configs
│   ├── reports/               # R&D cycle reports
│   └── get_started.md         # This file
├── docs/
│   ├── component-standard.md  # Feature library structure spec
│   └── analysis/              # Historical audit docs
└── CLAUDE.md                  # Project instructions
```

## Quick Reference

```bash
# Compose from YAML config (existing)
npx tsx bin/appfactory.ts compose -c compose.yaml -o ./output

# Validate the feature catalog
npx tsx scripts/validate-catalog.ts

# Type check
pnpm typecheck

# Preview components in gallery
pnpm --filter harness dev
```

## Current State

### What Works
- Feature library: 6 features, 24 variants, 11 skins
- Compose pipeline: YAML config → assembled project in ~15s
- Color system: arbitrary hex → full Tailwind token scales
- Template: Next.js 16 + React 19 + Tailwind 4 + Prisma + Neon
- Harness: Vite-based component gallery

### What's Being Built
- Skills layer: markdown instructions for autonomous operation
- Meeting pipeline: transcript → feature selection → assembly
- Brand research: web search → color/style extraction
- Library growth: autonomous design + test loop
- Deployment: assembled project → GitHub repo → live URL
