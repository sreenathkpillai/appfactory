# Component Factory Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transform App Factory from a monolithic CRUD scaffolder into an AI-driven component factory with a living library of functional variants and visual skins that AI selects from via RAG to generate working applications.

**Architecture:** Features are directories containing functional variants (10-20 per feature), visual skins (10-15 structurally distinct per feature), and backend code (API routes, Prisma fragments, server components). AI matches conversational intent to features via metadata, selects the best variant + skin, reads them as RAG context, and generates a tailored component with post-generation validation (TypeScript compilation, import resolution, Tailwind class verification). The library grows via autonomous design loops (Playwright for browser-based visual review) and human curation. Colors use Tailwind CSS 4's `@theme inline` with CSS custom properties generated from arbitrary hex inputs via `palette.ts` (kept from current system).

**Tech Stack:** TypeScript, Zod 4, Tailwind CSS 4 (`@theme inline` with CSS custom properties), Next.js 15 (App Router), Playwright MCP (browser preview/testing), Vite (preview harness), Claude Code skills (frontend-design, webapp-testing)

---

## Audit Corrections (from devil's advocate review)

This plan incorporates all findings from `docs/analysis/2026-04-03-plan-audit.md`:

1. **CRITICAL FIX — Tailwind 4 color system:** Keep the current CSS-first approach with `@theme inline` and `palette.ts`. Tailwind 4 does NOT use `tailwind.config.ts`. The original plan was wrong — components use CSS custom properties (`--color-primary-500`) mapped via `@theme inline`, NOT `colors.violet` from a JS config. Custom hex-to-scale generation is preserved.

2. **HIGH FIX — Backend code model:** Each feature has a `server/` directory alongside `variants/` and `skins/`. Backend variants include Prisma fragments, API routes, server components, middleware patterns. These have their own metadata.

3. **HIGH FIX — Project assembly:** The assembler is now an explicit multi-step pipeline (scaffold → schema merge → route assembly → middleware merge → layout generation → dependency resolution). This is Task 9 with full detail.

4. **HIGH FIX — Schedule rescoped:** Days 3, 4, 5, and 8 were over-scoped. The revised schedule is 14 tasks across ~12 working days, not 9.

5. **MEDIUM FIX — Skin compatibility:** Skins declare `compatibleWith` — which variant structures they support. No cartesian product claim.

6. **MEDIUM FIX — Post-generation validation:** Every generated component passes TypeScript compilation, import resolution, and Tailwind class verification before entering the library.

7. **MEDIUM FIX — Shared state:** A `_shared/` directory provides core modules (auth, prisma, utils, providers) that every project includes regardless of features.

8. **MEDIUM FIX — Skin count:** Capped at 10-15 structurally distinct skins per component. Color/spacing variations handled by the token system, not separate skins.

9. **LOW FIX — Self-bootstrapping deferred:** Moved to after 3+ features are manually built and the template standard is battle-tested.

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
│   ├── auth-login/
│   │   ├── feature.json
│   │   ├── variants/
│   │   │   ├── email-password-basic.tsx
│   │   │   ├── social-oauth.tsx
│   │   │   ├── hybrid-credentials-social.tsx
│   │   │   └── variant.json
│   │   ├── skins/
│   │   │   ├── glassmorphism.tsx
│   │   │   ├── minimal-centered.tsx
│   │   │   ├── split-screen.tsx
│   │   │   └── skin.json
│   │   └── server/                            # Backend code for this feature
│   │       ├── auth.ts
│   │       ├── auth.config.ts
│   │       ├── admin-auth.ts
│   │       ├── route.ts                       # NextAuth route handler
│   │       ├── middleware.fragment.ts
│   │       └── user.prisma                    # Prisma schema fragment
│   ├── design-system/                         # Base components
│   │   ├── feature.json
│   │   ├── variants/
│   │   │   ├── button-primary.tsx
│   │   │   ├── button-icon.tsx
│   │   │   ├── button-loading.tsx
│   │   │   ├── card-basic.tsx
│   │   │   ├── card-interactive.tsx
│   │   │   ├── input-labeled.tsx
│   │   │   ├── input-floating-label.tsx
│   │   │   ├── badge-status.tsx
│   │   │   └── variant.json
│   │   └── skins/
│   │       ├── clean-modern.tsx
│   │       ├── glassmorphism.tsx
│   │       ├── brutalist.tsx
│   │       └── skin.json
│   ├── crud-table/
│   ├── crud-form/
│   ├── dashboard-stats/
│   ├── sidebar-nav/
│   └── _shared/                               # Shared utilities, layouts, providers
│       ├── root-layout.tsx
│       ├── portal-layout.tsx
│       ├── public-layout.tsx
│       ├── tailwind-colors.ts                 # Color scheme definitions
│       └── providers.tsx                      # ThemeProvider, SessionProvider wrappers
├── harness/                                   # Component preview app (Vite for speed)
│   ├── package.json
│   ├── vite.config.ts
│   ├── index.html
│   ├── src/
│   │   ├── main.tsx
│   │   ├── App.tsx                            # Dynamic component loader
│   │   └── preview.tsx                        # Preview wrapper with theme + colors
│   └── tailwind.config.ts
├── docs/
├── examples/
└── package.json
```

**Key design decisions:**

1. **Backend code lives in `server/` within each feature** — API routes, Prisma fragments, middleware pieces. This keeps UI variants and backend code co-located but separated.

2. **`_shared/` directory** for cross-cutting concerns — root layouts, providers, the pieces that wire independently generated components into a cohesive app. The assembler generates these from the resolved feature set.

3. **Vite for the preview harness** instead of Next.js — faster startup (~1s vs ~5s), simpler for component-in-isolation preview. The harness doesn't need SSR, routing, or API routes.

4. **Variant + Skin composition** — resolved as "merged at generation time." AI reads both the variant file (functional implementation) and skin file (visual treatment) as RAG context, then generates a single unified component. This avoids runtime composition complexity and produces self-contained output.

---

## Task 1: Variant & Skin Schemas

**Files:**
- Create: `src/compose/variant-schema.ts`
- Create: `src/compose/skin-schema.ts`
- Modify: `src/compose/schema.ts`

- [ ] **Step 1: Create variant schema**

```typescript
// src/compose/variant-schema.ts
import { z } from "zod";

