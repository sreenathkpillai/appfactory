import type { GeneratedFile } from "./types.js";
import type { LoadedConfig } from "../config/loader.js";

export function generateMeta(config: LoadedConfig): GeneratedFile[] {
  const { name: appName, slug: appSlug, description: appDesc, domain } = config.app;
  const models = config.derivedModels;

  // Build dynamic model listing
  const modelLines = models
    .map((m) => `- **${m.pascal}**: \`/api/${m.slug}/\` → \`src/app/(portal)/${m.slug}/\``)
    .join("\n");

  // Build route listing for middleware reference
  const routePaths = models.map((m) => `/${m.slug}`).join(", ");

  return [
    {
      path: ".claude/CLAUDE.md",
      content: `# ${appName}

## Project Overview
${appDesc}

## Tech Stack
- Next.js (App Router) + TypeScript + Tailwind CSS 4
- Prisma + PostgreSQL (Neon)
- NextAuth.js v5 (Credentials)
- Framer Motion, react-hook-form + Zod

## Key Rules
- \`prisma db push\` only — never migrate
- Server components fetch, client components render
- All colors via CSS variables — never arbitrary hex
- \`auth.config.ts\` is edge-safe — never import \`auth.ts\` in middleware
- Import PrismaClient from \`@/generated/prisma/client\`

## Architecture

**Route groups:**
- \`(public)\` — no auth required (landing page, login)
- \`(portal)\` — auth required, redirects to /login if no session

**Server/client split:** Every page under \`(portal)/\` has two files:
- \`page.tsx\` — server component, fetches data via Prisma, passes as props
- \`*-client.tsx\` — client component (\`"use client"\`), renders the UI

**API pattern:** Each model has two route files:
- \`/api/<model>/route.ts\` — GET (list) + POST (create, Zod-validated)
- \`/api/<model>/[id]/route.ts\` — GET + PUT + DELETE

**Models and routes:**
${modelLines}

**Protected routes:** /dashboard, ${routePaths} (defined in middleware.ts matcher)

## Modification Patterns

**Add a page:**
1. Create \`src/app/(portal)/my-page/page.tsx\` (server component)
2. Create \`src/app/(portal)/my-page/my-page-client.tsx\` (client component)
3. Add nav link in \`src/components/portal-sidebar.tsx\`
4. Add route to \`middleware.ts\` matcher array

**Add an API route:**
1. Create \`src/app/api/my-route/route.ts\`
2. Add Zod schema for request validation
3. Check auth: \`const session = await auth(); if (!session?.user) return 401\`

**Modify Prisma schema:**
1. Edit \`prisma/schema.prisma\`
2. Run \`npx prisma validate\` to check syntax
3. Run \`npx prisma generate\` to update the client
4. Update API routes and page components to use new fields
5. Run \`npm run build\` to verify

**Styling:**
- Colors: use CSS variables from \`globals.css\` (\`--color-primary-500\`, etc.) — never arbitrary hex
- Glass utilities: \`glass\`, \`glass-strong\`, \`glass-subtle\` CSS classes
- Motion: import presets from \`@/lib/motion\` (fadeIn, slideUp, stagger)

## Verification

After every change:
- \`npm run build\` must exit 0
- \`npm run lint\` must exit 0

After schema changes:
- \`npx prisma validate\` must pass

After adding pages:
- Verify sidebar nav link exists in \`portal-sidebar.tsx\`
- Verify route is in \`middleware.ts\` matcher

Never use \`@ts-ignore\` or untyped \`any\` without a comment explaining why.

## Database
- Provider: Neon Postgres
- Admin: admin@${appSlug}.com / changeme123

## Deployment
- Target: EC2 + PM2 + Nginx
- Command: \`EC2_HOST=<ip> EC2_KEY=<path> ./deploy.sh --skip-migrate\`
- Always use \`--skip-migrate\` unless schema changed

## Colors
- Primary: ${config.colors.primary}
- Secondary: ${config.colors.secondary}
- Accent: ${config.colors.accent}

## Fonts
- Body: ${config.fonts.body} (via next/font/google, var: ${config.fonts.bodyVariable})
- Serif: ${config.fonts.serif} (via next/font/google, var: ${config.fonts.serifVariable})
`,
    },
  ];
}

/** Return the patches to merge into the generated project's package.json */
export function getPackageJsonPatches(config: LoadedConfig): Record<string, unknown> {
  return {
    scripts: {
      dev: "next dev",
      build: "next build",
      start: "next start",
      lint: "eslint",
      "db:generate": "prisma generate",
      "db:push": "prisma db push",
      "db:seed": "npx tsx prisma/seed.ts",
      postinstall: "prisma generate",
    },
    prisma: {
      seed: "npx tsx prisma/seed.ts",
    },
  };
}
