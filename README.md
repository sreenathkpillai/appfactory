# App Factory

An AI-driven component factory that composes production-ready Next.js applications from a library of pre-built, tested features. Select features, pick visual variants, choose a color palette — get a buildable project in under 15 seconds.

## What It Does

App Factory maintains a living library of functional components — authentication, dashboards, CRUD pages, navigation, landing pages, design systems — each with multiple implementation variants and visual skins. You describe what you want in a YAML config, and the factory:

1. Resolves dependencies between features (auto-adds required features)
2. Detects conflicts (e.g., two auth systems)
3. Copies selected variant implementations to the right locations
4. Merges Prisma schemas, middleware, and package dependencies
5. Generates a themed color system from your hex values
6. Outputs a complete Next.js 16 project that passes `next build`

## Quick Start

```bash
# Install dependencies
pnpm install

# Compose a project from the example config
npx tsx bin/appfactory.ts compose -c examples/compose.yaml -o ./output

# The generated project is ready
cd output/my-saas-app
pnpm run dev
```

## The Component Library

**24 variants** and **11 skins** across 6 features:

| Feature | Category | Variants | Skins | Description |
|---------|----------|----------|-------|-------------|
| **auth-login** | auth | 3 | 3 | Email/password, social OAuth, hybrid login |
| **dashboard** | page | 3 | 3 | Stats grid, stats with charts, activity feed |
| **design-system** | ui | 9 | — | Button (3), Card (2), Input (2), Badge (2) |
| **landing-page** | page | 3 | 3 | Centered hero, split layout, video hero |
| **sidebar-nav** | ui | 3 | — | Collapsible, minimal icon-only, top nav bar |
| **crud-model** | data | 3 | 2 | Table view, card grid, split panel |

### Variants

Variants are different **functional implementations** of a feature. For auth-login:

- `email-password-basic` — Simple credentials form
- `social-oauth` — Google + GitHub OAuth buttons
- `hybrid` — Both credentials and social login

### Skins

Skins are **visual treatments** that wrap page-level features:

- `glassmorphism` — Glass cards on gradient mesh backgrounds
- `minimal-centered` / `minimal-clean` — Clean, no effects
- `split-screen` — Two-column layout with branding panel
- `gradient-accent` — Gradient header bars with colored accents

UI primitives (design-system, sidebar-nav) don't use skins — their variants **are** the visual treatment.

## Compose Config

Create a YAML file describing your app:

```yaml
app:
  name: "My SaaS App"
  slug: "my-saas-app"
  description: "A modern SaaS application"

colors:
  primary: "#6d28d9"    # Purple
  secondary: "#0ea5e9"  # Sky blue
  accent: "#f59e0b"     # Amber

features:
  - feature: auth-login
    variant: email-password-basic
    skin: glassmorphism

  - feature: dashboard
    variant: stats-grid
    skin: glassmorphism

  - feature: sidebar-nav
    variant: sidebar-collapsible

  - feature: landing-page
    variant: hero-centered
    skin: glassmorphism
```

Then run:

```bash
npx tsx bin/appfactory.ts compose -c my-app.yaml -o ./output
```

### What Gets Generated

```
my-saas-app/
├── src/
│   ├── app/
│   │   ├── layout.tsx              # Root layout with ThemeProvider
│   │   ├── globals.css             # Full color system (50-950 scales)
│   │   ├── (public)/
│   │   │   ├── layout.tsx          # Public pages layout
│   │   │   ├── page.tsx            # Landing page (your variant)
│   │   │   └── login/page.tsx      # Login page (your variant)
│   │   ├── (portal)/
│   │   │   ├── layout.tsx          # Auth-protected layout + sidebar
│   │   │   └── dashboard/page.tsx  # Dashboard (your variant)
│   │   └── api/auth/[...nextauth]/route.ts
│   ├── components/
│   │   ├── ui/                     # Button, Card, Input, Badge
│   │   ├── portal-sidebar.tsx      # Your nav variant
│   │   └── theme-toggle.tsx        # Dark/light mode toggle
│   ├── lib/
│   │   ├── auth.ts                 # NextAuth v5 config
│   │   ├── prisma.ts               # Prisma client (Neon adapter)
│   │   ├── motion.ts               # Framer Motion presets
│   │   └── utils.ts                # cn(), slugify(), formatDate()
│   └── types/next-auth.d.ts        # Session type augmentation
├── prisma/schema.prisma            # Merged from all features
├── middleware.ts                   # Auth route protection
├── .env                            # Placeholder env vars
└── package.json                    # All deps merged
```

### After Generation

```bash
cd output/my-saas-app

# Edit .env with your real database URL
# DATABASE_URL="postgresql://..."
# NEXTAUTH_SECRET="openssl rand -base64 32"

pnpm exec prisma db push     # Create tables
pnpm exec prisma db seed     # Seed admin user
pnpm run dev                 # Start development server
```

Default login after seeding: `admin@my-saas-app.com` / `changeme123`

## Color System

The factory generates a complete Tailwind CSS 4 color system from three hex values. Each color gets a 50-950 scale with automatic dark mode inversion:

```yaml
colors:
  primary: "#6d28d9"    # → primary-50 through primary-950
  secondary: "#0ea5e9"  # → secondary-50 through secondary-950
  accent: "#f59e0b"     # → accent-50 through accent-950
```

Components use semantic tokens (`bg-primary-500`, `text-text-primary`, `border-border`) so everything adapts automatically when you change colors.

## Commands

```bash
# Compose a new project from component library
npx tsx bin/appfactory.ts compose -c <config.yaml> -o <output-dir>

# Generate a project using v1 CRUD scaffolder (legacy)
npx tsx bin/appfactory.ts generate -c <config.yaml> -o <output-dir>

# Validate the component library
npx tsx scripts/validate-catalog.ts

# Type check the factory
pnpm exec tsc --noEmit
```

## Library Status

Check the health of the component library:

```bash
npx tsx -e "
async function main() {
  const { loadCatalog } = await import('./src/compose/catalog.js');
  const { getLibraryStatus, formatStatus } = await import('./src/compose/status.js');
  console.log(formatStatus(getLibraryStatus(await loadCatalog())));
}
main();
"
```

## Architecture

```
appfactory/
├── bin/appfactory.ts           # CLI entry point
├── src/
│   ├── compose/                # Composition engine
│   │   ├── schema.ts           # Feature manifest Zod schema
│   │   ├── variant-schema.ts   # Variant metadata schema
│   │   ├── skin-schema.ts      # Skin metadata schema
│   │   ├── catalog.ts          # Feature catalog loader
│   │   ├── resolver.ts         # Dependency resolution + topo sort
│   │   ├── generator.ts        # AI generation engine (RAG prompts)
│   │   ├── validate-component.ts # 5-gate post-generation validation
│   │   ├── assembler.ts        # 9-step project assembly pipeline
│   │   ├── color-config.ts     # Tailwind 4 color system generator
│   │   ├── bootstrap.ts        # Self-bootstrapping (new variants from existing)
│   │   ├── status.ts           # Library health dashboard
│   │   └── compose-config.ts   # Compose YAML config schema
│   ├── loops/                  # Autonomous development loops
│   │   ├── design-loop.ts      # Skin generation + quality checks
│   │   ├── test-loop.ts        # Playwright test generation
│   │   └── harness.ts          # Vite dev server management
│   ├── generators/             # Legacy v1 generators (reference)
│   ├── colors/palette.ts       # HSL color scale generation
│   └── utils/                  # Logger, exec, fs helpers
├── features/                   # Component library
│   ├── auth-login/             # 3 variants, 3 skins, server code
│   ├── dashboard/              # 3 variants, 3 skins, server code
│   ├── design-system/          # 9 variants (UI primitives)
│   ├── landing-page/           # 3 variants, 3 skins
│   ├── sidebar-nav/            # 3 variants
│   └── crud-model/             # 3 variants, 2 skins, server templates
├── template/                   # Pre-built Next.js skeleton
├── harness/                    # Vite preview app for component isolation
└── pnpm-workspace.yaml         # Workspace: template + harness
```

### How Composition Works

1. **Load** — Parse YAML config, load feature catalog with variant/skin metadata
2. **Resolve** — Expand dependencies, detect conflicts, topological sort
3. **Assemble** — Copy template, generate CSS, copy server files, merge Prisma schema, merge middleware, copy variant files, merge package.json
4. **Install** — `pnpm install` + `prisma generate`

The assembler copies variant `.tsx` files directly when a variant is selected. Components that need AI generation (e.g., combining a variant with a skin) are listed in `generation-manifest.json`.

## Feature Anatomy

Each feature follows this structure:

```
features/<feature-id>/
├── feature.json            # Manifest (metadata, deps, provides)
├── variants/
│   ├── variant.json        # Variant metadata (id, whenToUse, testIds)
│   ├── variant-a.tsx       # Implementation A
│   └── variant-b.tsx       # Implementation B
├── skins/                  # Page-level features only
│   ├── skin.json           # Skin metadata (mood, style, compatibleWith)
│   ├── glassmorphism.tsx   # Glass visual treatment
│   └── minimal.tsx         # Clean visual treatment
└── server/                 # Backend code
    ├── auth.ts             # Static files (copied as-is)
    ├── middleware.fragment.ts  # Merged into project middleware
    └── user.prisma         # Merged into project Prisma schema
```

## Tech Stack

- **Runtime:** TypeScript, Node.js (ES modules)
- **Schema validation:** Zod 3
- **Generated projects:** Next.js 16, React 19, Tailwind CSS 4, Prisma, NextAuth v5
- **Package manager:** pnpm (workspaces)
- **Preview:** Vite (harness for component isolation)
- **Testing:** Playwright MCP (visual verification)

## Development

```bash
# Install
pnpm install

# Type check
pnpm exec tsc --noEmit

# Validate library
npx tsx scripts/validate-catalog.ts

# Test compose pipeline
npx tsx bin/appfactory.ts compose -c examples/compose.yaml -o /tmp/test
cd /tmp/test/my-saas-app && pnpm run build

# Preview harness
cd harness && pnpm run dev
```