const variantDependenciesSchema = z.object({
  npm: z.record(z.string(), z.string()).default({}),
  features: z.array(z.string()).default([]),
  prismaModels: z.array(z.string()).default([]),
  apiRoutes: z.array(z.string()).default([]),
});

const variantEntrySchema = z.object({
  id: z.string(),
  file: z.string(),
  description: z.string(),
  whenToUse: z.string(),
  capabilities: z.array(z.string()).default([]),
  complexity: z.enum(["simple", "moderate", "complex"]),
  dependencies: variantDependenciesSchema.default(() => ({
    npm: {},
    features: [],
    prismaModels: [],
    apiRoutes: [],
  })),
});

export const variantCatalogSchema = z.object({
  variants: z.array(variantEntrySchema),
});

export type VariantCatalog = z.infer<typeof variantCatalogSchema>;
export type VariantEntry = z.infer<typeof variantEntrySchema>;
```

- [ ] **Step 2: Create skin schema**

```typescript
// src/compose/skin-schema.ts
import { z } from "zod";

const skinEntrySchema = z.object({
  id: z.string(),
  file: z.string(),
  description: z.string(),
  mood: z.array(z.string()).default([]),
  style: z.array(z.string()).default([]),
  bestFor: z.array(z.string()).default([]),
  colorTokensUsed: z.array(z.string()).default(["primary", "neutral"]),
});

export const skinCatalogSchema = z.object({
  skins: z.array(skinEntrySchema),
});

export type SkinCatalog = z.infer<typeof skinCatalogSchema>;
export type SkinEntry = z.infer<typeof skinEntrySchema>;
```

- [ ] **Step 3: Update feature manifest schema with variant/skin references**

Add to `src/compose/schema.ts` in the `featureManifestSchema`:

```typescript
// After the 'multi' field, add:
hasVariants: z.boolean().default(false),
hasSkins: z.boolean().default(false),
serverDir: z.string().optional(), // Path to server/ directory with backend code
```

- [ ] **Step 4: Run typecheck**

Run: `npx tsc --noEmit 2>&1 | grep "src/compose"`
Expected: Only pre-existing `node:` module errors, no new errors.

- [ ] **Step 5: Commit**

```bash
git add src/compose/variant-schema.ts src/compose/skin-schema.ts src/compose/schema.ts
git commit -m "feat: add variant and skin Zod schemas for component factory"
```

---

## Task 2: Update Catalog Loader

**Files:**
- Modify: `src/compose/catalog.ts`

- [ ] **Step 1: Add variant and skin loading to catalog**

Update `src/compose/catalog.ts` to load `variant.json` and `skin.json` from feature directories:

```typescript
import { variantCatalogSchema, type VariantCatalog } from "./variant-schema.js";
import { skinCatalogSchema, type SkinCatalog } from "./skin-schema.js";

export interface LoadedFeature {
  manifest: FeatureManifest;
  variants?: VariantCatalog;
  skins?: SkinCatalog;
  dir: string; // Absolute path to feature directory
}

export interface FeatureCatalog {
  features: LoadedFeature[];
  byId: Map<string, LoadedFeature>;
}
```

In the `loadCatalog` function, after loading `feature.json`, also attempt to load `variants/variant.json` and `skins/skin.json`:

```typescript
// After manifest validation:
let variants: VariantCatalog | undefined;
let skins: SkinCatalog | undefined;

