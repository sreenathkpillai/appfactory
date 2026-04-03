# Component Template Standard

This document defines the official structure for App Factory features. Follow it when building new features — human or AI author alike.

---

## 1. Feature Directory Structure

```
features/<feature-id>/
├── feature.json              # Feature manifest (metadata, dependencies, slots)
├── variants/
│   ├── variant.json          # Array of variant metadata objects
│   ├── <variant-id>.tsx      # One file per variant
│   └── ...
├── skins/
│   ├── skin.json             # Array of skin metadata objects
│   ├── <skin-id>.tsx         # One file per skin
│   └── ...
└── server/                   # Optional — only if feature needs server-side files
    ├── <name>.ts             # Static TypeScript files copied to target
    ├── <name>.fragment.ts    # Fragments merged into existing target files
    └── <name>.prisma         # Prisma model fragments merged into schema.prisma
```

**Naming rules:**
- `feature-id`: kebab-case, describes the feature (e.g., `auth-login`, `crud-model`)
- `variant-id`: kebab-case, describes the variant approach (e.g., `email-password-basic`, `social-oauth`)
- `skin-id`: kebab-case, describes the visual treatment (e.g., `glassmorphism`, `split-screen`)

---

## 2. feature.json Manifest

The manifest describes the feature, its dependencies, what it provides to the generated project, and the parameters it accepts.

```json
{
  "id": "feature-id",
  "name": "Human-Readable Feature Name",
  "version": "1.0.0",
  "description": "One-paragraph description of what this feature provides.",
  "useCases": [
    "Natural language phrases a developer might say when they want this feature",
    "I need a login page",
    "I want users to be able to sign in"
  ],
  "keywords": ["auth", "login", "jwt"],
  "category": "auth",
  "requires": ["core-nextjs", "design-system"],
  "enhances": [],
  "conflicts": ["auth-credentials"],
  "provides": {
    "files": [
      "src/lib/auth.ts",
      "src/app/(public)/login/page.tsx"
    ],
    "npmDependencies": {
      "next-auth": "^5.0.0"
    },
    "npmDevDependencies": {
      "@types/bcryptjs": "^2.4.0"
    },
    "prismaModels": ["User"],
    "apiRoutes": ["/api/auth/[...nextauth]"],
    "pages": ["/login"],
    "components": [],
    "navItems": []
  },
  "parameters": {
    "appSlug": {
      "type": "string",
      "description": "Used in generated seed email (admin@{appSlug}.com)",
      "required": true
    },
    "enableGoogle": {
      "type": "boolean",
      "description": "Enable Google OAuth provider",
      "required": false,
      "default": true
    }
  },
  "slots": {
    "prismaModels": "server/user.prisma",
    "middleware": "server/middleware.fragment.ts",
    "envVars": {
      "NEXTAUTH_SECRET": "Random secret for JWT signing"
    }
  },
  "hasVariants": true,
  "hasSkins": true,
  "serverDir": "server"
}
```

**Required fields:** `id`, `name`, `version`, `description`, `useCases`, `category`, `requires`, `provides`

**`category` values:** `auth`, `crud`, `ui`, `navigation`, `dashboard`, `infra`

**`slots`** declares merge points. The generation engine reads this to know which server files are fragments vs. static copies. If a feature has no server directory, omit `slots` and `serverDir`.

---

## 3. Variant Files (.tsx)

Variants implement the functional behavior of a feature. They render the interactive UI and handle user events.

### Required structure

```tsx
"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

/**
 * <Variant Name>
 *
 * One-line description of this variant's approach.
 * Uses Tailwind semantic tokens — no hardcoded colors.
 *
 * Required wiring:
 * - List server-side requirements (NextAuth providers, Prisma models, etc.)
 */
export default function MyFeatureVariant() {
  // State, handlers, and render
  return (
    <div data-testid="my-feature">
      {/* ... */}
    </div>
  );
}
```

### Rules

**Directive:** Every variant file must begin with `"use client";` on line 1.

