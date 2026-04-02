# Web App Factory Spec

> **What this is**: A complete specification for scaffolding and building any generic CRUD web application. An LLM (Claude Code) reads this file, copies VERBATIM blocks exactly, and adapts TEMPLATE blocks to the target app.

> **How to use**: Read this document fully before generating any code. Code blocks marked `VERBATIM` must be copied character-for-character. Code blocks marked `TEMPLATE` should be adapted to the specific app's domain.

## Placeholders

| Placeholder          | Meaning                                | Example              |
|----------------------|----------------------------------------|----------------------|
| `{{APP_NAME}}`       | Human-readable display name            | "Acme Project Hub"   |
| `{{APP_SLUG}}`       | npm package / directory name           | `acme-project-hub`   |
| `{{APP_DESCRIPTION}}`| One-line description for package.json  | "Project management" |
| `{{DOMAIN}}`         | Production domain (no protocol)        | `app.acme.com`       |

## Stack

- **Framework**: Next.js (App Router) + TypeScript
- **Styling**: Tailwind CSS 4 + CSS variables + class-variance-authority
- **Database**: Prisma + PostgreSQL (Neon default)
- **Auth**: NextAuth.js v5 (Credentials + OAuth-ready)
- **UI Motion**: Framer Motion
- **Forms**: react-hook-form + Zod
- **Deployment**: EC2 + PM2 + Nginx

> **No version pinning** — always install latest. The patterns here are structural, not version-dependent.

---

## Section 1: Hard Rules & Anti-Patterns

Every rule below is non-negotiable. Violating any single rule means the scaffold is broken.

### 1.1 Database Rules

1. **Push-only migrations** — Always use `prisma db push`. NEVER use `prisma migrate dev` or `prisma migrate deploy` in any environment, including production. The `prisma.config.ts` migrations path exists for Prisma internals only.
2. **Additive schema changes only** — Never drop columns in production. To remove a field, mark it optional and stop reading it. Drop it in a future cleanup pass after confirming zero reads.
3. **`cuid()` for all IDs** — Every model's primary key must be `id String @id @default(cuid())`.
4. **String enums with comment annotation** — Do NOT use Prisma's `enum` keyword. Use a `String` field with a comment listing valid values:
   ```prisma
   role String @default("MEMBER") // ADMIN | MEMBER | VIEWER
   status String @default("ACTIVE") // ACTIVE | ARCHIVED | SUSPENDED
   ```
5. **Timestamps on every model** — Every model must include:
   ```prisma
   createdAt DateTime @default(now())
   updatedAt DateTime @updatedAt
   ```
6. **Index every foreign key** — Every field that ends in `Id` and references another model must have `@@index([fieldName])` on the model.
7. **Explicit `onDelete` on every relation** — Never leave `onDelete` implicit. Always specify `Cascade`, `SetNull`, or `Restrict`.

### 1.2 Architecture Rules

1. **Server Components fetch, Client Components render** — Server Components call Prisma and pass serialized data as props. Client Components receive props and handle interactivity. Never call Prisma from a Client Component.
2. **No service layer** — Pages call Prisma directly. API routes call Prisma directly. Do not introduce `services/`, `repositories/`, or `controllers/` directories.
3. **DTOs are mandatory** — Never pass raw Prisma model objects to Client Components. Always serialize dates to ISO strings and pick only the fields the component needs. Define a plain TypeScript type for each DTO.
4. **`"use server"` is for mutations only** — Never use Server Actions for data fetching. Data fetching happens in Server Components via direct Prisma calls or in API route handlers.
5. **Always `await` dynamic params** — In every route handler and page component that receives `params`, destructure with await:
   ```ts
   const { id } = await params;
   ```

### 1.3 Styling Rules

1. **All colors via CSS custom properties** — Never use arbitrary hex values in Tailwind classes (no `bg-[#7c3aed]`). Define every color as a CSS variable in `globals.css` and reference via Tailwind theme.
2. **Dark mode via `.dark` class only** — Use `next-themes` with `attribute="class"`. Never use `prefers-color-scheme` media queries directly.
3. **CVA for component variants** — Every component with more than one visual variant must use `class-variance-authority`. Single-variant components use `cn()` for class composition.
4. **Glassmorphism via utility classes** — Use `.glass`, `.glass-subtle`, `.glass-strong` defined in `globals.css`. Never inline `backdrop-filter` or `background: rgba(...)` in component files.
5. **`cn()` for all conditional classes** — Never use string template literals for Tailwind classes. Always use the `cn()` helper from `@/lib/utils`.

### 1.4 Auth Rules

1. **`auth.config.ts` is edge-safe** — This file MUST NOT import Prisma, bcrypt, Node.js `crypto`, `fs`, or any module that requires a Node.js runtime. It runs in the Edge Runtime (middleware).
2. **Never import `auth.ts` in middleware** — Middleware must only import from `auth.config.ts`. Importing `auth.ts` in middleware will crash the Edge Runtime.
3. **`auth.ts` is server-only** — This file contains the Credentials provider with Prisma and bcrypt. It is used by API route handlers and Server Components, never by middleware or Client Components.
4. **Session shape** — The JWT callback must add `id` and `role` to the token. The session callback must expose `id` and `role` on `session.user`.

### 1.5 Deploy Rules

1. **`output: "standalone"` in `next.config.ts`** — Always. No exceptions.
2. **Never commit secrets or generated code** — `.env*` and `src/generated/` must be in `.gitignore`.
3. **Copy static assets into standalone** — After `next build`, always run:
   ```bash
   cp -r public .next/standalone/public
   cp -r .next/static .next/standalone/.next/static
   ```
4. **Health check endpoint** — `/api/health` must exist and return `{ status: "ok" }`. It is used by Nginx, PM2, and monitoring.
5. **PM2 manages the process** — Never use `next start` directly in production. Always use PM2 via `ecosystem.config.js`.

### 1.6 Common LLM Mistakes (DO NOT)

| Mistake | Correct |
|---------|---------|
| Import PrismaClient from `@prisma/client` | Import from `@/generated/prisma/client` |
| Pass `datasourceUrl` to PrismaClient constructor | Use the adapter pattern (see Section 3) |
| Use `export default` for route handlers | Use named exports: `export async function GET()` |
| Use Pages Router patterns (`getServerSideProps`) | Use App Router (async server components) |
| Forget `await` on `params` in route handlers | Always `const { id } = await params` |
| Use `prisma migrate deploy` | Use `prisma db push` |
| Import from `next/router` | Import from `next/navigation` |
| Use `useRouter` in server components | Use `redirect()` from `next/navigation` |
| Skip `suppressHydrationWarning` on `<html>` | Always include it (required by next-themes) |
| Forget `"use client"` on components using hooks | Add `"use client"` directive at top of file |
| Put Prisma calls in client components | Fetch in server component, pass as props |
| Use `<img>` tags | Use `next/image` `<Image>` component |
| Hardcode `localhost` in auth config | Use `NEXTAUTH_URL` environment variable |

---

## Section 2: Project Bootstrap

### 2.1 Create the Project

<!-- TEMPLATE -->
```bash
npx create-next-app@latest {{APP_SLUG}} \
  --typescript \
  --tailwind \
  --eslint \
  --app \
  --src-dir \
  --import-alias "@/*" \
  --no-turbopack

cd {{APP_SLUG}}
```

### 2.2 Install Dependencies

<!-- VERBATIM -->
```bash
# Runtime dependencies
npm install \
  @neondatabase/serverless \
  @prisma/adapter-neon \
  @prisma/client \
  bcryptjs \
  class-variance-authority \
  clsx \
  dotenv \
  framer-motion \
  lucide-react \
  next-auth \
  next-themes \
  react-hook-form \
  tailwind-merge \
  ws \
  zod \
  @hookform/resolvers

# Dev dependencies
npm install -D \
  @tailwindcss/postcss \
  @types/bcryptjs \
  @types/node \
  @types/react \
  @types/react-dom \
  @types/ws \
  eslint \
  eslint-config-next \
  prisma \
  tailwindcss \
  tsx \
  typescript
```

### 2.3 Directory Structure

<!-- TEMPLATE -->
```
{{APP_SLUG}}/
├── prisma/
│   ├── schema.prisma              # Database schema (TEMPLATE)
│   └── seed.ts                    # Seed script (TEMPLATE)
├── scripts/
│   └── setup-ec2.sh               # One-time server setup (VERBATIM)
├── src/
│   ├── app/
│   │   ├── (public)/              # Unauthenticated routes
│   │   │   ├── layout.tsx         # Public layout with nav (TEMPLATE)
│   │   │   ├── page.tsx           # Landing page (TEMPLATE)
│   │   │   └── login/
│   │   │       └── page.tsx       # Login page (TEMPLATE)
│   │   ├── (portal)/              # Authenticated routes
│   │   │   ├── layout.tsx         # Portal layout with sidebar + auth check (TEMPLATE)
│   │   │   ├── dashboard/
│   │   │   │   └── page.tsx       # Dashboard page (TEMPLATE)
│   │   │   └── admin/             # Admin-only routes (TEMPLATE)
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   │   └── [...nextauth]/
│   │   │   │       └── route.ts   # NextAuth handler (VERBATIM)
│   │   │   └── health/
│   │   │       └── route.ts       # Health check (VERBATIM)
│   │   ├── globals.css            # Design tokens + utility classes (TEMPLATE)
│   │   └── layout.tsx             # Root layout (TEMPLATE)
│   ├── components/
│   │   ├── ui/                    # Reusable UI primitives
│   │   │   ├── button.tsx         # Button with CVA variants (VERBATIM)
│   │   │   ├── badge.tsx          # Badge with CVA variants (VERBATIM)
│   │   │   ├── card.tsx           # Card container (VERBATIM)
│   │   │   └── input.tsx          # Form input (VERBATIM)
│   │   └── portal-sidebar.tsx     # Sidebar navigation (TEMPLATE)
│   ├── generated/
│   │   └── prisma/                # Auto-generated by Prisma (gitignored)
│   └── lib/
│       ├── admin-auth.ts          # Admin guard helper (VERBATIM)
│       ├── auth.config.ts         # Edge-safe auth config (VERBATIM structure)
│       ├── auth.ts                # Full auth config with Prisma (VERBATIM structure)
│       ├── motion.ts              # Framer Motion animation presets (VERBATIM)
│       ├── prisma.ts              # Prisma client singleton (VERBATIM)
│       └── utils.ts               # cn() helper + utilities (VERBATIM)
├── deploy.sh                      # EC2 deploy script (VERBATIM)
├── ecosystem.config.js            # PM2 process config (VERBATIM)
├── middleware.ts                   # Auth middleware (VERBATIM)
├── next.config.ts                 # Next.js config (VERBATIM)
├── nginx.conf                     # Nginx reverse proxy config (TEMPLATE)
├── postcss.config.mjs             # PostCSS with Tailwind plugin (VERBATIM)
├── prisma.config.ts               # Prisma config with env (VERBATIM)
├── tsconfig.json                  # TypeScript config (VERBATIM)
├── .env.example                   # Environment variable template
└── .gitignore                     # Git ignore rules (VERBATIM)
```

