# App Factory — Claude Code Guide

This is the **App Factory** — a CLI tool that generates complete Next.js CRUD applications from YAML config files. You may be working on the factory itself OR inside a project it generated.

## Git Rules

- Never mention or attribute Claude, AI, or any AI assistant in commit messages, PR descriptions, branch names, or any git-related content
- No `Co-Authored-By` lines referencing Claude or AI
- Commit messages should read as if a human developer wrote them
- Use conventional commits: `feat:`, `fix:`, `chore:`, `docs:`, `refactor:`, `test:`

---

## Phase Execution Protocol

When executing the implementation plan (`.context/build/component-factory-implementation.md`), every phase requires three mandatory checkpoints:

### 1. Pre-Phase Audit (Devil's Advocate)
Before starting any phase:
- Launch a subagent with adversarial instructions and **ultrathink depth**
- Challenge all assumptions in the upcoming phase's tasks
- Save findings to `.context/build/handoffs/<phase#>-pre-audit.md`
- Incorporate findings before starting implementation

### 2. Post-Phase Audit (Devil's Advocate)
After completing a phase:
- Launch a subagent with adversarial instructions and **ultrathink depth**
- Read every file created/modified, verify correctness, check for regressions
- Save findings to `.context/build/handoffs/<phase#>-post-audit.md`
- **MANDATORY: Fix ALL critical and high findings before writing the handoff**
- Medium findings: fix if under 30 min, else document as tech debt