if (manifest.hasVariants) {
  const variantPath = join(featuresDir, dir.name, "variants", "variant.json");
  try {
    const variantRaw = await readFile(variantPath, "utf-8");
    variants = variantCatalogSchema.parse(JSON.parse(variantRaw));
  } catch (err) {
    errors.push(`Failed to load variants for "${manifest.id}": ${err instanceof Error ? err.message : String(err)}`);
  }
}

if (manifest.hasSkins) {
  const skinPath = join(featuresDir, dir.name, "skins", "skin.json");
  try {
    const skinRaw = await readFile(skinPath, "utf-8");
    skins = skinCatalogSchema.parse(JSON.parse(skinRaw));
  } catch (err) {
    errors.push(`Failed to load skins for "${manifest.id}": ${err instanceof Error ? err.message : String(err)}`);
  }
}

features.push({ manifest, variants, skins, dir: join(featuresDir, dir.name) });
```

- [ ] **Step 2: Update catalogToPrompt to include variants and skins**

```typescript
export function catalogToPrompt(catalog: FeatureCatalog): string {
  const lines: string[] = [
    "# Component Factory — Available Features",
    "",
    `${catalog.features.length} features available:`,
    "",
  ];

  for (const f of catalog.features) {
    const m = f.manifest;
    lines.push(`## ${m.name} (\`${m.id}\`)`);
    lines.push(`**Category:** ${m.category}`);
    lines.push(`**Description:** ${m.description}`);

    if (m.useCases.length > 0) {
      lines.push("**Use cases:**");
      for (const uc of m.useCases) {
        lines.push(`  - ${uc}`);
      }
    }

    if (f.variants) {
      lines.push(`**Variants (${f.variants.variants.length}):**`);
      for (const v of f.variants.variants) {
        lines.push(`  - \`${v.id}\` (${v.complexity}): ${v.description}`);
        lines.push(`    When to use: ${v.whenToUse}`);
      }
    }

    if (f.skins) {
      lines.push(`**Skins (${f.skins.skins.length}):**`);
      for (const s of f.skins.skins) {
        lines.push(`  - \`${s.id}\`: ${s.description} [${s.mood.join(", ")}]`);
      }
    }

    if (m.requires.length > 0) {
      lines.push(`**Requires:** ${m.requires.join(", ")}`);
    }

    lines.push("");
  }

  return lines.join("\n");
}
```

- [ ] **Step 3: Update validation script**

Update `scripts/validate-catalog.ts` to print variant and skin counts.

- [ ] **Step 4: Run validation**

Run: `npx tsx scripts/validate-catalog.ts`
Expected: All features load. Features without variants/skins show counts of 0.

- [ ] **Step 5: Commit**

```bash
git add src/compose/catalog.ts scripts/validate-catalog.ts
git commit -m "feat: catalog loader supports variant and skin metadata"
```

---

## Task 3: First Complete Feature — auth-login

**Files:**
- Create: `features/auth-login/feature.json`
- Create: `features/auth-login/variants/variant.json`
- Create: `features/auth-login/variants/email-password-basic.tsx`
- Create: `features/auth-login/variants/social-oauth.tsx`
- Create: `features/auth-login/variants/hybrid-credentials-social.tsx`
- Create: `features/auth-login/skins/skin.json`
- Create: `features/auth-login/skins/glassmorphism.tsx`
- Create: `features/auth-login/skins/minimal-centered.tsx`
- Create: `features/auth-login/skins/split-screen.tsx`
- Create: `features/auth-login/server/` (6 files)

- [ ] **Step 1: Write feature.json for auth-login**

Update the existing `features/auth-credentials/feature.json` → rename directory to `auth-login` and set `hasVariants: true, hasSkins: true`.

- [ ] **Step 2: Write variant.json**

```json
{
  "variants": [
    {
      "id": "email-password-basic",
      "file": "email-password-basic.tsx",
      "description": "Simple email and password login form with error handling and loading state",
      "whenToUse": "When the app needs basic email/password authentication without social login or magic links",
      "capabilities": ["email-login", "password-validation", "error-display", "loading-state"],
      "complexity": "simple",
      "dependencies": {
        "npm": { "next-auth": "^5.0.0", "bcryptjs": "^2.4.3" },
        "features": ["design-system"],
        "prismaModels": ["User"],
        "apiRoutes": ["/api/auth/[...nextauth]"]
      }
    },
    {
      "id": "social-oauth",
      "file": "social-oauth.tsx",
      "description": "Social login with Google and GitHub OAuth buttons, no password form",
      "whenToUse": "When users should authenticate via social providers only, no email/password",
      "capabilities": ["google-oauth", "github-oauth", "provider-buttons"],
      "complexity": "simple",
      "dependencies": {
        "npm": { "next-auth": "^5.0.0" },
        "features": ["design-system"],
        "prismaModels": ["User", "Account"],
        "apiRoutes": ["/api/auth/[...nextauth]"]
      }
    },
    {
      "id": "hybrid-credentials-social",
      "file": "hybrid-credentials-social.tsx",
      "description": "Combined email/password form with social login buttons, divider, and remember me checkbox",
      "whenToUse": "When users should have both email/password and social login options",
      "capabilities": ["email-login", "password-validation", "google-oauth", "github-oauth", "remember-me"],
      "complexity": "moderate",
      "dependencies": {
        "npm": { "next-auth": "^5.0.0", "bcryptjs": "^2.4.3" },
        "features": ["design-system"],
        "prismaModels": ["User", "Account"],
        "apiRoutes": ["/api/auth/[...nextauth]"]
      }
    }
  ]
}
```

- [ ] **Step 3: Write the email-password-basic variant**

Extract and adapt from existing `generators/auth.ts` login page output (lines ~170-300 of the current generator). The variant should be a complete, self-contained React component that uses Tailwind semantic tokens (`bg-primary-500`, `text-neutral-700`, etc.) — NOT CSS custom properties.

Key structure:
```tsx
"use client";
import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