### 2.4 package.json Scripts

<!-- VERBATIM -->
```jsonc
// Add to package.json "scripts" — replace any existing scripts block
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint",
    "db:generate": "prisma generate",
    "db:push": "prisma db push",
    "db:seed": "npx tsx prisma/seed.ts",
    "postinstall": "prisma generate"
  }
}
```

---

## Section 3: Config Files

Every file in this section is VERBATIM unless explicitly marked TEMPLATE. Copy these files exactly as shown.

### 3.1 next.config.ts

<!-- VERBATIM -->
```ts
// next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
};

export default nextConfig;
```

### 3.2 tsconfig.json

<!-- VERBATIM -->
```json
{
  "compilerOptions": {
    "target": "ES2017",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "react-jsx",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": [
    "next-env.d.ts",
    "**/*.ts",
    "**/*.tsx",
    ".next/types/**/*.ts",
    ".next/dev/types/**/*.ts",
    "**/*.mts"
  ],
  "exclude": ["node_modules", "src/generated", "prisma"]
}
```

### 3.3 postcss.config.mjs

<!-- VERBATIM -->
```js
// postcss.config.mjs
const config = {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};

export default config;
```

### 3.4 eslint.config.mjs

<!-- VERBATIM -->
```js
// eslint.config.mjs
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
]);

export default eslintConfig;
```

### 3.5 prisma.config.ts

<!-- VERBATIM -->
```ts
// prisma.config.ts
import "dotenv/config";
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: env("DATABASE_URL"),
  },
});
```

### 3.6 .gitignore

<!-- VERBATIM -->
```gitignore
# dependencies
/node_modules
/.pnp
.pnp.*
.yarn/*
!.yarn/patches
!.yarn/plugins
!.yarn/releases
!.yarn/versions

# testing
/coverage

# next.js
/.next/
/out/
/build

# misc
.DS_Store
*.pem

# debug
npm-debug.log*
yarn-debug.log*
yarn-error.log*
.pnpm-debug.log*

# env files
.env*

# vercel
.vercel

# typescript
*.tsbuildinfo
next-env.d.ts

# database
*.db
*.db-journal

# generated
src/generated/

# deploy artifacts
logs/
.next.backup/
```

### 3.7 .env.example

<!-- TEMPLATE -->
```bash
# Database — Neon PostgreSQL
DATABASE_URL="postgresql://user:pass@ep-xxx.us-east-2.aws.neon.tech/neondb?sslmode=require"

# NextAuth.js
NEXTAUTH_SECRET="run: openssl rand -base64 32"
NEXTAUTH_URL="http://localhost:3000"
```

---

## Section 4: Database

### 4.1 Schema Preamble

The generator and datasource blocks are always exactly this.

<!-- VERBATIM -->
```prisma
generator client {
  provider = "prisma-client"
  output   = "../src/generated/prisma"
}

datasource db {
  provider = "postgresql"
}
```

> **Note**: The `prisma.config.ts` file is defined in Section 3.5 — do not duplicate it here.

### 4.2 Schema Design Rules

| Rule | Example |
|---|---|
| PascalCase model names | `model ProjectTask` |
| camelCase field names | `dueDate DateTime?` |
| `cuid()` for all primary keys | `id String @id @default(cuid())` |
| Timestamps on **every** model | `createdAt DateTime @default(now())` and `updatedAt DateTime @updatedAt` |
| String enums with comment (never Prisma `enum`) | `status String @default("ACTIVE") // ACTIVE \| INACTIVE \| ARCHIVED` |
| `@index` on every foreign key field | `@@index([organizationId])` |
| Always specify `onDelete` on relations | `@relation(fields: [fooId], references: [id], onDelete: Cascade)` |
| Slug for URL-routable models | `slug String @unique` + `@@index([slug])` |
| Optional fields use `?` | `description String?` |
| Multi-column uniqueness via `@@unique` | `@@unique([email, organizationId])` |

### 4.3 Starter Schema

<!-- TEMPLATE -->
```prisma
// ─── {{APP_NAME}} — Prisma Schema ───
// String enums (Prisma enum not used — use String + comment):
//   UserRole: ADMIN, MEMBER, VIEWER

// ─── Models ───

model User {
  id             String   @id @default(cuid())
  email          String   @unique
  name           String?
  hashedPassword String
  role           String   @default("MEMBER") // ADMIN | MEMBER | VIEWER
  avatarUrl      String?
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt

  @@index([email])
}

// TEMPLATE: Add domain models below. Follow the rules in 4.2.
// Every model MUST have id, createdAt, updatedAt.
// Every foreign key MUST have @index and onDelete.
//
// Example:
//
// model {{Entity}} {
//   id          String   @id @default(cuid())
//   name        String
//   slug        String   @unique
//   description String?
//   status      String   @default("ACTIVE") // ACTIVE | INACTIVE | ARCHIVED
//   creatorId   String
//   creator     User     @relation(fields: [creatorId], references: [id], onDelete: Cascade)
//   createdAt   DateTime @default(now())
//   updatedAt   DateTime @updatedAt
//
//   @@index([slug])
//   @@index([creatorId])
// }
```

### 4.4 Prisma Client Singleton

<!-- VERBATIM -->
`src/lib/prisma.ts`:
```ts
import { neonConfig } from "@neondatabase/serverless";
import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaClient } from "@/generated/prisma/client";

// In non-edge environments (e.g. Node.js), set WebSocket constructor
if (typeof globalThis.WebSocket === "undefined") {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  neonConfig.webSocketConstructor = require("ws");
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function createPrismaClient() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is not set");
  const adapter = new PrismaNeon({ connectionString });
  return new PrismaClient({ adapter });
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
```

**Why this pattern?** Next.js hot-reloads in development, which would otherwise create many PrismaClient instances. The global cache prevents connection pool exhaustion. The Neon adapter provides serverless-compatible Postgres over WebSockets.

### 4.5 Seed Script Pattern

<!-- TEMPLATE -->
`prisma/seed.ts`:
```ts
import "dotenv/config";
import ws from "ws";
import { neonConfig } from "@neondatabase/serverless";
import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaClient } from "../src/generated/prisma/client.js";
import { hashSync } from "bcryptjs";

neonConfig.webSocketConstructor = ws;

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is not set");
const adapter = new PrismaNeon({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  // Create admin user
  await prisma.user.upsert({
    where: { email: "admin@{{APP_SLUG}}.com" },
    update: {},
    create: {
      email: "admin@{{APP_SLUG}}.com",
      name: "Admin",
      hashedPassword: hashSync("changeme123", 10),
      role: "ADMIN",
    },
  });

  // TEMPLATE: Add additional seed data for your domain models
  // Use upsert to make seeds idempotent (safe to re-run).

  console.log("Seed complete!");
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
```

Add to `package.json`:

<!-- VERBATIM -->
```json
{
  "prisma": {
    "seed": "npx tsx prisma/seed.ts"
  }
}
```

Run with: `npx prisma db seed`

### 4.6 Schema Change Workflow

1. Edit `prisma/schema.prisma`
2. Run `npx prisma db push`
3. Run `npx prisma generate`
4. Restart dev server

> **Never** use `prisma migrate dev` or `prisma migrate deploy`. Always `db push`. Migrations add complexity that is unnecessary for MVP-stage applications. When you need migration history (production rollback capability), graduate to `prisma migrate` at that time.

---

## Section 5: Authentication

### 5.1 Edge-Safe Auth Config

The middleware runs in the Edge Runtime, which does not support Node.js APIs (e.g., `bcryptjs`, database drivers). Split auth into two files: an edge-safe config and a full server-only config.

<!-- VERBATIM -->
`src/lib/auth.config.ts`:
```ts
import type { NextAuthConfig } from "next-auth";

// Auth config without providers that need Node.js (used by middleware)
export const authConfig: NextAuthConfig = {
  trustHost: true,
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  pages: {
    signIn: "/login",
  },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      // TEMPLATE: Add your protected route prefixes here
      const isProtected =
        nextUrl.pathname.startsWith("/dashboard") ||
        nextUrl.pathname.startsWith("/settings") ||
        nextUrl.pathname.startsWith("/admin");

      if (isProtected) {
        if (!isLoggedIn) return false; // Redirect to login

        // Admin routes require ADMIN role
        if (nextUrl.pathname.startsWith("/admin")) {
          const role = (auth?.user as unknown as Record<string, unknown>)?.role;
          if (role !== "ADMIN") {
            return Response.redirect(new URL("/dashboard", nextUrl));
          }
        }

        return true;
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as unknown as Record<string, unknown>).role as string;
        // TEMPLATE: Add additional fields from your User model
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub!;
        (session.user as unknown as Record<string, unknown>).role = token.role;
        // TEMPLATE: Mirror additional fields from jwt callback
      }
      return session;
    },
  },
  providers: [], // Providers are added in auth.ts (server-only)
};
```

### 5.2 Full Auth Config with Credentials

<!-- VERBATIM -->
`src/lib/auth.ts`:
```ts
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { compareSync } from "bcryptjs";
import { prisma } from "./prisma";
import { authConfig } from "./auth.config";

export const { handlers, signIn, signOut, auth } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const user = await prisma.user.findUnique({
          where: { email: credentials.email as string },
        });

        if (!user) return null;

        const isValid = compareSync(
          credentials.password as string,
          user.hashedPassword
        );

        if (!isValid) return null;

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          // TEMPLATE: Add additional fields you need in the session
        };
      },
    }),
  ],
});
```

### 5.3 NextAuth Route Handler

<!-- VERBATIM -->
`src/app/api/auth/[...nextauth]/route.ts`:
```ts
import { handlers } from "@/lib/auth";

export const { GET, POST } = handlers;
```

