# Cycle 07 — Compose Pipeline Maturity Assessment

**Focus:** End-to-end compose testing and gap analysis

## Compose Output (27 files)

### Files Present in Generated Project
```
src/lib/auth.ts              ✓ Server code from auth-login
src/lib/auth.config.ts       ✓ Server code from auth-login
src/lib/admin-auth.ts        ✓ Server code from auth-login
src/lib/dashboard-data.ts    ✓ Server code from dashboard
src/lib/prisma.ts            ✓ From template
src/lib/motion.ts            ✓ From template
src/lib/utils.ts             ✓ From template
src/types/next-auth.d.ts     ✓ From template
src/app/layout.tsx           ✓ Generated root layout
src/app/globals.css          ✓ Generated color system
src/app/(public)/layout.tsx  ✓ Generated public layout
src/app/(public)/login/page.tsx  ✓ Copied from auth-login variant
src/app/(portal)/layout.tsx  ✓ Generated portal layout
src/app/api/auth/[...nextauth]/route.ts  ✓ Server code
src/config/nav-items.ts      ✓ Generated (empty — features don't provide nav items yet)
middleware.ts                ✓ Generated with auth routes
prisma/schema.prisma         ✓ Merged User model
generation-manifest.json     ✓ Lists 12 remaining components
```

### Files Missing (Need AI Generation or Direct Copy)
```
src/components/ui/button.tsx         ← design-system variant
src/components/ui/card.tsx           ← design-system variant
src/components/ui/input.tsx          ← design-system variant
src/components/ui/badge.tsx          ← design-system variant
src/components/theme-toggle.tsx      ← design-system variant
src/components/animated-counter.tsx  ← design-system variant
src/components/portal-sidebar.tsx    ← sidebar-nav variant
src/app/(portal)/dashboard/page.tsx  ← dashboard variant
src/app/(public)/page.tsx            ← landing-page variant
```

## Key Insight: Design-System Direct-Copy Gap

The assembler's direct-copy path only works for single-component features (auth-login → 1 page). Design-system has 9 variants but declares 6 component files in `provides.files`. The mapping is not 1:1 — we need a component-to-variant mapping:

| Target File | Variant to Copy |
|-------------|----------------|
| button.tsx | button-gradient (or user's choice) |
| card.tsx | card-glass (or user's choice) |
| input.tsx | input-standard (or user's choice) |
| badge.tsx | badge-pill (or user's choice) |
| theme-toggle.tsx | (no variant — static component) |
| animated-counter.tsx | (no variant — static component) |

**Next improvement:** Add a `componentMapping` field to feature.json that maps provides.files entries to variant IDs. This enables direct-copy for multi-component features.

## Pipeline Timing
- Config load: instant
- Catalog load: ~50ms
- Resolve: instant
- Assemble: ~100ms
- pnpm install: ~8s
- Prisma generate: ~50ms
- **Total: ~10s** (down from 90s with create-next-app)

## Bugs Fixed This Cycle
- next-auth version (^5.0.0 → 5.0.0-beta.25)
- Prisma client API (Pool → connectionString)
- dashboard category (dashboard → page)
- Non-semantic colors in button-gradient (red-600 → error)
- Resolver cross-category conflict bug (in progress)