// Props interface — what the assembler provides
interface LoginFormProps {
  appName: string;
  heading?: string;
  subheading?: string;
}

export function LoginForm({ appName, heading = "Welcome back", subheading }: LoginFormProps) {
  // ... full implementation with Tailwind semantic tokens
}
```

- [ ] **Step 4: Write the social-oauth and hybrid-credentials-social variants**

Same pattern — full standalone components using Tailwind semantic tokens.

- [ ] **Step 5: Write skin.json**

```json
{
  "skins": [
    {
      "id": "glassmorphism",
      "file": "glassmorphism.tsx",
      "description": "Frosted glass card with backdrop blur, subtle border, and gradient mesh background",
      "mood": ["modern", "elegant", "translucent"],
      "style": ["frosted-glass", "blur", "gradient-background"],
      "bestFor": ["saas", "dashboard", "corporate"],
      "colorTokensUsed": ["primary", "accent", "neutral"]
    },
    {
      "id": "minimal-centered",
      "file": "minimal-centered.tsx",
      "description": "Clean centered card on plain background, minimal decoration, focus on the form",
      "mood": ["clean", "simple", "professional"],
      "style": ["flat", "centered", "whitespace"],
      "bestFor": ["internal-tools", "enterprise", "minimalist"],
      "colorTokensUsed": ["primary", "neutral"]
    },
    {
      "id": "split-screen",
      "file": "split-screen.tsx",
      "description": "Full-height split layout — branded hero image/gradient on left, form on right",
      "mood": ["bold", "marketing", "impactful"],
      "style": ["split-layout", "hero-image", "full-height"],
      "bestFor": ["consumer", "marketing", "startup"],
      "colorTokensUsed": ["primary", "secondary", "neutral"]
    }
  ]
}
```

- [ ] **Step 6: Write skin .tsx files**

Each skin is a **layout + styling wrapper** that shows how the login form should be visually presented. It's a complete page component that uses Tailwind semantic tokens.

Example — `glassmorphism.tsx`:
```tsx
// Glassmorphism skin for auth-login
// This file is RAG context — AI reads it alongside a variant to generate the final component