### 5.4 Middleware

The middleware file lives at the **project root** (not inside `src/`). It imports only the edge-safe config.

<!-- VERBATIM -->
`middleware.ts`:
```ts
import NextAuth from "next-auth";
import { authConfig } from "@/lib/auth.config";

export default NextAuth(authConfig).auth;

export const config = {
  // TEMPLATE: List all protected route prefixes
  matcher: [
    "/dashboard/:path*",
    "/settings/:path*",
    "/admin/:path*",
  ],
};
```

### 5.5 Admin Auth Guard

A reusable server-side helper for admin-only Server Components and API routes.

<!-- VERBATIM -->
`src/lib/admin-auth.ts`:
```ts
import { auth } from "@/lib/auth";

export async function checkAdmin() {
  const session = await auth();
  if (!session?.user?.id) return null;
  const role = (session.user as unknown as Record<string, unknown>).role;
  if (role !== "ADMIN") return null;
  return session;
}
```

Usage in a Server Component:

```tsx
import { checkAdmin } from "@/lib/admin-auth";
import { redirect } from "next/navigation";

export default async function AdminPage() {
  const session = await checkAdmin();
  if (!session) redirect("/dashboard");

  return <div>Admin content</div>;
}
```

### 5.6 Adding OAuth Providers

<!-- TEMPLATE -->

To add Google OAuth:

1. Install (if needed; many providers are built into next-auth):
   ```bash
   npm install @auth/google
   ```

2. Add to `auth.ts` providers array:
   ```ts
   import Google from "next-auth/providers/google";

   // In providers array:
   Google({
     clientId: process.env.GOOGLE_CLIENT_ID!,
     clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
   }),
   ```

3. Add to `.env`:
   ```
   GOOGLE_CLIENT_ID="..."
   GOOGLE_CLIENT_SECRET="..."
   ```

4. Add a "Sign in with Google" button on the login page that calls `signIn("google")`.

The same pattern applies to GitHub, Discord, and other providers. See the [NextAuth.js providers list](https://authjs.dev/getting-started/providers) for the full catalog.

### 5.7 Type Augmentation

<!-- TEMPLATE -->

To extend the session and JWT types, create `src/types/next-auth.d.ts`:

```ts
import "next-auth";

declare module "next-auth" {
  interface User {
    role?: string;
    // TEMPLATE: Add additional fields from your User model
  }
  interface Session {
    user: User & {
      id: string;
      role?: string;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role?: string;
  }
}
```

After adding this file, the `role` property will be available on `session.user.role` and `token.role` without type assertions. Update the type casts in `auth.config.ts` accordingly once augmentation is in place.

---

## Section 6: API Routes

### 6.1 Conventions

| Convention | Detail |
|---|---|
| Collection routes | `src/app/api/{{entities}}/route.ts` exports `GET` (list) + `POST` (create) |
| Item routes | `src/app/api/{{entities}}/[id]/route.ts` exports `GET` (detail) + `PUT` (update) + `DELETE` |
| Admin routes | `src/app/api/admin/{{entities}}/route.ts` |
| Named exports only | `export async function GET()` — never `export default` |
| Always `await params` | Dynamic route params are a `Promise` in Next.js 15+ |
| Validate input with Zod | Parse request body with `z.object({...}).safeParse(body)` before touching the database |
| No try/catch at route level | Let Next.js handle unexpected errors via `error.tsx`. Only catch expected failures (e.g., Prisma unique constraint). |

### 6.2 Health Check

<!-- VERBATIM -->
`src/app/api/health/route.ts`:
```ts
import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({ status: "ok", timestamp: new Date().toISOString() });
}
```

### 6.3 Auth Guard Patterns

Three tiers of access control. Choose the appropriate one per route.

**Public route** — no auth check:

<!-- VERBATIM -->
```ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const items = await prisma.thing.findMany();
  return NextResponse.json(items);
}
```

**Authenticated route** — requires any signed-in user:

<!-- VERBATIM -->
```ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const items = await prisma.thing.findMany();
  return NextResponse.json(items);
}
```

**Admin-only route** — requires ADMIN role:

<!-- VERBATIM -->
```ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkAdmin } from "@/lib/admin-auth";

export async function GET() {
  if (!(await checkAdmin())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const items = await prisma.thing.findMany();
  return NextResponse.json(items);
}
```

### 6.4 CRUD Route Templates

**Collection route** — `src/app/api/{{entities}}/route.ts`:

<!-- TEMPLATE -->
```ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { z } from "zod";

// GET /api/{{entities}} — List all
export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const items = await prisma.{{entity}}.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(items);
}

// POST /api/{{entities}} — Create
const createSchema = z.object({
  name: z.string().min(1, "Name is required"),
  // TEMPLATE: Add fields matching your model
});

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const result = createSchema.safeParse(body);
  if (!result.success) {
    return NextResponse.json(
      { error: result.error.issues[0].message },
      { status: 400 }
    );
  }

  const item = await prisma.{{entity}}.create({
    data: {
      ...result.data,
      // TEMPLATE: Add computed fields (slug, creatorId, etc.)
    },
  });
  return NextResponse.json(item, { status: 201 });
}
```

**Item route** — `src/app/api/{{entities}}/[id]/route.ts`:

<!-- TEMPLATE -->
```ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

// GET /api/{{entities}}/[id]
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const item = await prisma.{{entity}}.findUnique({ where: { id } });
  if (!item) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json(item);
}

// PUT /api/{{entities}}/[id]
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json();

  const item = await prisma.{{entity}}.update({
    where: { id },
    data: body,
  });
  return NextResponse.json(item);
}

// DELETE /api/{{entities}}/[id]
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  await prisma.{{entity}}.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
```

### 6.5 Response Format

All API routes follow a consistent response contract.

**Success responses:**

| Scenario | Status | Body |
|---|---|---|
| List | 200 | `[ { ... }, { ... } ]` |
| Detail | 200 | `{ ... }` |
| Create | 201 | `{ ... }` (the created entity) |
| Update | 200 | `{ ... }` (the updated entity) |
| Delete | 200 | `{ "success": true }` |

**Error responses** — always `{ "error": "Human-readable message" }`:

| Status | Meaning | When to use |
|---|---|---|
| 400 | Bad Request | Zod validation failure, malformed input |
| 401 | Unauthorized | No session or expired session |
| 403 | Forbidden | Session exists but insufficient role |
| 404 | Not Found | Entity with given ID does not exist |
| 409 | Conflict | Unique constraint violation (e.g., duplicate email) |
| 500 | Internal Server Error | Unexpected failure (let Next.js handle automatically) |

---

## Section 7: Frontend Architecture

### 7.1 Route Groups

- `(public)` — Unauthenticated routes (landing, login, signup). Layout has nav bar, no sidebar.
- `(portal)` — Authenticated routes (dashboard, admin, all app features). Layout has sidebar + auth check.

### 7.2 Server-to-Client Data Flow (Core Pattern)

This is THE pattern for every page:

1. **Server page** (`page.tsx`) — async function, fetches from Prisma, transforms to DTO, passes as props.
2. **Client component** — receives DTO props, renders UI with interactivity.

```tsx
// src/app/(portal)/{{entities}}/page.tsx — SERVER COMPONENT
// <!-- TEMPLATE -->
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { {{Entity}}PageClient } from "./{{entity}}-page-client";

export default async function {{Entity}}Page() {
  const session = await auth();

  const items = await prisma.{{entity}}.findMany({
    orderBy: { createdAt: "desc" },
    include: { /* relations */ },
  });

  // DTO transform — serialize dates, pick only needed fields
  return (
    <{{Entity}}PageClient
      items={items.map((item) => ({
        id: item.id,
        name: item.name,
        createdAt: item.createdAt.toISOString(),
        // ... only serializable fields
      }))}
      userName={session?.user?.name ?? "Member"}
    />
  );
}
```

```tsx
// src/app/(portal)/{{entities}}/{{entity}}-page-client.tsx — CLIENT COMPONENT
// <!-- TEMPLATE -->
"use client";

import { motion } from "framer-motion";
import { staggerContainer, staggerItem } from "@/lib/motion";
import { Card } from "@/components/ui/card";

interface {{Entity}}PageClientProps {
  items: Array<{
    id: string;
    name: string;
    createdAt: string;
  }>;
  userName: string;
}

export function {{Entity}}PageClient({ items, userName }: {{Entity}}PageClientProps) {
  return (
    <motion.div variants={staggerContainer} initial="hidden" animate="visible">
      <h1 className="text-2xl font-bold text-text-primary mb-6">{{Entities}}</h1>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <motion.div key={item.id} variants={staggerItem}>
            <Card>
              <h3 className="font-semibold text-text-primary">{item.name}</h3>
            </Card>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
```

### 7.3 Root Layout (TEMPLATE)

`src/app/layout.tsx`:
```tsx
// <!-- TEMPLATE -->
import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Lora } from "next/font/google";
import { ThemeProvider } from "next-themes";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
});

const lora = Lora({
  variable: "--font-lora",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "{{APP_NAME}}",
  description: "{{APP_DESCRIPTION}}",
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${jakarta.variable} ${lora.variable} antialiased`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
```

> **Rules**: Always include `suppressHydrationWarning` on `<html>`. Always use `next/font/google` with CSS variable strategy. Always wrap children in `ThemeProvider`.

### 7.4 Portal Layout (TEMPLATE)

`src/app/(portal)/layout.tsx`:
```tsx
// <!-- TEMPLATE -->
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { PortalSidebar } from "@/components/portal-sidebar";

export default async function PortalLayout({
  children,
}: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return (
    <div className="flex h-screen overflow-hidden">
      <PortalSidebar
        user={{ name: session.user.name, email: session.user.email }}
        role={(session.user as unknown as Record<string, unknown>).role as string | undefined}
      />
      <main className="flex-1 overflow-y-auto bg-background relative">
        <div className="absolute inset-0 gradient-mesh opacity-30 pointer-events-none" />
        <div className="relative z-10 p-6 md:p-8">{children}</div>
      </main>
    </div>
  );
}
```

### 7.5 Public Layout (TEMPLATE)

`src/app/(public)/layout.tsx`:
```tsx
// <!-- TEMPLATE -->
export default function PublicLayout({
  children,
}: { children: React.ReactNode }) {
  return (
    <>
      {/* TEMPLATE: Add your public nav component */}
      <nav className="fixed top-0 w-full z-50 glass-strong">
        {/* Nav content */}
      </nav>
      <main className="pt-16">{children}</main>
    </>
  );
}
```

---

## Section 8: Component Patterns

### 8.1 Utility: `cn()` (VERBATIM)

`src/lib/utils.ts`:
```ts
// <!-- VERBATIM -->
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

export function formatDate(date: Date | string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short", day: "numeric", year: "numeric",
  }).format(new Date(date));
}

