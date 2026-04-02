# App Factory — End-to-End Flow

## Overview

App Factory is a code generation pipeline that turns a YAML config into a complete, production-ready Next.js CRUD application. It sits between two AI agents:

- **clawdbot** (orchestrator): translates natural language into a YAML config, then launches a Claude Code session with instructions
- **Claude Code** (builder): runs the factory to generate the app, then iteratively customizes it based on requirements

## The Pipeline

```
┌─────────────────────────────────────────────────────────────┐
│  Stage 1: clawdbot (orchestrator)                           │
│                                                             │
│  User: "Build me a pet adoption tracker with shelters,      │
│         animals, and adoption applications"                 │
│                                                             │
│  clawdbot:                                                  │
│    1. Understands the domain → identifies models, fields,   │
│       relations, UI grouping                                │
│    2. Picks brand colors, icons, nav structure              │
│    3. Writes appfactory.config.yaml                         │
│    4. Writes customization spec (constraints + done criteria)│
│    5. Launches Claude Code session with config + spec       │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│  Stage 2: Claude Code — Generation                          │
│                                                             │
│  Claude Code runs the factory:                              │
│                                                             │
│    npx tsx /path/to/appfactory/bin/appfactory.ts generate   │
│      -c appfactory.config.yaml -o ./output                  │
│                                                             │
│  Result: 47+ files — complete working Next.js app           │
│  ├── Prisma schema + seed (PostgreSQL/Neon)                 │
│  ├── NextAuth v5 (email/password, RBAC)                     │
│  ├── CRUD API routes per model (Zod-validated)              │
│  ├── Admin pages per model (list + create/edit)             │
│  ├── Landing page, login, dashboard                         │
│  ├── Component library (button, card, input, badge, etc.)   │
│  ├── Design system (color palettes, glassmorphism, motion)  │
│  ├── Sidebar navigation (grouped, with icons)               │
│  ├── Deployment scripts (PM2, nginx, EC2)                   │
│  └── CLAUDE.md (so Claude Code understands the project)     │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│  Stage 3: Claude Code — Customization (iterative)           │
│                                                             │
│  Claude Code reads the generated CLAUDE.md, understands     │
│  the project structure, and then customizes based on        │
│  whatever instructions clawdbot passed along or the user    │
│  provides interactively:                                    │
│                                                             │
│  Applies customizations from spec (in priority order):      │
│  ├── Add custom pages or workflows                          │
│  ├── Modify component styling or behavior                   │
│  ├── Add business logic to API routes                       │
│  ├── Integrate external services (Stripe, email, S3)        │
│  ├── Add search, filtering, pagination                      │
│  ├── Build charts or analytics views                        │
│  ├── Add file uploads, rich text                            │
│  └── Fix bugs, refine UX, add tests                         │
│                                                             │
│  Runs verification: npm run build + npm run lint            │
│  (+ npx prisma validate if schema changed)                  │
│                                                             │
│  This stage can repeat — user gives feedback, Claude Code   │
│  keeps iterating on the generated codebase.                 │
└─────────────────────────────────────────────────────────────┘
```

The YAML config defines *what to generate* (data model, colors, structure). The customization spec defines *what to customize and how to verify it*. Separating these keeps the factory input clean while giving Claude Code verifiable completion criteria.

## Why This Architecture

| Layer | Responsibility | Why it's the right agent |
|-------|---------------|--------------------------|
| **clawdbot** | Domain understanding → structured YAML | Orchestrator-level reasoning; doesn't need filesystem access or code knowledge |
| **App Factory** | YAML → 47 boilerplate files | Deterministic code generation; instant, repeatable, no LLM cost per file |
| **Claude Code** | Run factory + customize iteratively | Full filesystem access, can read/write/build/test, understands generated code via CLAUDE.md |

**The factory handles the boilerplate** — the 80% of every CRUD app that is structurally identical (auth, database, API routes, admin pages, design tokens, deployment). This is tedious for an LLM to generate from scratch, error-prone, and slow.

**Claude Code handles both execution and differentiation** — it runs the factory (one command), then focuses its reasoning on the 20% that makes each app unique, working from a solid foundation with known conventions.

**clawdbot handles the translation** — converting "build me an X" into structured YAML. It doesn't need to know Next.js or Prisma — it just needs to understand the YAML schema and what instructions to pass to Claude Code.

## Timing

| Stage | Time | What happens |
|-------|------|-------------|
| clawdbot generates YAML + launches session | ~5-10s | Model analysis, field inference, config writing |
| Claude Code runs App Factory | ~60s | create-next-app + npm install + 47 files + prisma generate |
| Claude Code customizes | varies | Depends on complexity — minutes for small tweaks, longer for features |

## Example: Full Run

```bash
# clawdbot has already:
#   1. Generated appfactory.config.yaml from user's description
#   2. Launched a Claude Code session with instructions

# Claude Code runs the factory:
npx tsx /path/to/appfactory/bin/appfactory.ts generate \
  -c appfactory.config.yaml -o ./output

# Claude Code then works inside the generated project:
cd ./output/petadopt
# Reads CLAUDE.md → understands the codebase
# Applies customizations from clawdbot's instructions
# Iterates based on user feedback
```

## What the Factory Generates vs. What Claude Code Adds

| Factory generates (deterministic) | Claude Code adds (intelligent) |
|-----------------------------------|-------------------------------|
| Prisma schema from model config | Complex queries, aggregations |
| Basic CRUD API routes | Business logic, validation rules |
| List/create/edit pages per model | Custom workflows, multi-step forms |
| Generic landing page | App-specific marketing copy |
| Email/password auth | OAuth providers, SSO |
| Simple dashboard with counts | Charts, analytics, real-time updates |
| CSS design tokens from hex colors | Custom animations, layout tweaks |
| PM2/nginx deploy scripts | CI/CD pipelines, Docker, Vercel |