### 3. Phase Handoff
After the post-audit (and after fixing findings):
- Write `.context/build/handoffs/<phase#>-handoff.md` containing:
  - What was built (files created/modified with paths)
  - Key decisions made during implementation
  - Deviations from the plan and why
  - Audit findings summary (pre and post) and what was addressed
  - Unresolved items (deferred tech debt with rationale)
  - Codebase state (what works, what doesn't yet)
  - Prerequisites for the next phase

### Starting a New Phase
Before beginning any phase:
1. Read previous handoff: `.context/build/handoffs/<previous-phase#>-handoff.md`
2. Check unresolved items — fix any deferred findings that affect this phase
3. Read this phase's pre-audit: `.context/build/handoffs/<phase#>-pre-audit.md`
4. Only then begin task implementation

**Never skip audits or handoffs. Never proceed with unfixed critical/high findings.**

---

## If You're Running the Factory

### Generate an app

```bash
npx tsx bin/appfactory.ts generate -c <config.yaml> -o <output-dir>
```

This takes ~60 seconds. It runs `create-next-app`, installs dependencies, generates 47+ files, and runs `prisma generate`. The output directory will contain `<app-slug>/` with the complete project.

### After generation, verify

```bash
cd <output-dir>/<app-slug>
npm run build
```

The build should succeed. The app won't fully run until the user configures `.env` with a real `DATABASE_URL` and `NEXTAUTH_SECRET`.

### Config file format

See `examples/appfactory.config.yaml` for the full format. The schema is defined in `src/config/schema.ts`.

Key sections:
- `app` — name, slug, description, domain
- `colors` — primary, secondary, accent (hex codes, required)
- `models[]` — name, fields, belongsTo, navGroup, navIcon
  - Field types: `String | Int | Float | Boolean | DateTime`
  - Relations: `belongsTo[].model` must be `"User"` or another model name
  - `creatorId` FK is special — auto-populated from session

---

## If You're Working Inside a Generated Project

The factory generated this project. Here's how it's structured and how to work with it.

### Project Architecture

```
src/
├── app/
│   ├── layout.tsx                     # Root layout (fonts, ThemeProvider)
│   ├── globals.css                    # Design tokens, theme, utilities
│   ├── (public)/                      # No auth required
│   │   ├── layout.tsx
│   │   ├── page.tsx                   # Landing page
│   │   └── login/page.tsx             # Login form
│   ├── (portal)/                      # Auth required (redirects to /login)
│   │   ├── layout.tsx                 # Auth check + sidebar
│   │   ├── dashboard/
│   │   │   ├── page.tsx               # Server component (fetches data)
│   │   │   └── dashboard-client.tsx   # Client component (renders UI)
│   │   └── <model-slug>/
│   │       ├── page.tsx               # Server component (Prisma query)
│   │       └── <model>-page-client.tsx # Client component (list + forms)
│   └── api/
│       ├── health/route.ts
│       ├── auth/[...nextauth]/route.ts
│       └── <model-slug>/
│           ├── route.ts               # GET (list) + POST (create)
│           └── [id]/route.ts          # GET + PUT + DELETE
├── components/
│   ├── ui/                            # Primitives: button, card, input, badge
│   ├── portal-sidebar.tsx             # Navigation sidebar
│   ├── theme-toggle.tsx               # Dark/light mode
│   └── animated-counter.tsx           # Dashboard stat counter
├── lib/
│   ├── prisma.ts                      # Prisma client singleton (Neon adapter)
│   ├── auth.ts                        # NextAuth config (server-only)
│   ├── auth.config.ts                 # NextAuth config (edge-safe)
│   ├── admin-auth.ts                  # Role check helper
│   ├── utils.ts                       # cn(), slugify(), formatDate()
│   └── motion.ts                      # Framer Motion presets
├── types/
│   └── next-auth.d.ts                 # Session type augmentation (id, role)
└── generated/
    └── prisma/                        # Generated Prisma client (gitignored)

prisma/
├── schema.prisma                      # Database schema
└── seed.ts                            # Seed script (admin user)
```

### Key Patterns

**Server/Client Component Split:**
Every page under `(portal)/` has two files:
- `page.tsx` — server component that fetches data with Prisma, passes as props
- `*-client.tsx` — client component with `"use client"` that renders the UI

When adding a new page, follow this pattern. Server components can use `prisma` directly. Client components use `fetch()` to call API routes for mutations.

**API Routes:**
- Collection routes (`/api/<model>/route.ts`): `GET` returns all items, `POST` creates with Zod validation
- Item routes (`/api/<model>/[id]/route.ts`): `GET` by id, `PUT` updates, `DELETE` removes
- All routes check `session.user` for auth
- `creatorId` is auto-set from session on POST

**Auth:**
- NextAuth v5 with Credentials provider (email + bcrypt password)
- Roles: `ADMIN`, `MEMBER`, `VIEWER` (stored as string on User model)
- Session includes `user.id` and `user.role` (see `next-auth.d.ts`)
- Middleware protects all `(portal)` routes

**Styling:**
- Tailwind CSS 4 with `@theme inline` for custom properties
- CSS custom properties for colors: `--color-primary-500`, `--color-secondary-500`, etc.
- Dark mode via `next-themes` (class-based)
- Glassmorphism: `glass`, `glass-strong`, `glass-subtle` CSS classes
- Motion: import presets from `@/lib/motion` (fadeIn, slideUp, stagger, etc.)

**Components (CVA-based):**
- `Button`: variants `default | secondary | outline | ghost | danger`, sizes `sm | md | lg`
- `Badge`: variants `default | secondary | outline | success | warning | error | info`
- `Card`: glass-styled container
- `Input`: with label and error message support

### Common Customization Tasks

**Add a new page:**
1. Create `src/app/(portal)/my-page/page.tsx` (server component)
2. Create `src/app/(portal)/my-page/my-page-client.tsx` (client component)
3. Add a nav link in `src/components/portal-sidebar.tsx`

**Add a new API route:**
1. Create `src/app/api/my-route/route.ts`
2. Import `prisma` from `@/lib/prisma` and `auth` from `@/lib/auth`
3. Check auth: `const session = await auth(); if (!session?.user) return 401`

**Add a field to an existing model:**
1. Edit `prisma/schema.prisma` — add the field
2. Edit `src/app/api/<model>/route.ts` — add to Zod schema + data object
3. Edit `src/app/(portal)/<model>/<model>-page-client.tsx` — add to form + table
4. Run `npx prisma db push` to update the database

**Add a public page (no auth):**
1. Create under `src/app/(public)/my-page/page.tsx`
2. No auth check needed — the `(public)` layout doesn't require a session

**Modify the color scheme:**
Edit `src/app/globals.css` — the color scales are defined as CSS custom properties at the top (`--color-primary-50` through `--color-primary-950`).

### Quality Gates

After any change to a generated project:

1. `npm run build` — must exit 0 (catches TS errors, broken imports, route issues)
2. `npm run lint` — must exit 0

If you modified `prisma/schema.prisma`:
3. `npx prisma validate` — schema must be valid
4. `npx prisma generate` — regenerate the client
5. Rebuild: `npm run build`

If you added a new page under `(portal)/`:
6. Add the route to `middleware.ts` matcher array
7. Add a nav link to `src/components/portal-sidebar.tsx`

If you modified UI:
8. Verify dark mode — no hardcoded hex colors (use CSS variables from `globals.css`)

If `npm run build` fails after a customization, revert the change and try a different approach.

### Database

- **Provider:** PostgreSQL via Neon serverless adapter
- **ORM:** Prisma with `@prisma/adapter-neon`
- **Schema:** `prisma/schema.prisma`
- **Client location:** `src/generated/prisma/` (gitignored, regenerate with `npx prisma generate`)
- **Migrations:** `npx prisma db push` for development, `npx prisma migrate` for production

### Build & Run

```bash
# Development
npm run dev

# Production build
npm run build
npm start

# Database
npx prisma db push      # Sync schema to database
npx prisma db seed       # Seed admin user
npx prisma studio        # Visual database browser

# Deploy (EC2)
bash deploy.sh
```

### Environment Variables

```bash
DATABASE_URL="postgresql://..."     # Neon connection string (required)
NEXTAUTH_SECRET="..."               # Random secret (required, generate with: openssl rand -base64 32)
NEXTAUTH_URL="http://localhost:3000" # App URL
```

### Default Login

After seeding: `admin@<app-slug>.com` / `changeme123`