export function formatDateTime(date: Date | string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short", day: "numeric", year: "numeric",
    hour: "numeric", minute: "2-digit",
  }).format(new Date(date));
}
```

### 8.2 Button (TEMPLATE)

`src/components/ui/button.tsx`:
```tsx
// <!-- TEMPLATE -->
"use client";

import { forwardRef } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all duration-200 focus-ring disabled:pointer-events-none disabled:opacity-50 cursor-pointer active:scale-[0.97] relative overflow-hidden",
  {
    variants: {
      variant: {
        primary:
          "bg-gradient-to-b from-primary-400 to-primary-600 text-white shadow-md shadow-primary-500/25 hover:from-primary-300 hover:to-primary-500",
        secondary:
          "bg-surface text-text-primary border border-border-strong hover:bg-neutral-100 dark:hover:bg-neutral-200 shadow-sm hover:shadow-md",
        ghost:
          "text-text-secondary hover:text-text-primary hover:bg-neutral-100 dark:hover:bg-neutral-200",
        danger:
          "bg-gradient-to-b from-red-400 to-red-600 text-white shadow-md shadow-red-500/25",
        glass:
          "glass text-text-primary hover:bg-white/90 dark:hover:bg-white/12 hover:shadow-lg border-white/20",
      },
      size: {
        sm: "h-8 px-3.5 text-xs rounded-lg",
        md: "h-10 px-5 text-sm",
        lg: "h-12 px-7 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
```

### 8.3 Card (TEMPLATE)

`src/components/ui/card.tsx`:
```tsx
// <!-- TEMPLATE -->
import { cn } from "@/lib/utils";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  glass?: boolean;
}

export function Card({ className, glass = true, children, ...props }: CardProps) {
  return (
    <div
      className={cn(
        "rounded-xl p-6 transition-all duration-300",
        glass ? "glass hover-glow" : "bg-surface border border-border hover:shadow-md",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("mb-4", className)} {...props}>{children}</div>;
}

export function CardTitle({ className, children, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return <h3 className={cn("text-lg font-bold text-text-primary tracking-tight", className)} {...props}>{children}</h3>;
}

export function CardDescription({ className, children, ...props }: React.HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn("text-sm text-text-secondary mt-1.5 leading-relaxed", className)} {...props}>{children}</p>;
}

export function CardContent({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("", className)} {...props}>{children}</div>;
}

export function CardFooter({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("mt-4 flex items-center gap-2 pt-4 border-t border-border/50", className)} {...props}>{children}</div>;
}
```

### 8.4 Input (TEMPLATE)

`src/components/ui/input.tsx`:
```tsx
// <!-- TEMPLATE -->
import { forwardRef } from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, id, ...props }, ref) => {
    const inputId = id ?? label?.toLowerCase().replace(/\s+/g, "-");
    return (
      <div className="space-y-1.5">
        {label && (
          <label htmlFor={inputId} className="block text-sm font-medium text-text-primary">
            {label}
          </label>
        )}
        <input
          id={inputId}
          className={cn(
            "flex h-10 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-text-primary",
            "placeholder:text-text-tertiary",
            "focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent",
            "disabled:cursor-not-allowed disabled:opacity-50",
            "transition-colors duration-200",
            error && "border-error focus:ring-error",
            className
          )}
          ref={ref}
          {...props}
        />
        {error && <p className="text-xs text-error" role="alert">{error}</p>}
      </div>
    );
  }
);
Input.displayName = "Input";

export { Input };
```

### 8.5 Badge (TEMPLATE)

`src/components/ui/badge.tsx` -- Uses CVA with compound variants for variant x color matrix:

```tsx
// <!-- TEMPLATE -->
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full font-semibold transition-all duration-150 cursor-default",
  {
    variants: {
      variant: {
        solid: "",
        subtle: "",
        outline: "bg-transparent ring-1",
      },
      color: {
        primary: "",
        secondary: "",
        accent: "",
        success: "",
        warning: "",
        danger: "",
        neutral: "",
      },
      size: {
        sm: "px-2 py-px text-[10px]",
        md: "px-2.5 py-0.5 text-xs",
        lg: "px-3 py-1 text-sm",
      },
    },
    compoundVariants: [
      // Solid
      { variant: "solid", color: "primary",   className: "bg-primary-500 text-white" },
      { variant: "solid", color: "success",   className: "bg-emerald-500 text-white" },
      { variant: "solid", color: "warning",   className: "bg-amber-500 text-white" },
      { variant: "solid", color: "danger",    className: "bg-red-500 text-white" },
      { variant: "solid", color: "neutral",   className: "bg-neutral-500 text-white" },
      // Subtle
      { variant: "subtle", color: "primary",  className: "bg-primary-100 text-primary-700 dark:bg-primary-500/15 dark:text-primary-700" },
      { variant: "subtle", color: "success",  className: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400" },
      { variant: "subtle", color: "warning",  className: "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400" },
      { variant: "subtle", color: "danger",   className: "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400" },
      { variant: "subtle", color: "neutral",  className: "bg-neutral-100 text-neutral-600 dark:bg-white/6 dark:text-white/50" },
      // Outline
      { variant: "outline", color: "primary", className: "ring-primary-300 text-primary-600 dark:ring-primary-500/30 dark:text-primary-700" },
      { variant: "outline", color: "success", className: "ring-emerald-300 text-emerald-600 dark:ring-emerald-500/30 dark:text-emerald-400" },
      { variant: "outline", color: "danger",  className: "ring-red-300 text-red-600 dark:ring-red-500/30 dark:text-red-400" },
      { variant: "outline", color: "neutral", className: "ring-border text-text-secondary dark:ring-white/10 dark:text-white/40" },
      // TEMPLATE: Add more compound variants as needed
    ],
    defaultVariants: {
      variant: "subtle",
      color: "primary",
      size: "md",
    },
  }
);

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement>,
  VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, color, size, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant, color, size }), className)} {...props} />
  );
}
```

### 8.6 CVA + cn() Rules

- **Always** use CVA for components with variants (Button, Badge, Alert, etc.).
- **Always** use `cn()` for composing classes (merges Tailwind properly).
- Never use string concatenation for Tailwind classes.
- Compound variants for variant x color matrices (see Badge).
- Export both the component and the variants function (for use in other components).

### 8.7 Form Pattern (TEMPLATE)

```tsx
// <!-- TEMPLATE -->
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const schema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email"),
  // TEMPLATE: Add fields
});

type FormData = z.infer<typeof schema>;

export function {{Entity}}Form({ onSubmit }: { onSubmit: (data: FormData) => Promise<void> }) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input label="Name" {...register("name")} error={errors.name?.message} />
      <Input label="Email" type="email" {...register("email")} error={errors.email?.message} />
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Saving..." : "Save"}
      </Button>
    </form>
  );
}
```

### 8.8 Sidebar Pattern (TEMPLATE)

The sidebar should:
- Be collapsible (toggle button) on desktop.
- Use a mobile drawer (AnimatePresence + slide in from left) on mobile.
- Highlight the active route with `usePathname()`.
- Use framer-motion `layoutId` for animated active/hover indicators.
- Group nav items by section (e.g., "Main", "Engage", "System").
- Include user identity at bottom + theme toggle + sign out button.
- Use dark background with gradient (sidebar-gradient CSS class).

Key structural rules:
```tsx
// <!-- TEMPLATE -->
// Navigation items structure
const navGroups = [
  {
    label: null, // No label for primary group
    items: [
      { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    ],
  },
  {
    label: "Engage",
    items: [
      { href: "/directory", label: "Directory", icon: Building2 },
      // TEMPLATE: Add your app's nav items
    ],
  },
  {
    label: "System",
    items: [
      { href: "/settings", label: "Settings", icon: Settings },
      // Conditionally show admin link based on role
    ],
  },
];
```

### 8.9 ThemeToggle Component (TEMPLATE)

A sun/moon toggle using `next-themes`. Adapt the visual style to your app — the example below uses a simple icon swap with rotation animation. For more elaborate designs (animated sun/moon with rays, stars, shooting stars), extend the SVG and motion variants.

`src/components/theme-toggle.tsx`:
```tsx
// <!-- TEMPLATE -->
"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  // Avoid hydration mismatch — render placeholder until mounted
  if (!mounted) {
    return (
      <div
        className={cn(
          "h-8 w-16 rounded-full bg-neutral-200 dark:bg-neutral-700",
          className
        )}
        aria-label="Toggle theme"
      />
    );
  }

  const isDark = resolvedTheme === "dark";

  return (
    <button
      role="switch"
      aria-checked={isDark}
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className={cn(
        "relative h-8 w-16 rounded-full cursor-pointer overflow-hidden",
        "transition-all duration-500 focus-ring",
        className
      )}
      aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
    >
      {/* Track background */}
      <motion.div
        className="absolute inset-0 rounded-full"
        animate={{
          background: isDark
            ? "linear-gradient(135deg, #011540 0%, #020c22 100%)"
            : "linear-gradient(135deg, #fef9e7 0%, #fbe388 100%)",
        }}
        transition={{ duration: 0.5 }}
      />

      {/* Sliding thumb */}
      <motion.div
        className="absolute top-0.5 h-7 w-7 rounded-full"
        animate={{ x: isDark ? 33 : 3 }}
        transition={{ type: "spring", stiffness: 400, damping: 28 }}
      >
        <motion.div
          className="h-full w-full rounded-full flex items-center justify-center"
          animate={{
            backgroundColor: isDark ? "#021c54" : "#fffdf5",
            boxShadow: isDark
              ? "0 2px 8px rgba(0,0,0,0.4)"
              : "0 2px 8px rgba(0,0,0,0.08)",
          }}
        >
          {/* Sun/Moon icon — swap via opacity */}
          <motion.svg
            width="16" height="16" viewBox="0 0 16 16" fill="none"
            animate={{ rotate: isDark ? 0 : 360 }}
            transition={{ duration: isDark ? 0.5 : 20, repeat: isDark ? 0 : Infinity, ease: isDark ? "easeOut" : "linear" }}
          >
            <defs>
              <mask id="moon-mask">
                <rect width="16" height="16" fill="white" />
                <motion.circle
                  r="3.5" fill="black"
                  animate={{ cx: isDark ? 10.5 : 16, cy: isDark ? 5.5 : 3 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                />
              </mask>
            </defs>
            <motion.circle
              cx="8" cy="8" mask="url(#moon-mask)"
              animate={{ fill: isDark ? "#9bbdd3" : "#F2BB13", r: isDark ? 4.5 : 4 }}
              transition={{ duration: 0.4 }}
            />
          </motion.svg>
        </motion.div>
      </motion.div>
    </button>
  );
}
```

> **Rules**: Always hydration-guard with `mounted` state. Always use `resolvedTheme` (not `theme`) to get the actual applied theme. The `role="switch"` + `aria-checked` pattern is required for accessibility.

### 8.10 Login Page (TEMPLATE)

`src/app/(public)/login/page.tsx`:
```tsx
// <!-- TEMPLATE -->
"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { staggerContainer, staggerItem } from "@/lib/motion";
import { Lock, AlertCircle } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError("Invalid email or password. Please try again.");
      } else {
        router.push("/dashboard");
        router.refresh();
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center gradient-mesh px-6 relative overflow-hidden">
      {/* Decorative blobs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-72 h-72 bg-accent-500/10 rounded-full blur-3xl" />

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="w-full max-w-sm relative z-10"
      >
        <motion.div
          variants={staggerItem}
          className="glass-strong rounded-2xl p-8 glow-primary"
        >
          <div className="text-center mb-8">
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 300, damping: 15 }}
              className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 text-white shadow-lg shadow-primary-500/30"
            >
              <Lock className="h-7 w-7" />
            </motion.div>
            <h1 className="text-2xl font-extrabold text-text-primary tracking-tight">
              {{LOGIN_HEADING}}
            </h1>
            <p className="mt-2 text-sm text-text-secondary font-medium">
              {{LOGIN_SUBHEADING}}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
            <Input
              label="Password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-2 rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 p-3 text-sm text-red-700 dark:text-red-400 font-medium"
              >
                <AlertCircle className="h-4 w-4 shrink-0" />
                {error}
              </motion.div>
            )}

            <Button type="submit" className="w-full shadow-lg shadow-primary-500/20" disabled={loading}>
              {loading ? "Signing in..." : "Sign In"}
            </Button>
          </form>

          {/* TEMPLATE: Optional — demo credentials hint, OAuth buttons, forgot-password link */}
        </motion.div>
      </motion.div>
    </div>
  );
}
```

> **Rules**: Always use `signIn("credentials", { redirect: false })` — never redirect on the server side for login. Always call `router.refresh()` after successful login to invalidate RSC cache. The `gradient-mesh` + `glass-strong` + `glow-primary` stack creates the standard glassmorphism login card.

---

## Section 9: Design System

### 9.1 Token Architecture (VERBATIM structure, placeholder values)

`src/app/globals.css` -- This is the backbone of the design system. Every color, surface, and text style is defined as a CSS custom property.

```css
/* <!-- VERBATIM --> */
@import "tailwindcss";