**Exports:** One default export per file. No named exports. The export name is PascalCase derived from the variant id (e.g., `email-password-basic` → `EmailPasswordBasicLogin`).

**Props:** Variants receive no props by default — they are self-contained. If a variant must accept config (e.g., toggling providers), add an optional typed props interface:

```tsx
interface MyVariantProps {
  redirectTo?: string;
}

export default function MyVariant({ redirectTo = "/dashboard" }: MyVariantProps) {
```

**Import restrictions:**
- Use `@/` alias for all internal project imports — no relative paths
- Allowed external deps: React, Next.js router/navigation, next-auth client, any dep listed in `variant.json dependencies`
- No direct `prisma` imports — variants are client components and must never touch the database
- No `next/headers`, `next/cookies`, or any server-only module

**Tailwind tokens — required patterns:**

| Purpose | Token |
|---|---|
| Primary action buttons | `bg-primary-500 hover:bg-primary-600` |
| Surface/card background | `bg-surface` |
| Hover surface | `bg-surface-hover` |
| Primary text | `text-text-primary` |
| Secondary/muted text | `text-text-secondary`, `text-text-muted` |
| Borders | `border-border` |
| Error states | `bg-error/10 border-error/20 text-error` |
| Focus rings | `focus:ring-2 focus:ring-primary-500/50` |

No hardcoded hex values (`#3b82f6`), RGB, or HSL literals. All colors must reference defined tokens.

**data-testid contract:** Every key interactive element and structural region must have a `data-testid` attribute. The generation engine validates these against the values declared in `variant.json`. Minimum required testids:

```tsx
<div data-testid="<feature-id>-container">        // outermost wrapper
  <form data-testid="<feature-id>-form">           // if feature has a form
    <input data-testid="<feature-id>-email-input"> // per-field testids
    <button data-testid="<feature-id>-submit">     // primary CTA
  </form>
  <div data-testid="<feature-id>-error">           // error display region
</div>
```

---

## 4. Variant Metadata (variant.json)

`variants/variant.json` is an array — one entry per variant file in the directory.

```json
[
  {
    "id": "email-password-basic",
    "file": "email-password-basic.tsx",
    "description": "Simple email and password login form with NextAuth credentials provider. Clean, focused interface with error handling and loading states.",
    "whenToUse": "When only email/password authentication is needed. Best for internal tools, admin panels, or apps where social login adds unnecessary complexity.",
    "capabilities": [
      "email-password-signin",
      "error-display",
      "loading-state",
      "form-validation"
    ],
    "complexity": "low",
    "dependencies": ["next-auth", "bcryptjs"],
    "testIds": [
      "auth-login-container",
      "auth-login-form",
      "auth-login-email-input",
      "auth-login-password-input",
      "auth-login-submit",
      "auth-login-error"
    ]
  }
]
```

**Field reference:**

| Field | Type | Required | Description |
|---|---|---|---|
| `id` | string | yes | Matches the filename without `.tsx` |
| `file` | string | yes | Filename including extension |
| `description` | string | yes | What this variant does — 1-2 sentences |
| `whenToUse` | string | yes | Decision guidance for the AI or developer |
| `capabilities` | string[] | yes | Machine-readable feature tags |
| `complexity` | `"low" \| "medium" \| "high"` | yes | Relative complexity signal |
| `dependencies` | string[] | yes | npm package names this variant requires |
| `testIds` | string[] | yes | All `data-testid` values present in the component |

---

## 5. Skin Files (.tsx)

Skins provide layout and visual treatment. They wrap a variant via `children` and own the outer shell: background, card shape, spacing, decorative elements.

### Required structure

```tsx
import type { ReactNode } from "react";

/**
 * <Skin Name> Skin
 *
 * One-line description of the visual approach.
 * Uses Tailwind semantic tokens — no hardcoded colors.
 *
 * CSS classes used: glass, glass-strong, gradient-mesh (provided by design-system)
 */

interface <Feature>SkinProps {
  children: ReactNode;
  // Additional optional props (appName, tagline, etc.) are allowed
}

export default function MySkin({ children }: <Feature>SkinProps) {
  return (
    <div className="...layout classes...">
      {/* decorative elements */}
      <div className="...card classes...">
        {children}
      </div>
    </div>
  );
}
```