export function GlassmorphismLoginSkin({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-50 dark:bg-neutral-950 relative overflow-hidden px-6">
      {/* Gradient mesh background */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-72 h-72 bg-accent-500/10 rounded-full blur-3xl" />

      {/* Glass card */}
      <div className="w-full max-w-sm relative z-10 rounded-2xl p-8
        bg-white/80 dark:bg-neutral-900/80
        backdrop-blur-xl border border-neutral-200/50 dark:border-neutral-700/50
        shadow-xl shadow-primary-500/5">
        {children}
      </div>
    </div>
  );
}
```

- [ ] **Step 7: Extract server-side code**

Create `features/auth-login/server/` with files extracted from `generators/auth.ts`:
- `auth.ts` — NextAuth config with Credentials provider
- `auth.config.ts` — Edge-safe config
- `admin-auth.ts` — Admin guard helper
- `route.ts` — `export const { GET, POST } = handlers`
- `middleware.fragment.ts` — Route patterns to protect
- `user.prisma` — User model Prisma fragment

These are static files (no dynamic generation needed except the route patterns in middleware).

- [ ] **Step 8: Validate catalog loads auth-login with variants + skins**

Run: `npx tsx scripts/validate-catalog.ts`
Expected: `auth-login (auth) — 3 variants, 3 skins`

- [ ] **Step 9: Commit**

```bash
git add features/auth-login/
git commit -m "feat: auth-login feature with 3 variants and 3 skins"
```

---

## Task 4: Tailwind 4 Color System (Corrected)

**Files:**
- Create: `src/compose/color-config.ts`
- Reuse: `src/colors/palette.ts` (existing — generates hex-to-scale)

**IMPORTANT:** Tailwind 4 uses CSS-first configuration via `@theme inline` — NOT `tailwind.config.ts` JS files. The existing `generators/styles.ts` and `colors/palette.ts` already implement this correctly. This task adapts that working system for the component factory.

- [ ] **Step 1: Create the color configuration module**

```typescript
// src/compose/color-config.ts
import { generatePalettes, type GeneratedPalette } from "../colors/palette.js";

export interface ColorInput {
  primary: string;     // Hex, e.g., "#7c3aed"
  secondary: string;   // Hex
  accent: string;      // Hex
  success?: string;
  warning?: string;
  error?: string;
  info?: string;
}

/**
 * Generate globals.css content with @theme inline for Tailwind 4.
 *
 * Takes arbitrary hex colors, generates 50-950 scales via palette.ts,
 * and emits CSS custom properties + @theme inline mapping.
 *
 * Components reference `bg-primary-500`, `text-secondary-700`, etc.
 * Swapping colors = providing different hex inputs. All skins work
 * with any palette because they use the same semantic tokens.
 */
export function generateColorCSS(input: ColorInput): string {
  const palettes = generatePalettes({
    primary: input.primary,
    secondary: input.secondary,
    accent: input.accent,
    success: input.success ?? "#10b981",
    warning: input.warning ?? "#f59e0b",
    error: input.error ?? "#ef4444",
    info: input.info ?? "#3b82f6",
    neutral: "#6b7280",
  });

  return buildCSSFromPalettes(palettes);
}

function buildCSSFromPalettes(palettes: GeneratedPalette): string {
  const steps = ["50","100","200","300","400","500","600","700","800","900","950"];

  const scaleVars = (name: string, scale: Record<string, string>) =>
    steps.map((s) => `  --${name}-${s}: ${scale[s]};`).join("\n");

  const themeVars = (name: string) =>
    steps.map((s) => `  --color-${name}-${s}: var(--${name}-${s});`).join("\n");

  // Full globals.css with :root, .dark, @theme inline, and utility classes
  // Adapted from existing generators/styles.ts
  return `@import "tailwindcss";

@custom-variant dark (&:where(.dark, .dark *));

:root {
${scaleVars("primary", palettes.primary)}
${scaleVars("secondary", palettes.secondary)}
${scaleVars("accent", palettes.accent)}
${scaleVars("neutral", palettes.neutral)}

  /* Surfaces, text, borders — derived from neutral scale */
  --background: ${palettes.neutral["50"]};
  --foreground: ${palettes.neutral["950"]};
  --surface: #ffffff;
  --text-primary: ${palettes.neutral["900"]};
  --text-secondary: ${palettes.neutral["500"]};
  --border: ${palettes.neutral["200"]};
  --ring: ${palettes.primary["500"]};
}

.dark {
  --background: ${palettes.neutral["950"]};
  --foreground: ${palettes.neutral["50"]};
  --surface: ${palettes.neutral["900"]};
  --text-primary: ${palettes.neutral["50"]};
  --text-secondary: ${palettes.neutral["400"]};
  --border: ${palettes.neutral["800"]};
}

@theme inline {
${themeVars("primary")}
${themeVars("secondary")}
${themeVars("accent")}
${themeVars("neutral")}

  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-surface: var(--surface);
  --color-text-primary: var(--text-primary);
  --color-text-secondary: var(--text-secondary);
  --color-border: var(--border);
  --color-ring: var(--ring);
}
`;
}
```

- [ ] **Step 2: Write test — verify palette generation produces valid CSS**

Run: `npx tsx -e "import { generateColorCSS } from './src/compose/color-config.js'; console.log(generateColorCSS({ primary: '#7c3aed', secondary: '#0ea5e9', accent: '#f59e0b' }).slice(0, 500))"`
Expected: Valid CSS with `:root`, `.dark`, `@theme inline` blocks containing `--color-primary-50` through `--color-primary-950`.

- [ ] **Step 3: Commit**

```bash
git add src/compose/color-config.ts
git commit -m "feat: Tailwind 4 color config using @theme inline with custom palette generation"
```

---

## Task 5: Component Template Standard

**Files:**
- Create: `docs/component-standard.md`

- [ ] **Step 1: Define the standard**

Document how variant and skin files must be structured:

**Variant files:**
- Default export: a React component function
- Props interface exported as `{ComponentName}Props`
- All colors use Tailwind semantic tokens (`primary-*`, `secondary-*`, `neutral-*`)
- NO CSS custom properties, NO arbitrary hex values
- Import only from: `react`, `next-auth/react`, `next/navigation`, `next/image`, `lucide-react`
- NO imports from `@/lib/*` or `@/components/*` — variants are self-contained

**Skin files:**
- Default export: a layout/wrapper component
- Accept `children: React.ReactNode` as prop
- Provide the visual environment (background, card, positioning, decorative elements)
- All colors use Tailwind semantic tokens
- Same import restrictions as variants

**Server files:**
- Backend code in `server/` subdirectory
- `.prisma` files are schema fragments (merged by assembler)
- `.fragment.ts` files contain code patterns to merge (e.g., middleware routes)
- Regular `.ts` files are copied as-is to the output project

- [ ] **Step 2: Commit**

```bash
git add docs/component-standard.md
git commit -m "docs: component template standard for variants and skins"
```

---

## Task 6: Design System Feature

**Files:**
- Rebuild: `features/design-system/`

- [ ] **Step 1: Update feature.json with hasVariants/hasSkins**

- [ ] **Step 2: Write variant.json for base components**

Variants for: button (primary, icon, loading), card (basic, interactive), input (labeled, floating-label), badge (status).

- [ ] **Step 3: Write variant .tsx files**

Extract from existing `generators/components.ts`. Convert all CSS custom property references to Tailwind semantic tokens. Each component is a standalone `.tsx` file.

- [ ] **Step 4: Write skin.json and 3 initial skins**

Skins: clean-modern, glassmorphism, brutalist. Each provides a visual treatment approach for the base components.

- [ ] **Step 5: Validate and commit**

---

## Task 7: Dependency Resolver

**Files:**
- Create: `src/compose/resolver.ts`

- [ ] **Step 1: Implement topological sort on feature dependency graph**

```typescript
// src/compose/resolver.ts
import type { FeatureCatalog, LoadedFeature } from "./catalog.js";

export interface ComposePlan {
  features: Array<{
    feature: LoadedFeature;
    variantId?: string;
    skinId?: string;
    params: Record<string, unknown>;
  }>;
  npmDependencies: Record<string, string>;
  npmDevDependencies: Record<string, string>;
  prismaModels: string[];
  middlewareRoutes: string[];
  navItems: Array<{ href: string; label: string; icon: string; group: string }>;
}

export function resolve(
  selections: Array<{
    featureId: string;
    variantId?: string;
    skinId?: string;
    params?: Record<string, unknown>;
  }>,
  catalog: FeatureCatalog
): ComposePlan {
  // 1. Expand selections — auto-add required features
  // 2. Detect conflicts
  // 3. Topological sort
  // 4. Merge npm dependencies, Prisma models, middleware routes, nav items
  // Return ordered plan
}
```

- [ ] **Step 2: Write tests for resolver**

Test cases: circular dependencies, missing features, conflict detection, auto-expansion of required features.

- [ ] **Step 3: Commit**

---

## Task 8: Generation Engine

**Files:**
- Create: `src/compose/generator.ts`

- [ ] **Step 1: Build the generation engine**

The generator reads a variant file and skin file as context, constructs a prompt, and outputs a final component. Since this runs inside Claude Code, the "AI generation" is actually Claude Code itself reading the template files and generating adapted code.

```typescript
// src/compose/generator.ts
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { LoadedFeature } from "./catalog.js";

export interface GenerationContext {
  feature: LoadedFeature;
  variantId: string;
  skinId: string;
  appContext: {
    appName: string;
    appSlug: string;
    colorScheme: string;
    // Additional app-specific params
    [key: string]: unknown;
  };
}

/**
 * Load variant and skin source code as RAG context.
 * Returns the file contents that AI will use to generate the final component.
 */
export async function loadGenerationContext(ctx: GenerationContext): Promise<{
  variantSource: string;
  skinSource: string;
  variantMeta: object;
  skinMeta: object;
  serverFiles: Array<{ path: string; content: string }>;
}> {
  const { feature, variantId, skinId } = ctx;
  const featureDir = feature.dir;

  // Load variant
  const variant = feature.variants?.variants.find((v) => v.id === variantId);
  if (!variant) throw new Error(`Variant "${variantId}" not found in feature "${feature.manifest.id}"`);
  const variantSource = await readFile(join(featureDir, "variants", variant.file), "utf-8");

  // Load skin
  const skin = feature.skins?.skins.find((s) => s.id === skinId);
  if (!skin) throw new Error(`Skin "${skinId}" not found in feature "${feature.manifest.id}"`);
  const skinSource = await readFile(join(featureDir, "skins", skin.file), "utf-8");

  // Load server files if they exist
  const serverFiles: Array<{ path: string; content: string }> = [];
  if (feature.manifest.serverDir) {
    // Load all files from server directory
    // ... implementation
  }

  return { variantSource, skinSource, variantMeta: variant, skinMeta: skin, serverFiles };
}

/**
 * Build a prompt that instructs AI to generate the final component
 * from the variant + skin context.
 */
export function buildGenerationPrompt(
  variantSource: string,
  skinSource: string,
  appContext: GenerationContext["appContext"]
): string {
  return `Generate a React component by combining the functional implementation (variant) with the visual treatment (skin).

## Variant (functional implementation):
\`\`\`tsx
${variantSource}
\`\`\`

## Skin (visual treatment):
\`\`\`tsx
${skinSource}
\`\`\`

## App Context:
- App name: ${appContext.appName}
- Color scheme: ${appContext.colorScheme}

## Rules:
- Merge the variant's functionality with the skin's visual style into a single component
- Use Tailwind semantic tokens (primary-*, secondary-*, neutral-*) for all colors
- The output must be a complete, working React component file
- Include "use client" directive if the component uses hooks or browser APIs
- Do not import from @/lib/* or @/components/* — use only react, next-auth, next/navigation, lucide-react
`;
}
```

- [ ] **Step 2: Commit**

---

## Task 9: Project Assembler

**Files:**
- Create: `src/compose/assembler.ts`

- [ ] **Step 1: Build the assembler**

The assembler takes a resolved `ComposePlan` and produces a complete Next.js project:

1. Scaffold with `create-next-app`
2. Generate `globals.css` with color scheme (`@theme inline` mapping)
3. For each feature in dependency order:
   - Copy server files to appropriate locations
   - Record which components need AI generation (variant + skin)
4. Merge Prisma schema fragments into `prisma/schema.prisma`
5. Merge middleware route patterns into `middleware.ts`
6. Generate sidebar navigation from collected navItems
7. Generate root layout, portal layout, public layout from `_shared/`
8. Install npm dependencies
9. Run `prisma generate`

The assembler outputs the project structure and a manifest of components that need AI generation. The actual AI generation happens when Claude Code runs the compose command — it reads the manifest and generates each component inline.

- [ ] **Step 2: Build Prisma schema merger**

Concatenate `.prisma` fragments from all features with the shared preamble:
```prisma
generator client {
  provider = "prisma-client"
  output   = "../src/generated/prisma"
}

datasource db {
  provider = "postgresql"
}
```

- [ ] **Step 3: Build middleware merger**

Collect route patterns from all features' `middleware.fragment.ts` files into a single `middleware.ts`.

- [ ] **Step 4: Commit**

---

## Task 10: CLI — Compose Command

**Files:**
- Modify: `bin/appfactory.ts`

- [ ] **Step 1: Add compose command**

```typescript
program
  .command("compose")
  .description("Compose a project from feature selections")
  .requiredOption("-c, --config <path>", "Path to compose config YAML")
  .requiredOption("-o, --output <dir>", "Output directory")
  .action(async (opts) => {
    // 1. Load compose config
    // 2. Load catalog
    // 3. Resolve dependencies
    // 4. Assemble project
    // 5. Print generation manifest (components that need AI generation)
  });
```

- [ ] **Step 2: Define compose config YAML schema**

```yaml
app:
  name: "PetAdopt"
  slug: "petadopt"
  colorScheme: "violet"  # Maps to a Tailwind color family for primary

features:
  - id: auth-login
    variant: email-password-basic
    skin: glassmorphism
  - id: design-system
    variant: null  # Use all base components
    skin: glassmorphism
  - id: crud-table
    variant: sortable-filterable
    skin: clean-rows
    params:
      modelName: "Shelter"
      fields: [{ name: "name", type: "String" }]
  - id: dashboard-stats
    variant: basic-counters
    skin: glassmorphism
  - id: sidebar-nav
    variant: collapsible
    skin: dark-gradient
```

- [ ] **Step 3: Commit**

---

## Task 11: Preview Harness

**Files:**
- Create: `harness/package.json`
- Create: `harness/vite.config.ts`
- Create: `harness/index.html`
- Create: `harness/src/main.tsx`
- Create: `harness/src/App.tsx`
- Create: `harness/tailwind.config.ts`

- [ ] **Step 1: Create Vite-based preview app**

Minimal React app with Tailwind that can render any component file passed via query parameter. Uses Vite for fast startup (~1s).

- [ ] **Step 2: Add preview route that loads components dynamically**

The harness reads a component file path from URL params and renders it with the app's theme/color scheme applied.

- [ ] **Step 3: Verify harness starts and can render a component**

Run: `cd harness && npm install && npm run dev`
Expected: Server starts at localhost:5173. Navigate to `/?component=../features/auth-login/skins/glassmorphism.tsx` and see the component rendered.

- [ ] **Step 4: Commit**

---

## Task 12: Autonomous Design Loop

**Files:**
- Create: `src/loops/design-loop.ts`
- Create: `src/loops/harness.ts`

- [ ] **Step 1: Build harness management module**

```typescript
// src/loops/harness.ts
// Starts/stops the Vite preview server
// Provides the base URL for Playwright to navigate to
export async function startHarness(): Promise<{ url: string; stop: () => Promise<void> }>;
```

- [ ] **Step 2: Build the design loop orchestrator**

```typescript
// src/loops/design-loop.ts
// 1. Start harness
// 2. For each skin to generate:
//    a. Generate skin .tsx from description (or iterate on existing)
//    b. Write to temp location
//    c. Navigate Playwright to harness URL with component loaded
//    d. Take screenshot
//    e. Evaluate visual quality (AI reads screenshot)
//    f. If not satisfactory, refine and repeat (max 5 iterations)
//    g. If satisfactory, write skin to features/<feature>/skins/ and update skin.json
// 3. Stop harness
```

- [ ] **Step 3: Add CLI commands**

```bash
appfactory design-loop --feature auth-login --count 3
appfactory test-loop --feature auth-login --variant email-password-basic
```

- [ ] **Step 4: Commit**

---

## Task 13: Self-Bootstrapping Pipeline

**Files:**
- Create: `src/compose/bootstrap.ts`

- [ ] **Step 1: Build the "new variant from existing" pipeline**

```typescript
// src/compose/bootstrap.ts
export async function bootstrapVariant(opts: {
  description: string;          // What the new variant should do
  sourceFeatureId: string;      // Feature to draw from
  sourceVariantId?: string;     // Specific variant to base on (optional)
  targetFeatureId: string;      // Feature to add the variant to (may be new)
  targetVariantId: string;      // ID for the new variant
}): Promise<void>;
```

- [ ] **Step 2: Build the "new skin from existing" pipeline**

Same pattern — reads existing skin(s) as context, generates a new one, runs design loop to validate.

- [ ] **Step 3: Add CLI commands**

```bash
appfactory add-variant --feature checkout-form --from auth-login/email-password-basic --description "Basic checkout form with card fields"
appfactory add-skin --feature auth-login --mood "dark, moody, cinematic" --count 3
```

- [ ] **Step 4: Commit**

---

## Task 14: Library Management

**Files:**
- Create: `src/compose/status.ts`

- [ ] **Step 1: Build library status reporter**

```bash
$ appfactory status

Component Factory Library
═══════════════════════════
Features: 7
Total variants: 23
Total skins: 41

Feature Breakdown:
  auth-login        3 variants  12 skins  ████████████
  design-system     8 variants   9 skins  █████████
  crud-table        5 variants   8 skins  ████████
  crud-form         4 variants   7 skins  ███████
  dashboard-stats   3 variants   5 skins  █████
  sidebar-nav       2 variants   3 skins  ███
  search-bar        1 variant    2 skins  ██

Needs attention:
  ⚠ search-bar — only 1 variant (target: 3+)
  ⚠ sidebar-nav — only 3 skins (target: 10+)
```

- [ ] **Step 2: Commit**

---

## Verification

After completing all tasks:

1. `npx tsc --noEmit` — only pre-existing `node:` errors (no new errors from compose modules)
2. `npx tsx scripts/validate-catalog.ts` — all features load with variant/skin counts
3. `appfactory compose -c examples/compose.yaml -o /tmp/test` — produces a project directory
4. `cd /tmp/test/<slug> && npm run build` — exits 0
5. `appfactory status` — shows library health
6. `appfactory design-loop --feature auth-login --count 1` — generates one new skin with browser preview
7. `appfactory add-variant --feature auth-login --from auth-login/email-password-basic --description "Magic link login"` — bootstraps a new variant from existing

## Post-Generation Quality Gates (from audit)

Every generated component must pass these checks before entering the library or a composed project:

1. **TypeScript compilation** — parse with `tsc` compiler API, fail on syntax/type errors
2. **Import resolution** — verify all imports resolve against the target project's file system and `node_modules`
3. **Tailwind class validation** — extract all class names, verify they reference defined tokens (no `bg-primary-850` or dynamic class construction)
4. **Variant contract verification** — confirm that all `data-testid` attributes declared in `variant.json` are present in the generated output
5. **Prisma schema validation** — run `prisma validate` on merged schema fragments

## Revised Schedule Summary

| Phase | Tasks | Working Days | Focus |
|-------|-------|-------------|-------|
| **Foundation** | 1-2 | 1 day | Schemas + catalog update |
| **First Feature** | 3-4 | 2 days | auth-login + color system |
| **Template Standard** | 5-6 | 2 days | Component standard + design system |
| **Infrastructure** | 7-9 | 3 days | Resolver + generation engine + assembler |
| **CLI + Validation** | 10-11 | 2 days | CLI compose command + preview harness |
| **Autonomous Loops** | 12-13 | 2-3 days | Design loop + test loop (Phase 2) |
| **Self-Bootstrap** | 14 | 1 day | New variants from existing (Phase 3) |
| **Total** | 14 tasks | ~12-14 working days | |

Note: Self-bootstrapping (Task 14) is deferred until 3+ features are manually built and the template standard is proven.