/* Enable class-based dark mode for Tailwind v4 (next-themes adds .dark class) */
@custom-variant dark (&:where(.dark, .dark *));

/* --- Palette Source ---
   Primary:   {{PRIMARY_HEX}}
   Secondary: {{SECONDARY_HEX}}
   Accent:    {{ACCENT_HEX}}
   Success:   {{SUCCESS_HEX}}
   Error:     {{ERROR_HEX}}
*/

:root {
  /* Primary scale */
  --primary-50:  {{VALUE}};
  --primary-100: {{VALUE}};
  --primary-200: {{VALUE}};
  --primary-300: {{VALUE}};
  --primary-400: {{VALUE}};
  --primary-500: {{VALUE}};  /* Base */
  --primary-600: {{VALUE}};
  --primary-700: {{VALUE}};
  --primary-800: {{VALUE}};
  --primary-900: {{VALUE}};
  --primary-950: {{VALUE}};

  /* Secondary scale */
  --secondary-50:  {{VALUE}};
  --secondary-100: {{VALUE}};
  --secondary-200: {{VALUE}};
  --secondary-300: {{VALUE}};
  --secondary-400: {{VALUE}};
  --secondary-500: {{VALUE}};
  --secondary-600: {{VALUE}};
  --secondary-700: {{VALUE}};
  --secondary-800: {{VALUE}};
  --secondary-900: {{VALUE}};
  --secondary-950: {{VALUE}};

  /* Accent scale */
  --accent-50:  {{VALUE}};
  --accent-100: {{VALUE}};
  --accent-200: {{VALUE}};
  --accent-300: {{VALUE}};
  --accent-400: {{VALUE}};
  --accent-500: {{VALUE}};
  --accent-600: {{VALUE}};
  --accent-700: {{VALUE}};
  --accent-800: {{VALUE}};
  --accent-900: {{VALUE}};
  --accent-950: {{VALUE}};

  /* Neutrals */
  --neutral-50:  {{VALUE}};
  --neutral-100: {{VALUE}};
  --neutral-200: {{VALUE}};
  --neutral-300: {{VALUE}};
  --neutral-400: {{VALUE}};
  --neutral-500: {{VALUE}};
  --neutral-600: {{VALUE}};
  --neutral-700: {{VALUE}};
  --neutral-800: {{VALUE}};
  --neutral-900: {{VALUE}};
  --neutral-950: {{VALUE}};

  /* Semantic */
  --success: {{SUCCESS_HEX}};
  --warning: {{WARNING_HEX}};
  --error:   {{ERROR_HEX}};
  --info:    {{INFO_HEX}};

  /* Surfaces */
  --background:           {{VALUE}};
  --foreground:           {{VALUE}};
  --surface:              {{VALUE}};
  --surface-elevated:     {{VALUE}};
  --surface-glass:        rgba(255, 255, 255, 0.72);
  --surface-glass-strong: rgba(255, 255, 255, 0.92);
  --surface-glass-border: rgba(0, 0, 0, 0.08);
  --surface-overlay:      rgba(0, 0, 0, 0.5);

  /* Text */
  --text-primary:   {{VALUE}};
  --text-secondary: {{VALUE}};
  --text-tertiary:  {{VALUE}};
  --text-inverse:   {{VALUE}};

  /* Borders */
  --border:        {{VALUE}};
  --border-strong: {{VALUE}};
  --ring:          {{VALUE}};

  /* Sidebar */
  --sidebar-bg:     {{VALUE}};
  --sidebar-text:   {{VALUE}};
  --sidebar-hover:  rgba(255, 255, 255, 0.08);
  --sidebar-active: rgba(255, 255, 255, 0.15);
}

/* --- Dark Mode --- */
.dark {
  /* TEMPLATE: Invert/adjust all scales for dark mode */
  /* Primary -- lighter tints for readability on dark backgrounds */
  --primary-50:  {{DARK_VALUE}};
  /* ... full scale ... */
  --primary-900: {{DARK_VALUE}};

  /* Surfaces */
  --background:           {{DARK_VALUE}};
  --foreground:           {{DARK_VALUE}};
  --surface:              {{DARK_VALUE}};
  --surface-elevated:     {{DARK_VALUE}};
  --surface-glass:        rgba(14, 20, 36, 0.78);
  --surface-glass-strong: rgba(10, 15, 28, 0.90);
  --surface-glass-border: rgba(255, 255, 255, 0.08);
  --surface-overlay:      rgba(0, 0, 0, 0.7);

  /* Text */
  --text-primary:   {{DARK_VALUE}};
  --text-secondary: {{DARK_VALUE}};
  --text-tertiary:  {{DARK_VALUE}};
  --text-inverse:   {{DARK_VALUE}};

  /* Borders */
  --border:        {{DARK_VALUE}};
  --border-strong: {{DARK_VALUE}};
  --ring:          {{DARK_VALUE}};
}
```

### 9.2 Tailwind @theme inline (VERBATIM)

This maps CSS variables to Tailwind utility classes. Place after the `:root` and `.dark` blocks in globals.css:

```css
/* <!-- VERBATIM --> */
@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-surface: var(--surface);
  --color-surface-elevated: var(--surface-elevated);
  --color-surface-glass: var(--surface-glass);
  --color-surface-overlay: var(--surface-overlay);

  --color-primary-50: var(--primary-50);
  --color-primary-100: var(--primary-100);
  --color-primary-200: var(--primary-200);
  --color-primary-300: var(--primary-300);
  --color-primary-400: var(--primary-400);
  --color-primary-500: var(--primary-500);
  --color-primary-600: var(--primary-600);
  --color-primary-700: var(--primary-700);
  --color-primary-800: var(--primary-800);
  --color-primary-900: var(--primary-900);
  --color-primary-950: var(--primary-950);

  --color-secondary-50: var(--secondary-50);
  --color-secondary-100: var(--secondary-100);
  --color-secondary-200: var(--secondary-200);
  --color-secondary-300: var(--secondary-300);
  --color-secondary-400: var(--secondary-400);
  --color-secondary-500: var(--secondary-500);
  --color-secondary-600: var(--secondary-600);
  --color-secondary-700: var(--secondary-700);
  --color-secondary-800: var(--secondary-800);
  --color-secondary-900: var(--secondary-900);
  --color-secondary-950: var(--secondary-950);

  --color-accent-50: var(--accent-50);
  --color-accent-100: var(--accent-100);
  --color-accent-200: var(--accent-200);
  --color-accent-300: var(--accent-300);
  --color-accent-400: var(--accent-400);
  --color-accent-500: var(--accent-500);
  --color-accent-600: var(--accent-600);
  --color-accent-700: var(--accent-700);
  --color-accent-800: var(--accent-800);
  --color-accent-900: var(--accent-900);
  --color-accent-950: var(--accent-950);

  --color-neutral-50: var(--neutral-50);
  --color-neutral-100: var(--neutral-100);
  --color-neutral-200: var(--neutral-200);
  --color-neutral-300: var(--neutral-300);
  --color-neutral-400: var(--neutral-400);
  --color-neutral-500: var(--neutral-500);
  --color-neutral-600: var(--neutral-600);
  --color-neutral-700: var(--neutral-700);
  --color-neutral-800: var(--neutral-800);
  --color-neutral-900: var(--neutral-900);

  --color-text-primary: var(--text-primary);
  --color-text-secondary: var(--text-secondary);
  --color-text-tertiary: var(--text-tertiary);
  --color-text-inverse: var(--text-inverse);

  --color-border: var(--border);
  --color-border-strong: var(--border-strong);
  --color-ring: var(--ring);

  --color-success: var(--success);
  --color-warning: var(--warning);
  --color-error: var(--error);
  --color-info: var(--info);

  --font-sans: var(--font-jakarta);
  --font-serif: var(--font-lora);
}
```

### 9.3 Base Styles (VERBATIM)

```css
/* <!-- VERBATIM --> */
body {
  background: var(--background);
  color: var(--foreground);
  font-family: var(--font-jakarta), system-ui, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}