### Rules

**No `"use client"` directive.** Skins are server components unless they contain client-only APIs (animations, refs, browser events). Prefer server components.

**`children` is required.** The `children: ReactNode` prop is always present — it receives the variant component. Never hardcode feature-specific UI inside a skin.

**No feature logic.** Skins must not import next-auth, call fetch, or manage any application state. They own visual presentation only.

**Extra props are allowed** for layout-level customization (e.g., `appName`, `tagline`, `logoSrc`). Keep them optional with defaults.

**CSS utility classes** (provided by `design-system` feature's `globals.css`):
- `glass` — backdrop-blur with semi-transparent surface
- `glass-strong` — stronger blur/opacity for elevated cards
- `glass-subtle` — light glass effect for secondary surfaces
- `gradient-mesh` — animated gradient background
- `text-gradient` — gradient text using primary/secondary/accent tokens

**Tailwind token rules are identical to variants.** No hardcoded colors.

---

## 6. Skin Metadata (skin.json)

`skins/skin.json` is an array — one entry per skin file in the directory.

```json
[
  {
    "id": "glassmorphism",
    "file": "glassmorphism.tsx",
    "description": "Frosted glass card centered on a vibrant gradient mesh background. Uses backdrop-blur and translucent surfaces for a modern, premium feel.",
    "mood": "modern",
    "style": "glassmorphism",
    "bestFor": [
      "SaaS products",
      "creative tools",
      "modern consumer apps",
      "apps with strong brand colors"
    ],
    "colorTokensUsed": [
      "--color-primary-500",
      "--color-secondary-500",
      "--color-accent-500"
    ],
    "compatibleWith": ["email-password-basic", "social-oauth", "hybrid"]
  }
]
```

**Field reference:**

| Field | Type | Required | Description |
|---|---|---|---|
| `id` | string | yes | Matches the filename without `.tsx` |
| `file` | string | yes | Filename including extension |
| `description` | string | yes | Visual description — 1-2 sentences |
| `mood` | string | yes | One-word mood label (`modern`, `minimal`, `bold`, `playful`, `professional`) |
| `style` | string | yes | Visual style category (`glassmorphism`, `minimal`, `split-layout`, `full-bleed`, `card`) |
| `bestFor` | string[] | yes | App types and contexts where this skin excels |
| `colorTokensUsed` | string[] | yes | CSS custom property names consumed (e.g., `--color-primary-500`) |
| `compatibleWith` | string[] | yes | Variant ids this skin works with — use `["*"]` for universal skins |

---

## 7. Server Files

The `server/` directory holds files that are written into the generated project's source tree. There are three types.

### Static files (`.ts`)

Copied verbatim to the target path declared in `feature.json` → `provides.files`.

```
server/auth.ts          →  src/lib/auth.ts
server/auth.config.ts   →  src/lib/auth.config.ts
server/admin-auth.ts    →  src/lib/admin-auth.ts
server/route.ts         →  src/app/api/auth/[...nextauth]/route.ts
```

Rules for static files:
- Use `@/` imports — the generation engine resolves these relative to the output project root
- Relative imports (e.g., `import { authConfig } from "./auth.config"`) are allowed within the same feature's output directory
- Mark files that are NOT safe for Edge Runtime with a comment: `// NOT edge-safe`
- Mark files that ARE edge-safe: `// Edge-safe — no Node.js APIs`

### Fragment files (`.fragment.ts`)

Merged into an existing file in the target project. The generation engine reads the fragment and applies it using the merge strategy registered in `feature.json` → `slots`.

**Naming:** `<target-basename>.fragment.ts`

**Example — `middleware.fragment.ts`:**

```ts
/**
 * Middleware Fragment — <Feature Name>
 *
 * This fragment is merged into the project's root middleware.ts
 * by the generation engine.
 */

import NextAuth from "next-auth";
import { authConfig } from "@/lib/auth.config";

export default NextAuth(authConfig).auth;

export const config = {
  matcher: [
    "/dashboard/:path*",
    // The generation engine appends additional routes here
  ],
};
```

Fragment files must be valid TypeScript on their own. The merge engine handles combining multiple fragments from different features.

### Prisma model fragments (`.prisma`)

Contains one or more Prisma model blocks merged into `prisma/schema.prisma`.

```prisma
// Prisma Model Fragment — <ModelName>
//
// This fragment is merged into the project's prisma/schema.prisma
// by the generation engine.

model User {
  id             String   @id @default(cuid())
  name           String?
  email          String   @unique
  hashedPassword String?
  role           String   @default("MEMBER")
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt
}
```

Rules for `.prisma` fragments:
- One file per model — `user.prisma`, `post.prisma`, etc.
- Include only model blocks — no datasource, generator, or enum blocks (those belong to `core-nextjs`)
- Enums that belong exclusively to this model may be included in the same fragment file
- All field types must be valid Prisma scalar types or reference models that are declared elsewhere in the feature catalog

---

## 8. Quality Gates

The generation engine runs these checks after assembling a feature into a project. All gates must pass before generation is considered successful.

### Gate 1 — TypeScript compilation

```bash
npx tsc --noEmit
```

Fails on syntax errors, type mismatches, or unresolved imports. All variant and skin files must pass without errors or `@ts-ignore` suppressions.

### Gate 2 — Import resolution

Every `@/` import in variant and server files must resolve to an existing file in the output project. Fragment files are checked against the fully assembled project, not against the feature directory in isolation.

### Gate 3 — Tailwind class validation

All Tailwind classes used in `.tsx` files must reference tokens defined in `globals.css`. The engine checks:
- Color scale completeness: `bg-primary-500` requires `--color-primary-500` to exist in `@theme`
- No out-of-range steps: `bg-primary-850` fails if only `50–950` steps are defined
- No hardcoded hex, RGB, or HSL color values

### Gate 4 — Variant contract verification

Every `data-testid` value listed in `variant.json` → `testIds` must be present in the corresponding `.tsx` file. Missing testids fail the gate.

```
FAIL  auth-login: missing data-testid "auth-login-error" in email-password-basic.tsx
```

### Gate 5 — Prisma schema validation

After merging all `.prisma` fragments into `schema.prisma`:

```bash
npx prisma validate
```

Must exit 0. Catches duplicate model names, missing relation fields, and invalid syntax.

---

## 9. Naming Conventions

| Item | Convention | Example |
|---|---|---|
| Feature directory | kebab-case | `auth-login`, `crud-model` |
| Variant id | kebab-case | `email-password-basic`, `social-oauth` |
| Skin id | kebab-case | `glassmorphism`, `split-screen` |
| Component export | PascalCase | `EmailPasswordBasicLogin`, `GlassmorphismSkin` |
| data-testid | `<feature-id>-<element>` | `auth-login-submit`, `auth-login-form` |
| Server static file | kebab-case `.ts` | `auth.ts`, `admin-auth.ts` |
| Server fragment file | `<target>.fragment.ts` | `middleware.fragment.ts` |
| Prisma fragment file | `<model-lowercase>.prisma` | `user.prisma`, `post.prisma` |
| feature.json `id` | kebab-case, matches directory name | `auth-login` |
| CSS utility classes | kebab-case | `glass`, `glass-strong`, `gradient-mesh` |

### Capability tag vocabulary

Use these standard strings in `variant.json` → `capabilities`. Add new tags when a capability genuinely doesn't fit an existing one.

```
email-password-signin    google-oauth            github-oauth
email-fallback           social-login            oauth-redirect
form-validation          error-display           loading-state
divider-separator        provider-icons          role-display
list-view                detail-view             create-form
edit-form                delete-confirm          search-filter
pagination               sort-controls           bulk-actions
```

### Mood vocabulary (skins)

```
modern    minimal    bold    professional    playful    editorial
dark      light      vibrant    muted
```