```

### 9.4 Glassmorphism Utilities (VERBATIM)

```css
/* <!-- VERBATIM --> */
.glass {
  background: var(--surface-glass);
  -webkit-backdrop-filter: blur(16px) saturate(1.8);
  border: 1px solid var(--surface-glass-border);
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.06), 0 1px 3px rgba(0, 0, 0, 0.04);
}

.glass-subtle {
  background: var(--surface-glass);
  -webkit-backdrop-filter: blur(8px) saturate(1.4);
  border: 1px solid var(--surface-glass-border);
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04), 0 1px 2px rgba(0, 0, 0, 0.03);
}

.glass-strong {
  background: var(--surface-glass-strong);
  -webkit-backdrop-filter: blur(40px) saturate(1.8);
  border: 1px solid var(--surface-glass-border);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.06), 0 4px 12px rgba(0, 0, 0, 0.04);
}

@supports (backdrop-filter: blur(1px)) {
  .glass { backdrop-filter: blur(16px) saturate(1.8); }
  .glass-subtle { backdrop-filter: blur(8px) saturate(1.4); }
  .glass-strong { backdrop-filter: blur(40px) saturate(1.8); }
}

.dark .glass {
  background: rgba(20, 28, 46, 0.75);
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.06);
}

.dark .glass-strong {
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.06);
}
```

### 9.5 Utility CSS (VERBATIM)

```css
/* <!-- VERBATIM --> */

/* --- Glow Effects --- */
.glow-primary {
  box-shadow: 0 0 20px color-mix(in srgb, var(--primary-500) 15%, transparent),
              0 0 60px color-mix(in srgb, var(--primary-500) 5%, transparent);
}

/* --- Card Hover Glow --- */
.hover-glow {
  transition: box-shadow 0.3s ease, transform 0.3s ease, border-color 0.3s ease;
}
.hover-glow:hover {
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.12), 0 0 0 1px rgba(0, 0, 0, 0.08);
  border-color: var(--border-strong);
}

/* --- Gradient Text --- */
.text-gradient {
  background: linear-gradient(135deg, var(--primary-500), var(--secondary-500), var(--accent-500));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

/* --- Custom Scrollbar --- */
::-webkit-scrollbar { width: 6px; height: 6px; }
::-webkit-scrollbar-track { background: transparent; }
::-webkit-scrollbar-thumb { background: var(--neutral-300); border-radius: 3px; }
.dark ::-webkit-scrollbar-thumb { background: var(--neutral-600); }
* { scrollbar-width: thin; scrollbar-color: var(--neutral-300) transparent; }
.dark * { scrollbar-color: var(--neutral-600) transparent; }

/* --- Selection --- */
::selection { background: var(--primary-500); color: white; }

/* --- Focus Ring --- */
.focus-ring { outline: none; }
.focus-ring:focus-visible { outline: 2px solid var(--ring); outline-offset: 2px; }

/* --- Gradient Mesh Background --- */
.gradient-mesh {
  background:
    radial-gradient(at 20% 20%, var(--primary-200) 0%, transparent 50%),
    radial-gradient(at 80% 80%, var(--accent-200) 0%, transparent 50%),
    radial-gradient(at 60% 30%, var(--secondary-200) 0%, transparent 40%);
}
.dark .gradient-mesh {
  background:
    radial-gradient(at 20% 20%, color-mix(in srgb, var(--primary-500) 20%, transparent) 0%, transparent 50%),
    radial-gradient(at 80% 80%, color-mix(in srgb, var(--accent-500) 10%, transparent) 0%, transparent 50%);
}

/* --- Sidebar Gradient --- */
.sidebar-gradient {
  background: linear-gradient(180deg, var(--sidebar-bg) 0%, color-mix(in srgb, var(--sidebar-bg) 90%, black) 100%);
}

/* --- Fluid Typography --- */
.heading-display {
  font-size: clamp(3rem, 5vw + 1rem, 5.5rem);
  line-height: 1.02;
  letter-spacing: -0.03em;
  font-weight: 800;
}

/* --- Reduced Motion --- */
@media (prefers-reduced-motion: reduce) {
  .pulse-dot::after { animation: none; }
}
```

### 9.6 Font Loading Rules

- Always use `next/font/google` -- never load fonts via `<link>` tags.
- Set `display: "swap"` for all fonts.
- Assign CSS variables: `variable: "--font-jakarta"`.
- Reference in `@theme inline`: `--font-sans: var(--font-jakarta);`.
- Body font and serif accent font are the two standard choices.

### 9.7 Dark Mode Rules

- Use `next-themes` with `attribute="class"` and `defaultTheme="system"`.
- Always add `suppressHydrationWarning` to `<html>` tag.
- Always add `disableTransitionOnChange` to prevent flash on theme switch.
- All dark mode styles use `.dark` prefix in CSS or `dark:` prefix in Tailwind.

### 9.8 Visual Identity Research Rulebook

> **[PLACEHOLDER]** -- The user will provide a reference project for generating a comprehensive visual identity research rulebook. This section will contain:
> - Brand color research methodology
> - Color scale generation rules (50-950)
> - Dark mode palette inversion strategy
> - Typography pairing research
> - Spacing and sizing system
> - Component visual language (border radius, shadows, gradients)

---

## Section 10: Animations & Motion

### 10.1 Motion Presets (VERBATIM)

`src/lib/motion.ts`:
```ts
// <!-- VERBATIM -->
import type { Variants } from "framer-motion";

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.5 } },
};

export const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};

export const fadeInDown: Variants = {
  hidden: { opacity: 0, y: -20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
};

export const fadeInLeft: Variants = {
  hidden: { opacity: 0, x: -24 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
};

export const fadeInRight: Variants = {
  hidden: { opacity: 0, x: 24 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
};

export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.92 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] } },
};

export const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.06, delayChildren: 0.1 },
  },
};

export const staggerItem: Variants = {
  hidden: { opacity: 0, y: 20, scale: 0.97 },
  visible: {
    opacity: 1, y: 0, scale: 1,
    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
  },
};

export const slideInFromLeft: Variants = {
  hidden: { x: "-100%", opacity: 0 },
  visible: { x: 0, opacity: 1, transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] } },
  exit: { x: "-100%", opacity: 0, transition: { duration: 0.2 } },
};

export const pageTransition: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] } },
  exit: { opacity: 0, y: -8, transition: { duration: 0.2 } },
};

export const cardHover: Variants = {
  rest: { scale: 1, y: 0 },
  hover: { scale: 1.02, y: -4, transition: { duration: 0.25, ease: [0.22, 1, 0.36, 1] } },
};

export const floatIn: Variants = {
  hidden: { opacity: 0, y: 30, scale: 0.95 },
  visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};

export const popIn: Variants = {
  hidden: { opacity: 0, scale: 0.5 },
  visible: { opacity: 1, scale: 1, transition: { type: "spring", stiffness: 400, damping: 15 } },
};

// Spring configs
export const springBounce = { type: "spring" as const, stiffness: 300, damping: 20 };
export const springSmooth = { type: "spring" as const, stiffness: 200, damping: 25 };
export const springGentle = { type: "spring" as const, stiffness: 120, damping: 20 };

// Hover scale for interactive elements
export const hoverScale = {
  whileHover: { scale: 1.03 },
  whileTap: { scale: 0.98 },
  transition: { type: "spring" as const, stiffness: 400, damping: 17 },
};

export const counterSpring = { type: "spring" as const, stiffness: 100, damping: 20 };

export const revealUp: Variants = {
  hidden: { opacity: 0, y: 48 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } },
};

export const countUp: Variants = {
  hidden: { opacity: 0, y: 16, scale: 0.9 },
  visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.5, ease: [0.34, 1.56, 0.64, 1] } },
};
```

### 10.2 Usage Rules

- **Import presets** -- never write inline variants: `import { fadeInUp, staggerContainer } from "@/lib/motion"`.
- **Page entrance**: Use `fadeInUp` or `pageTransition` on the page wrapper.
- **Lists**: Wrap in `staggerContainer`, each item gets `staggerItem`.
- **Cards**: Use `cardHover` with `whileHover="hover"` and `initial="rest"`.
- **Vary hover effects**: Don't apply the same hover to every card. Mix 2–3 styles across card types (e.g., lift+shadow on service cards, scale+glow on stat cards, border-reveal on testimonials).
- **Exits**: Wrap in `<AnimatePresence>` for exit animations.
- **Spring configs**: Use named configs (`springBounce`, `springSmooth`, `springGentle`) instead of inline spring objects.
- **Reduced motion**: Framer Motion automatically respects `prefers-reduced-motion`.

Example usage:
```tsx
// <!-- TEMPLATE -->
<motion.div variants={staggerContainer} initial="hidden" animate="visible">
  {items.map((item) => (
    <motion.div key={item.id} variants={staggerItem}>
      <Card>{item.name}</Card>
    </motion.div>
  ))}
</motion.div>
```

### 10.3 Animated Counter (TEMPLATE)

A count-up component for stat cards — triggers when scrolled into view:

```tsx
// <!-- TEMPLATE -->
"use client";

import { useState, useRef, useEffect } from "react";
import { useInView } from "framer-motion";

export function AnimatedCounter({ target, suffix = "" }: { target: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (!isInView) return;
    const duration = 2000;
    const start = Date.now();
    const step = () => {
      const elapsed = Date.now() - start;
      const progress = Math.min(elapsed / duration, 1);
      setCount(Math.floor(progress * target));
      if (progress < 1) requestAnimationFrame(step);
    };
    step();
  }, [isInView, target]);

  return <span ref={ref}>{count}{suffix}</span>;
}
```

Usage:
```tsx
<AnimatedCounter target={500} suffix="+" />  // "500+"
<AnimatedCounter target={99} suffix="%" />   // "99%"
```

---

## Section 11: Deployment

### 11.1 PM2 Config

<!-- VERBATIM -->
`ecosystem.config.js`:
```js
module.exports = {
  apps: [
    {
      name: "{{APP_SLUG}}",
      script: ".next/standalone/server.js",
      env: {
        PORT: 3000,
        HOSTNAME: "0.0.0.0",
        NODE_ENV: "production",
      },
      exec_mode: "fork",
      instances: 1,
      max_memory_restart: "512M",
      error_file: "logs/pm2-error.log",
      out_file: "logs/pm2-out.log",
      merge_logs: true,
      log_date_format: "YYYY-MM-DD HH:mm:ss Z",
    },
  ],
};
```

### 11.2 Nginx Config

<!-- VERBATIM -->
`nginx.conf`:
```nginx
server {
    listen 80;
    server_name {{DOMAIN}};

    # Redirect to HTTPS (uncomment after certbot setup)
    # return 301 https://$host$request_uri;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        proxy_read_timeout 86400;
    }

    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_proxied any;
    gzip_comp_level 6;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript image/svg+xml;

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;

    # Request size limit
    client_max_body_size 10M;
}

# --- SSL server block (uncomment after running certbot) ---
# server {
#     listen 443 ssl http2;
#     server_name {{DOMAIN}};
#
#     ssl_certificate /etc/letsencrypt/live/{{DOMAIN}}/fullchain.pem;
#     ssl_certificate_key /etc/letsencrypt/live/{{DOMAIN}}/privkey.pem;
#     include /etc/letsencrypt/options-ssl-nginx.conf;
#     ssl_dhparam /etc/letsencrypt/ssl-dhparams.pem;
#
#     location / {
#         proxy_pass http://127.0.0.1:3000;
#         proxy_http_version 1.1;
#         proxy_set_header Upgrade $http_upgrade;
#         proxy_set_header Connection "upgrade";
#         proxy_set_header Host $host;
#         proxy_set_header X-Real-IP $remote_addr;
#         proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
#         proxy_set_header X-Forwarded-Proto $scheme;
#         proxy_cache_bypass $http_upgrade;
#         proxy_read_timeout 86400;
#     }
#
#     gzip on;
#     gzip_vary on;
#     gzip_proxied any;
#     gzip_comp_level 6;
#     gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript image/svg+xml;
#
#     add_header X-Frame-Options "SAMEORIGIN" always;
#     add_header X-Content-Type-Options "nosniff" always;
#     add_header Referrer-Policy "strict-origin-when-cross-origin" always;
#     add_header Strict-Transport-Security "max-age=63072000; includeSubDomains; preload" always;
#
#     client_max_body_size 10M;
# }
```

### 11.3 EC2 Setup Script

<!-- VERBATIM -->
`scripts/setup-ec2.sh`:
```bash
#!/usr/bin/env bash
# One-time EC2 setup (Ubuntu 24.04 LTS)
# Usage: ssh ubuntu@<EC2_IP> then run this script

set -euo pipefail

RED='\033[0;31m'; GREEN='\033[0;32m'; YELLOW='\033[1;33m'; BLUE='\033[0;34m'; NC='\033[0m'
log()  { echo -e "${GREEN}[✓]${NC} $1"; }
info() { echo -e "${BLUE}[i]${NC} $1"; }
warn() { echo -e "${YELLOW}[!]${NC} $1"; }
err()  { echo -e "${RED}[✗]${NC} $1"; exit 1; }

APP_DIR="${APP_DIR:-$(cd "$(dirname "$0")/.." && pwd)}"
REPO_URL="${REPO_URL:-}"

echo ""; echo "========================================="; echo "  {{APP_NAME}} — EC2 Setup"; echo "========================================="; echo ""

# 1. System packages
info "Updating system packages..."
sudo apt-get update -qq
sudo apt-get upgrade -y -qq
sudo apt-get install -y -qq curl git nginx certbot python3-certbot-nginx
log "System packages installed"

# 2. Node.js LTS via NodeSource
if ! command -v node &>/dev/null || [[ "$(node -v)" != v22* ]]; then
    info "Installing Node.js 22 LTS..."
    curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
    sudo apt-get install -y -qq nodejs
fi
log "Node.js $(node -v) installed"

# 3. PM2
if ! command -v pm2 &>/dev/null; then
    info "Installing PM2 globally..."
    sudo npm install -g pm2
    pm2 startup systemd -u ubuntu --hp /home/ubuntu | tail -1 | sudo bash || true
fi
log "PM2 $(pm2 -v) installed"

# 4. Clone or update repo
if [ ! -d "$APP_DIR" ]; then
    if [ -z "$REPO_URL" ]; then
        err "REPO_URL not set and $APP_DIR does not exist."
    fi
    info "Cloning repository..."
    git clone "$REPO_URL" "$APP_DIR"
else
    info "Repository already exists at $APP_DIR"
fi
cd "$APP_DIR"
log "Working directory: $APP_DIR"

# 5. Create .env template
if [ ! -f .env ]; then
    info "Creating .env template..."
    cat > .env <<'ENVEOF'
DATABASE_URL="postgresql://user:pass@ep-xxx.us-east-2.aws.neon.tech/neondb?sslmode=require"
NEXTAUTH_SECRET="CHANGE_ME_run_openssl_rand_-base64_32"
NEXTAUTH_URL="http://YOUR_EC2_PUBLIC_IP"
ENVEOF
    warn ".env template created — edit it with real values!"
else
    log ".env file already exists"
fi

# 6. Install & build
info "Installing npm dependencies..."
npm ci --prefer-offline
log "Dependencies installed"

info "Generating Prisma client..."
npx prisma generate
log "Prisma client generated"

info "Pushing database schema..."
npx prisma db push || warn "DB push failed — check DATABASE_URL in .env"

info "Building Next.js (standalone)..."
npm run build
log "Build complete"

# 7. Copy static assets
info "Copying static assets into standalone..."
cp -r public .next/standalone/public
cp -r .next/static .next/standalone/.next/static
log "Static assets copied"

# 8. Logs directory
mkdir -p logs
log "Logs directory created"

# 9. Nginx
info "Configuring Nginx..."
sudo cp nginx.conf /etc/nginx/sites-available/{{APP_SLUG}}
sudo ln -sf /etc/nginx/sites-available/{{APP_SLUG}} /etc/nginx/sites-enabled/{{APP_SLUG}}
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx
log "Nginx configured and reloaded"

# 10. Start PM2
info "Starting application with PM2..."
pm2 start ecosystem.config.js
pm2 save
log "Application started"

# 11. Health check
info "Waiting for app to start..."
sleep 3
if curl -sf http://localhost:3000/api/health > /dev/null 2>&1; then
    log "Health check passed!"
else
    warn "Health check failed — check logs: pm2 logs {{APP_SLUG}}"
fi

echo ""
echo "========================================="; echo "  Setup Complete!"; echo "========================================="
echo ""
echo "Next steps:"
echo "  1. Edit .env: nano $APP_DIR/.env"
echo "  2. Restart: pm2 reload {{APP_SLUG}}"
echo "  3. SSL: sudo certbot --nginx -d {{DOMAIN}}"
echo "  4. Deploy updates: ./deploy.sh --skip-migrate"
echo ""
```

### 11.4 Deploy Script

<!-- VERBATIM -->
`deploy.sh`:
```bash
#!/usr/bin/env bash
# Deploy from LOCAL machine to EC2 via SSH.
#
# Usage:
#   ./deploy.sh                    # Full deploy
#   ./deploy.sh --skip-build       # Skip rebuild
#   ./deploy.sh --skip-migrate     # Skip db push (RECOMMENDED for most deploys)
#   ./deploy.sh --rollback         # Rollback to previous build
#
# Configuration (env vars):
#   EC2_HOST   — EC2 public IP or hostname (required)
#   EC2_KEY    — Path to SSH private key (default: ~/.ssh/id_rsa)
#   EC2_USER   — SSH user (default: ubuntu)
#   BRANCH     — Git branch (default: main)

set -euo pipefail

EC2_HOST="${EC2_HOST:?'EC2_HOST is required.'}"
EC2_KEY="${EC2_KEY:-$HOME/.ssh/id_rsa}"
EC2_USER="${EC2_USER:-ubuntu}"
BRANCH="${BRANCH:-main}"
APP_DIR="/home/${EC2_USER}/{{APP_SLUG}}"

SKIP_BUILD=false; SKIP_MIGRATE=false; ROLLBACK=false

for arg in "$@"; do
    case "$arg" in
        --skip-build)   SKIP_BUILD=true ;;
        --skip-migrate) SKIP_MIGRATE=true ;;
        --rollback)     ROLLBACK=true ;;
        --help|-h) echo "Usage: ./deploy.sh [--skip-build] [--skip-migrate] [--rollback]"; exit 0 ;;
        *) echo "Unknown flag: $arg"; exit 1 ;;
    esac
done

RED='\033[0;31m'; GREEN='\033[0;32m'; YELLOW='\033[1;33m'; BLUE='\033[0;34m'; BOLD='\033[1m'; NC='\033[0m'
log()  { echo -e "${GREEN}[✓]${NC} $1"; }
info() { echo -e "${BLUE}[→]${NC} $1"; }
warn() { echo -e "${YELLOW}[!]${NC} $1"; }
err()  { echo -e "${RED}[✗]${NC} $1"; exit 1; }

DEPLOY_START=$(date +%s)
step_start() { STEP_START=$(date +%s); info "$1"; }
step_done()  { local elapsed=$(( $(date +%s) - STEP_START )); log "$1 ${BLUE}(${elapsed}s)${NC}"; }

ssh_cmd() {
    ssh -o StrictHostKeyChecking=no -o ConnectTimeout=10 -i "$EC2_KEY" "${EC2_USER}@${EC2_HOST}" "$1"
}

echo ""
echo -e "${BOLD}=========================================${NC}"
echo -e "${BOLD}  {{APP_NAME}} — Deploy${NC}"
echo -e "${BOLD}=========================================${NC}"
echo -e "  Host:   ${BOLD}${EC2_USER}@${EC2_HOST}${NC}"
echo -e "  Branch: ${BOLD}${BRANCH}${NC}"
echo ""

[ ! -f "$EC2_KEY" ] && err "SSH key not found: $EC2_KEY"

step_start "Testing SSH connection..."
ssh_cmd "echo ok" > /dev/null 2>&1 || err "Cannot connect to ${EC2_USER}@${EC2_HOST}"
step_done "SSH connection OK"

# Rollback
if [ "$ROLLBACK" = true ]; then
    warn "Rolling back to previous build..."
    ssh_cmd "cd ${APP_DIR} && [ -d .next.backup ] || exit 1 && rm -rf .next && mv .next.backup .next && source .env 2>/dev/null || true && pm2 reload ecosystem.config.js && sleep 3 && curl -sf http://localhost:3000/api/health || echo 'WARNING: Health check failed'"
    log "Rollback complete"; exit 0
fi

# Git pull
step_start "Pulling latest code (branch: ${BRANCH})..."
ssh_cmd "cd ${APP_DIR} && git fetch origin && git checkout ${BRANCH} && git pull origin ${BRANCH}"
step_done "Code updated"

# Dependencies
step_start "Installing dependencies..."
ssh_cmd "cd ${APP_DIR} && npm ci --prefer-offline"
step_done "Dependencies installed"

# Prisma
step_start "Generating Prisma client..."
ssh_cmd "cd ${APP_DIR} && npx prisma generate"
step_done "Prisma client generated"

# DB push
if [ "$SKIP_MIGRATE" = false ]; then
    step_start "Pushing database schema..."
    ssh_cmd "cd ${APP_DIR} && source .env 2>/dev/null && npx prisma db push"
    step_done "Schema pushed"
else
    warn "Skipping db push (--skip-migrate)"
fi

# Build
if [ "$SKIP_BUILD" = false ]; then
    step_start "Building Next.js (standalone)..."
    ssh_cmd "cd ${APP_DIR} && [ -d .next ] && rm -rf .next.backup && cp -a .next .next.backup || true"
    info "Previous build backed up"
    ssh_cmd "cd ${APP_DIR} && source .env 2>/dev/null && npm run build"
    step_done "Build complete"

    step_start "Copying static assets into standalone..."
    ssh_cmd "cd ${APP_DIR} && cp -r public .next/standalone/public && cp -r .next/static .next/standalone/.next/static"
    step_done "Static assets copied"
else
    warn "Skipping build (--skip-build)"
fi

# Restart
step_start "Reloading application..."
ssh_cmd "cd ${APP_DIR} && source .env 2>/dev/null || true && pm2 reload ecosystem.config.js"
step_done "Application reloaded"

# Health check
step_start "Running health check..."
sleep 3
HEALTH=$(ssh_cmd "curl -sf http://localhost:3000/api/health" 2>/dev/null || echo "FAIL")
if echo "$HEALTH" | grep -q '"status":"ok"'; then
    step_done "Health check passed"
else
    warn "Health check failed — response: ${HEALTH}"
    warn "Check logs: ssh ${EC2_USER}@${EC2_HOST} 'pm2 logs {{APP_SLUG}} --lines 50'"
fi

# Nginx reload
step_start "Reloading Nginx..."
ssh_cmd "sudo nginx -t && sudo systemctl reload nginx"
step_done "Nginx reloaded"

DEPLOY_ELAPSED=$(( $(date +%s) - DEPLOY_START ))
echo ""
echo -e "${GREEN}=========================================${NC}"
echo -e "${GREEN}  Deploy complete! (${DEPLOY_ELAPSED}s)${NC}"
echo -e "${GREEN}=========================================${NC}"
echo -e "  URL: http://${EC2_HOST}"
echo -e "  Rollback: ${BOLD}./deploy.sh --rollback${NC}"
echo ""
```

### 11.5 SSL Setup

After DNS is pointed to the EC2 instance:

```bash
sudo certbot --nginx -d {{DOMAIN}}
```

Then:

1. Uncomment the SSL server block in `nginx.conf`
2. Uncomment `return 301 https://...` in the HTTP block
3. Update `NEXTAUTH_URL` in `.env` to `https://{{DOMAIN}}`
4. Reload: `pm2 reload ecosystem.config.js && sudo systemctl reload nginx`

### 11.6 Deploy Must Verify Health

Every deploy script must:

1. Hit `/api/health` after PM2 reload
2. Verify response contains `"status":"ok"`
3. Print a warning (not error) if health check fails -- the app may need a few seconds to start

---

## Section 12: CLAUDE.md Template

### 12.1 Per-Project Claude Code Instructions

<!-- TEMPLATE -->
Create `.claude/CLAUDE.md` in the project root:

```markdown
# {{APP_NAME}}

## Project Overview
{{APP_DESCRIPTION}}

## Tech Stack
- Next.js (App Router) + TypeScript + Tailwind CSS 4
- Prisma + PostgreSQL (Neon)
- NextAuth.js v5 (Credentials)
- Framer Motion, react-hook-form + Zod

## Key Rules
- Read `docs/web-app-factory.md` for all conventions
- `prisma db push` only — never migrate
- Server components fetch, client components render
- All colors via CSS variables — never arbitrary hex
- `auth.config.ts` is edge-safe — never import `auth.ts` in middleware
- Import PrismaClient from `@/generated/prisma/client`

## Database
- Provider: Neon Postgres
- Admin: admin@{{APP_SLUG}}.com / changeme123

## Deployment
- Target: EC2 + PM2 + Nginx
- Command: `EC2_HOST=<ip> EC2_KEY=<path> ./deploy.sh --skip-migrate`
- Always use `--skip-migrate` unless schema changed

## Colors
- Primary: {{PRIMARY_HEX}}
- Secondary: {{SECONDARY_HEX}}
- Accent: {{ACCENT_HEX}}

## Fonts
- Body: {{BODY_FONT}} (via next/font/google, var: --font-jakarta)
- Serif: {{SERIF_FONT}} (via next/font/google, var: --font-lora)
```

---

## Section 13: SOPs

### 13.1 Dev Workflow

1. Start dev server: `npm run dev`
2. Edit code -- pages, components, API routes
3. If schema changed: `npx prisma db push && npx prisma generate`, then restart dev
4. Test both light and dark themes
5. Commit and push

### 13.2 Add a New Entity (Step-by-Step)

This is the complete checklist for adding a new CRUD entity (e.g., "Project"):

1. **Schema**: Add model to `prisma/schema.prisma` with all conventions (cuid, timestamps, indexes, onDelete)
2. **DB Push**: `npx prisma db push && npx prisma generate`
3. **API Routes**:
   - Create `src/app/api/{{entities}}/route.ts` (GET + POST)
   - Create `src/app/api/{{entities}}/[id]/route.ts` (GET + PUT + DELETE)
   - If admin-only: `src/app/api/admin/{{entities}}/route.ts`
4. **Server Page**: Create `src/app/(portal)/{{entities}}/page.tsx` -- fetch from Prisma, DTO transform, pass to client
5. **Client Page**: Create `src/app/(portal)/{{entities}}/{{entity}}-page-client.tsx` -- render list with stagger animation
6. **Admin CRUD** (if needed): Create `src/app/(portal)/admin/{{entities}}/page.tsx` with create/edit/delete forms
7. **Sidebar Nav**: Add entry to `navGroups` in `portal-sidebar.tsx`
8. **Middleware Matcher**: Add `/{{entities}}/:path*` to `config.matcher` in `middleware.ts`
9. **Auth Config**: Add `nextUrl.pathname.startsWith("/{{entities}}")` to the `isProtected` check in `auth.config.ts`

### 13.3 Deploy Workflow

```bash
# Commit and push
git add -A && git commit -m "description" && git push

# Deploy (always use --skip-migrate unless schema changed)
EC2_HOST=<ip> EC2_KEY=<path> ./deploy.sh --skip-migrate

# If schema changed, omit --skip-migrate:
EC2_HOST=<ip> EC2_KEY=<path> ./deploy.sh
```

### 13.4 Add OAuth Provider

<!-- TEMPLATE -->
1. Add provider to `auth.ts`:
```ts
import GitHub from "next-auth/providers/github";

// In providers array:
GitHub({
  clientId: process.env.GITHUB_CLIENT_ID!,
  clientSecret: process.env.GITHUB_CLIENT_SECRET!,
}),
```
2. Add env vars to `.env`:
```
GITHUB_CLIENT_ID="..."
GITHUB_CLIENT_SECRET="..."
```
3. Add "Sign in with GitHub" button on login page
4. Deploy

### 13.5 Debugging Checklist

| Symptom | Likely Cause | Fix |
|---------|-------------|-----|
| `PrismaClient is not a constructor` | Wrong import path | Import from `@/generated/prisma/client` |
| `Cannot find module '@/generated/prisma/client'` | Client not generated | Run `npx prisma generate` |
| Edge runtime error in middleware | Importing `auth.ts` in middleware | Import `auth.config.ts` instead |
| `NEXTAUTH_URL` mismatch | Wrong URL in .env | Set to actual domain/IP |
| Build fails with type errors in generated/ | tsconfig includes generated dir | Add `"src/generated"` to `exclude` |
| `params` is a Promise error | Missing `await` on params | Use `const { id } = await params` |
| Dark mode flash on load | Missing `suppressHydrationWarning` | Add to `<html>` tag |
| CSS variables not working in Tailwind | Missing `@theme inline` block | Add the full `@theme inline` section to globals.css |
| Health check fails after deploy | App not started yet | Wait 5s, check `pm2 logs` |
| Static assets 404 in production | Missing copy step | Copy `public/` and `.next/static/` into `.next/standalone/` |

### 13.6 What NOT to Do (Final Emphasis)

- **NEVER** use `prisma migrate dev` or `prisma migrate deploy` -- always `prisma db push`
- **NEVER** import `auth.ts` in middleware -- only `auth.config.ts`
- **NEVER** import PrismaClient from `@prisma/client` -- use `@/generated/prisma/client`
- **NEVER** pass raw Prisma models to client components -- serialize to DTOs
- **NEVER** use Pages Router patterns (getServerSideProps, getStaticProps)
- **NEVER** commit `.env` files or `src/generated/` directory
- **NEVER** use arbitrary hex colors in Tailwind -- use CSS variable tokens
- **NEVER** forget `output: "standalone"` in next.config.ts
- **NEVER** skip the health check endpoint -- deploy scripts depend on it
- **NEVER** use `export default` for API route handlers -- use named exports
