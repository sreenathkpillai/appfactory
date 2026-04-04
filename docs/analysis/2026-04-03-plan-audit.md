# Devil's Advocate Audit: App Factory AI-Driven Component Factory Plan

**Date:** 2026-04-03
**Auditor role:** Ruthless technical auditor
**Scope:** Full plan at `~/.claude/plans/crispy-nibbling-balloon.md` cross-referenced against existing codebase

---

## 1. Architecture Assumptions

### 1.1 The Variant/Skin Separation Is a Leaky Abstraction

**What's wrong:** The plan assumes a clean separation where variants own functionality and skins own visuals. This breaks immediately for non-trivial cases. A "split-screen" login skin isn't just CSS -- it requires a fundamentally different DOM structure (two columns, image panel, form panel). A "kanban-board" CRUD variant and a "basic-list" variant produce completely different markup, meaning a skin designed for table rows (e.g., `compact-dense`) is structurally incompatible with a kanban board.

**Why it matters:** The plan claims "all skins work with all variants," but this is only true if skins are limited to color/spacing tokens. The moment a skin implies layout (split-screen, card-grid, sidebar-form), it becomes variant-dependent. This means the combinatorial matrix isn't `variants x skins` -- it's a sparse compatibility matrix that needs to be explicitly defined and maintained.

**Suggested fix:** Introduce a `compatibleWith` field in `skin.json` that lists which variant structures a skin supports. Alternatively, abandon the cartesian product claim and instead define skin "families" per variant structure type (e.g., "list-layout skins" vs "card-layout skins" vs "kanban-layout skins"). Be honest about the actual combinatorial space.

### 1.2 AI-as-RAG-Combiner Has No Quality Guarantee

**What's wrong:** The generation flow (step 4) says "AI reads the variant file + skin file as RAG context, generates a final component adapted to the specific app." This is prompt-and-pray engineering. The AI might:
- Produce a component that doesn't compile (wrong imports, TypeScript errors)
- Merge variant logic with skin layout incorrectly (e.g., form submission handler lost during skin application)
- Generate code that uses APIs that don't exist in the target project's dependency set
- Silently drop features from the variant when adapting to the skin

**Why it matters:** There is no programmatic composition step -- the entire merge is delegated to probabilistic text generation. The plan has no fallback for when the AI produces broken output, no compilation check in the generation pipeline, and no diff-based verification that the variant's functional requirements survived the merge.

**Suggested fix:** Add a mandatory post-generation validation step: (1) parse the output with TypeScript compiler API to catch syntax/type errors, (2) verify that all exports from the variant are present in the output, (3) verify that all required imports resolve against the target project's `node_modules`. Consider a deterministic composition step (AST-based merge) with AI only handling the creative/adaptive parts.

### 1.3 50-100 Skins Per Component Is Maintenance Theater

**What's wrong:** The plan proposes 50-100 skins per component. The claimed value is variety, but the actual value curve is logarithmic. Skins #1-5 cover the major design paradigms (minimal, glassmorphism, brutalist, gradient, split-screen). Skins #6-15 cover niche aesthetics. Skins #16-100 are marginal variations that are nearly indistinguishable from each other ("gradient-mesh-v2" vs "gradient-mesh-warm" vs "gradient-mesh-cool").

**Why it matters:** Each skin is a maintenance liability. When React, Next.js, or Tailwind releases a breaking change, you need to update 50-100 skins per feature. With 8 features, that's 400-800 files to validate. The plan proposes autonomous loops to generate skins, but who reviews them? Who deletes the ones that are redundant? The library will accumulate cruft faster than it accumulates value.

**Suggested fix:** Cap at 10-15 skins per component. Focus on structurally distinct skins, not color/spacing variations (those should be handled by the color token system). Add a "skin similarity score" that rejects new skins that are too close to existing ones.

### 1.4 Self-Bootstrapping Is Aspirational, Not Proven

**What's wrong:** The plan claims AI can "reliably generate NEW functional variants that work correctly." But the plan also admits (in "Open Design Decisions" #1, #2, #3) that the team hasn't even decided how variants and skins compose, what the file format is, or how backend variants work. You can't claim self-bootstrapping when the template standard doesn't exist yet.

**Why it matters:** Self-bootstrapping requires the AI to understand the template contract well enough to produce conforming output. If the contract is undefined, the AI is generating into a void. The "closest match" RAG approach will produce outputs that look similar but may violate unstated structural assumptions.

**Suggested fix:** Defer self-bootstrapping (Day 6) until the template standard is battle-tested with at least 3 features built manually (Days 2-4). Only then can you evaluate whether AI can reliably extend the pattern. Gate self-bootstrapped variants behind human review for the first 20 generated variants to calibrate quality.

---

## 2. Tailwind 4 Color System -- The Plan Is Wrong

### 2.1 `tailwind.config.ts` Does Not Exist in Tailwind 4

**What's wrong:** The plan shows this config:

```typescript
// tailwind.config.ts (in generated projects)
import colors from 'tailwindcss/colors';
export default {
  theme: {
    extend: {
      colors: {
        primary: colors.violet,
      }
    }
  }
}
```

This is Tailwind **v3** configuration syntax. Tailwind v4 eliminated `tailwind.config.ts` entirely. Configuration is done in CSS using `@theme` blocks. The current codebase (`src/generators/styles.ts`) already does this correctly -- it generates CSS with `@theme inline` blocks and CSS custom properties. The plan proposes reverting to an approach that doesn't work in TW4.

**Why it matters:** This is a fundamental technical error in the plan. If implemented as written, generated projects will not compile. Tailwind v4 will not read a `tailwind.config.ts` file (unless you use the legacy compatibility package `@tailwindcss/upgrade`, which the plan doesn't mention and shouldn't rely on).

**Evidence from the existing codebase:** `src/generators/styles.ts` lines 156-188 already use `@theme inline` with `--color-primary-*` custom properties mapped via `var()`. This is the correct TW4 approach. The plan would discard working code for a broken approach.

**Suggested fix:** Keep the current CSS-first approach. The color system should remain as CSS custom properties declared in `:root` and mapped to Tailwind tokens via `@theme inline`. To swap palettes, generate a different set of CSS variable values -- not a different JS config file. Update the plan to reflect this. The claim "no custom CSS variable generation" directly contradicts how Tailwind 4 works.

### 2.2 `colors.violet` Gives You Tailwind's Palette, Not the User's

**What's wrong:** Even if this were TW3, `primary: colors.violet` maps `primary` to Tailwind's built-in violet palette. But the current factory generates custom palettes from arbitrary hex inputs using `src/colors/palette.ts`. The user provides `#6d28d9` and gets a computed 50-950 scale. With the plan's approach, you'd be limited to Tailwind's ~22 built-in color palettes. No custom hex input. No brand-color-derived palettes.

**Why it matters:** This is a regression from the current system. The existing `generateScale()` function in `palette.ts` can produce a scale from any hex color. The plan would restrict users to pre-built Tailwind palettes only, which defeats the purpose of a configurable factory.

**Suggested fix:** Keep `palette.ts`. Generate custom scales from user-provided hex values. Emit them as CSS custom properties in `globals.css` via `@theme inline`, exactly as the current `styles.ts` does.

### 2.3 Token Names Like `bg-primary-850` Will Silently Fail

**What's wrong:** The plan doesn't address what happens when a skin references a Tailwind class that doesn't correspond to a defined token. The standard scale is `50, 100, 200, ..., 900, 950`. If a skin template uses `bg-primary-850` or `text-neutral-375`, Tailwind will not generate that class. The component will render with no background/text color, and there will be no build-time error.

**Why it matters:** AI-generated skins are especially prone to this. The AI might interpolate between existing scale steps and produce invalid token references. With 50-100 skins, many potentially AI-generated, the risk of phantom token references is high.

**Suggested fix:** Add a post-generation lint step that extracts all Tailwind class names from generated `.tsx` files and validates them against the defined token set. Flag any class that references an undefined color step.

---

## 3. Autonomous Loop Feasibility

### 3.1 AI Cannot Reliably Evaluate "Design Quality" from Screenshots

**What's wrong:** The design loop claims to "evaluate design quality (contrast, spacing, visual hierarchy)" from a screenshot. But:
- **Contrast checking** requires pixel-level color analysis, not visual description. WCAG AA/AAA compliance needs exact color values compared against formulas. An LLM looking at a screenshot cannot compute contrast ratios.
- **Spacing evaluation** is subjective. "Too much padding" vs "clean whitespace" is a matter of taste, not a measurable criterion.
- **Visual hierarchy** is context-dependent. A bold headline is appropriate for a landing page but not for a settings form.

**Why it matters:** Without objective quality criteria, the design loop will either (a) always approve, producing no value, or (b) iterate endlessly based on subjective assessments that drift with each evaluation. There's no convergence guarantee.

**Suggested fix:** Replace subjective evaluation with measurable checks: (1) Use a headless accessibility checker (axe-core via Playwright) for contrast ratios, (2) validate that interactive elements meet minimum touch-target sizes, (3) check that text is readable (font-size >= 14px for body, >= 12px minimum). Save subjective design review for human curation sessions.

### 3.2 The Test Harness Bootstrap Problem

**What's wrong:** The test loop assumes Playwright can interact with a dynamically generated component. But:
1. The component doesn't exist until AI generates it
2. It needs to be written to disk, imported by the harness, and the dev server needs to pick it up via HMR
3. The test needs to know what elements to interact with (form fields, buttons, etc.) -- but these are generated dynamically, so test selectors can't be pre-written

**Why it matters:** This isn't a test -- it's a test generator that needs another AI to write test assertions based on the generated component. You're stacking two AI inference steps (generate component, generate test), and if either fails, the loop breaks.

**Suggested fix:** Require variants to declare their testable contract in `variant.json`: a list of expected DOM elements with `data-testid` attributes (e.g., `email-input`, `submit-button`, `error-message`). Variants must include these `data-testid` attrs. Tests are written against the contract, not the implementation.

### 3.3 Dev Server Startup Overhead Is Prohibitive

**What's wrong:** The plan says the design loop "mounts a component in a minimal Next.js test harness" and "starts local dev server." Next.js dev server cold start is 3-8 seconds. With HMR, subsequent component swaps are ~1-2 seconds. But the plan implies starting a fresh server per iteration. At 5-10 iterations per skin, with 50-100 skins per component, this is:
- Cold start per skin: ~5 seconds
- Iterations per skin: ~7 average
- Total for 50 skins of one feature: 50 * (5 + 7*2) = ~950 seconds = ~16 minutes just for dev server overhead

**Why it matters:** 16 minutes per feature, times 8 features, is over 2 hours of pure dev-server waiting. This doesn't include AI inference time, screenshot processing, or skin generation time. The actual wall clock time for Day 8's scope is likely 8+ hours of compute.

**Suggested fix:** Keep one persistent dev server running. Write components to a watched directory. Use HMR for hot-swapping. Only restart the server if it crashes. Better yet, use a lighter harness (Vite with React, not full Next.js) since you're testing component rendering, not server-side features.

### 3.4 The `/loop` Skill Mismatch

**What's wrong:** The plan mentions using the `/loop` skill to "run a command every N minutes." But the design loop is a multi-step process: generate skin -> write file -> wait for HMR -> take screenshot -> evaluate -> decide to iterate or accept. This is a stateful workflow, not a single command. The `/loop` skill runs a static command repeatedly -- it doesn't manage multi-step workflows with branching logic.

**Why it matters:** Shoehorning a stateful workflow into a periodic command runner will produce a brittle system. Each loop invocation would need to determine where it left off, what state the harness is in, and what to do next. This is an orchestrator, not a cron job.

**Suggested fix:** Build the design loop as a proper async workflow (a TypeScript function with `await` steps), not as a `/loop` skill invocation. The CLI command (`appfactory design-loop`) should orchestrate the full workflow in a single long-running process.

---

## 4. Day-by-Day Feasibility

### 4.1 Day 2: Feasible (With Caveats)

**Scope:** Variant/skin Zod schemas + update catalog + 3 variants + 3 skins for auth-login.

**Assessment:** Achievable if the variants are extracted from existing `generators/auth.ts` output (which the plan suggests). The schemas are small. The main risk is that the "component template standard" isn't defined until Day 3, so Day 2 variants are written without knowing the final format. You'll likely rewrite them on Day 3.

**Verdict:** Feasible but expect rework.

### 4.2 Day 3: Severely Over-Scoped

**Scope:** "Define component template standard" + build `design-system/` feature with button (5 variants), card (3), input (3), badge (3) = 14 variants + "3-5 skins per component" = 12-20 skins + Tailwind color config generator.

**Assessment:** 14 variant `.tsx` files + 12-20 skin `.tsx` files = 26-34 files of non-trivial React code. Each variant needs to be a complete, working component with proper TypeScript interfaces, Tailwind classes, and exported props. Each skin needs to be a visual treatment that works with the variant. Plus defining the template standard (a design decision that could take half a day alone). Plus building the color config generator.

**Verdict:** This is 2-3 days of work compressed into one. You're asking for 30+ production-quality React components in a day. Even if they're small, the testing and iteration cycle for visual components (does this actually look right?) adds significant time.

**Fix:** Split into Day 3a (template standard + button variants/skins) and Day 3b (card, input, badge + color generator).

### 4.3 Day 4: Over-Scoped and Under-Specified

**Scope:** Build `crud-table/` (5 variants, 3 skins) + `crud-form/` (4 variants, 3 skins) + build the "generation engine."

**Assessment:** The generation engine is the core of the entire system -- it takes variant + skin + context and produces a working component via AI. This is essentially building a code generation pipeline with: template loading, context assembly, AI prompt construction, output validation, file writing, and error handling. This alone is a full day (or more). Adding 9 variants and 6 skins on top is unrealistic.

**Verdict:** The generation engine is Day 4. CRUD features are Day 5.

**Additional problem:** The CRUD variants need backend code (API routes, Prisma schema fragments), but the plan only addresses `.tsx` UI files. See Section 5.1.

### 4.4 Day 5: Depends on Day 4 Actually Working

**Scope:** Full composition pipeline + CLI `compose` command + `dashboard-stats/` feature.

**Assessment:** The composition pipeline (resolve dependencies, generate each component, assemble into project) is architecturally complex. It needs to: resolve a dependency graph, invoke the generation engine for each feature, merge Prisma schemas, combine middleware configurations, wire up routes, install dependencies, and produce a buildable project. This is the second most complex piece of the system (after the generation engine itself).

**Verdict:** If Day 4 slips (and it will), Day 5 becomes impossible. The composition pipeline alone is 1-2 days.

### 4.5 Day 8: Absurdly Over-Scoped

**Scope:** Build two autonomous loop systems (design loop + test loop) + a test harness project + 4 CLI commands + cron integration.

**Assessment:** Let's enumerate what's actually being built:
1. `src/loops/design-loop.ts` -- Playwright integration, screenshot capture, AI evaluation, iterative refinement loop, quality criteria evaluation, file writing, metadata updates
2. `src/loops/test-loop.ts` -- Playwright interaction flows, mock data generation, assertion evaluation, iterative fix loop
3. `harness/` -- An entire Next.js project with dynamic routing, component loading, theme providers, Tailwind configuration
4. 4 new CLI commands with argument parsing
5. Cron/schedule integration

**Verdict:** This is a full week of work. The Playwright integration alone (starting browsers, navigating, screenshotting, evaluating) requires careful error handling for browser crashes, timeouts, and rendering race conditions. Building a "minimal Next.js app" is never minimal -- it needs package.json, tsconfig, app router setup, dynamic imports, error boundaries, etc.

**Fix:** Day 8 = test harness project only. Day 9 = design loop. Day 10 = test loop. Day 11 = CLI commands + cron. Or: cut the autonomous loops from the initial scope entirely and add them as a Phase 2 after the core factory is proven.

---

## 5. Missing Pieces

### 5.1 No Backend Code Model

**What's wrong:** The variant/skin model is entirely frontend-focused (`.tsx` files). But CRUD features require:
- Prisma schema fragments (model definition, relations, indexes)
- API route handlers (GET/POST/PUT/DELETE with Zod validation)
- Server-side data fetching (server components with Prisma queries)
- Seed data scripts

The existing `generators/auth.ts` generates 6 files including `auth.config.ts`, `auth.ts`, middleware, API routes, and type declarations. The existing `generators/model-pages.ts` generates server components with Prisma queries. None of this fits in the variant/skin model.

**Why it matters:** The plan's Open Design Decision #3 acknowledges this ("Do backend variants live alongside UI variants, or in a separate `server/` directory?") but it's listed as an open question, not a solved problem. Yet Days 4-5 require building CRUD features that depend on backend code. You can't build the CRUD feature without answering this first.

**Suggested fix:** Define a `backend/` directory in the feature structure with its own variant model. Backend variants should include: Prisma schema fragment, API route templates, server component data-fetching patterns. These need their own metadata schema (`backend-variant.json`) with fields like `prismaModels`, `apiEndpoints`, `envVars`, `middleware`.

### 5.2 No Project Assembly / Wiring

**What's wrong:** The plan mentions a "composition engine" and an `assembler.ts` file, but the detailed tasks never explain how independently generated components get wired into a working Next.js project. Specifically:
- Who creates the root `layout.tsx` that wraps the app in providers (ThemeProvider, SessionProvider)?
- Who creates the `(portal)` and `(public)` route groups?
- Who merges multiple Prisma schema fragments into a single `schema.prisma`?
- Who generates the combined `middleware.ts` that protects all relevant routes?
- Who creates `package.json` with the union of all features' dependencies?
- Who creates `next.config.ts`?

The current factory handles all of this in `bootstrap.ts` and the various generators. The plan doesn't show the equivalent for the new system.

**Why it matters:** You can have beautiful individual components, but if they can't be assembled into a running app, the factory produces nothing usable.

**Suggested fix:** Day 5's "composition pipeline" needs to be broken out into explicit tasks: (1) project scaffold (Next.js boilerplate, tsconfig, package.json), (2) schema assembly (merge Prisma fragments), (3) route assembly (create App Router structure), (4) middleware assembly (merge auth checks), (5) layout assembly (root layout, portal layout, public layout), (6) dependency resolution (merge npm dependencies, detect conflicts).

### 5.3 No Shared State / Context Strategy

**What's wrong:** Independently generated components need to share runtime state:
- Auth session (multiple components need `useSession()` or server-side `auth()`)
- Theme context (dark/light mode toggle affects all components)
- Navigation state (sidebar highlights current route)
- Toast/notification context (actions in any component can trigger notifications)

The plan treats each component as an independent unit, but in a running Next.js app, they must share React context providers, global state, and utility functions.

**Why it matters:** If the dashboard component imports `auth` from `@/lib/auth` and the sidebar component also imports from `@/lib/auth`, they both need that file to exist and export the same API. The generation engine must ensure all components agree on shared imports.

**Suggested fix:** Define a set of "core modules" that every generated project includes regardless of selected features: `lib/auth.ts`, `lib/prisma.ts`, `lib/utils.ts`, `lib/motion.ts`, `components/providers.tsx`. These are not feature-specific -- they're project infrastructure. The assembler must generate these before any feature components.

### 5.4 No Routing Strategy

**What's wrong:** The plan generates individual page components but doesn't address how they're placed in the Next.js App Router file system. Next.js uses file-system-based routing. A generated dashboard page must be at exactly `src/app/(portal)/dashboard/page.tsx`. A login page must be at `src/app/(public)/login/page.tsx`. Who decides these paths? Who handles conflicts if two features want to generate a page at the same path?

**Why it matters:** The current factory (`model-pages.ts`, line 133-146) explicitly constructs paths like `src/app/(portal)/${model.slug}/page.tsx`. The new plan's generation engine must do the same, but the variant/skin model doesn't include routing information.

**Suggested fix:** Add a `route` field to variant metadata: the App Router path where this component should be mounted. Add conflict detection in the assembler -- if two features claim the same route, fail loudly.

### 5.5 No Error Handling / Recovery Strategy

**What's wrong:** The plan has no mention of what happens when:
- AI generation produces invalid TypeScript
- Two features have conflicting npm dependency versions
- A Prisma schema merge produces an invalid schema
- The composed project fails `npm run build`
- The design loop's Playwright browser crashes mid-iteration

**Suggested fix:** Define error categories and recovery strategies: (1) generation errors -> retry with different prompt, (2) dependency conflicts -> use `npm-check-updates` compatibility mode, (3) schema errors -> validate with `prisma validate` before writing, (4) build failures -> roll back last generated component and report, (5) browser crashes -> restart browser, retry current iteration.

---

## 6. Technical Risks

### 6.1 Import Path Management Across Generated Components

**What's wrong:** Generated `.tsx` files need to import from:
- Other generated components (`@/components/ui/button`)
- Shared libraries (`@/lib/auth`, `@/lib/prisma`)
- Node modules (`framer-motion`, `lucide-react`)
- Relative paths for co-located files (`./dashboard-client`)

Each variant template hardcodes these import paths. But the import targets depend on what other features are selected. If the `design-system` feature isn't included, importing `@/components/ui/button` will fail. If `auth-credentials` isn't included, importing `@/lib/auth` will fail.

**Why it matters:** The dependency graph in `feature.json` (`requires: ["auth-credentials"]`) declares feature-level dependencies, but it doesn't validate import-level dependencies. A variant might import a component that its feature doesn't declare as a dependency.

**Suggested fix:** Add an import validation step: after generation, parse all imports in generated files, resolve them against the project's file system and `node_modules`, and fail if any import is unresolvable. Cross-reference against the feature dependency graph to catch undeclared dependencies.

### 6.2 Tailwind Class Purging in Generated Components

**What's wrong:** Tailwind v4 uses automatic content detection (it scans source files for class names). But:
- If a variant template uses dynamic class construction (`className={`bg-primary-${shade}`}`), the class won't be detected and won't be included in the CSS bundle.
- If a skin uses classes that are semantically valid but not in the standard Tailwind set (e.g., custom utilities from `globals.css` like `glass`, `glass-strong`), they need to be in a file that Tailwind scans.

**Why it matters:** Components that look fine in development (where Tailwind generates all classes on-the-fly) may break in production (where unused classes are purged). This is especially dangerous because the failure is silent -- the component renders but with missing styles.

**Suggested fix:** Ban dynamic class construction in variant/skin templates. All Tailwind classes must be literal strings. Add a lint rule that detects template literal class names. For custom utilities (`glass`, etc.), ensure they're defined in `globals.css` which is always included.

### 6.3 Version Drift Between Templates

**What's wrong:** If skins and variants are written (or generated) at different times, they may rely on different versions of React, Next.js, or Tailwind APIs. For example:
- A skin written today uses `React.use()` (React 19)
- A variant written 3 months ago uses `React.useEffect()` with a cleanup pattern that changed in React 19
- A new skin uses Tailwind v4.1's new `@starting-style` support
- An old variant uses the deprecated `@apply` directive

**Why it matters:** The plan proposes autonomous skin generation that continuously adds new skins. Over time, the library will contain templates written against different API surfaces. Composing an old variant with a new skin (or vice versa) may produce incompatible code.

**Suggested fix:** Pin framework versions in the feature manifest. Add a `compatibility` field: `{ react: ">=19.0", nextjs: ">=15.0", tailwind: ">=4.0" }`. The assembler should check compatibility before composing. Run a periodic "library upgrade" pass that updates all templates to the latest framework versions.

### 6.4 The Existing Codebase Gets Abandoned, Not Migrated

**What's wrong:** The current factory has working code:
- `src/generators/auth.ts` -- generates 6 auth-related files with proper NextAuth v5 configuration
- `src/generators/model-pages.ts` -- generates server/client component pairs with Prisma queries
- `src/generators/styles.ts` -- generates a complete CSS system with dark mode, glassmorphism utilities, and proper TW4 `@theme inline` integration
- `src/scaffold/bootstrap.ts` -- handles project scaffolding and dependency installation
- `src/colors/palette.ts` -- generates custom color scales from hex inputs

The plan says Day 7 will build `configToComposePlan()` for backward compatibility, but the detailed tasks don't show how the existing generator logic gets preserved or migrated into the variant/skin model. The auth generator alone produces 174 lines of carefully constructed code including middleware, JWT callbacks, role-based access control, and type declarations. This needs to be decomposed into variants, not rewritten from scratch.

**Why it matters:** Discarding working code to rebuild it in a new architecture is high-risk. The existing generators encode domain knowledge (how NextAuth v5 callbacks work, how Prisma adapters are configured, how middleware matchers are constructed) that will be lost if not explicitly migrated.

**Suggested fix:** Day 2's task of "extract/adapt from existing `generators/auth.ts` output" is the right instinct but needs more structure. Create a migration checklist: for each existing generator, list every generated file, document its purpose, and map it to the new variant/backend-variant model. Verify that the new system can produce equivalent output before removing the old generators.

---

## 7. Summary of Critical Findings

| # | Finding | Severity | Impact |
|---|---------|----------|--------|
| 2.1 | Tailwind 4 does not use `tailwind.config.ts` -- plan's color system is wrong | **CRITICAL** | Generated projects will not compile |
| 2.2 | `colors.violet` restricts palette to Tailwind built-ins -- regression from current custom palette generation | **HIGH** | Loses brand-color customization capability |
| 5.1 | No backend code model for CRUD features | **HIGH** | Cannot build CRUD features as planned |
| 5.2 | No project assembly/wiring strategy | **HIGH** | Individual components can't become a running app |
| 4.5 | Day 8 is 4-5 days of work | **HIGH** | Schedule will collapse |
| 4.2 | Day 3 is 2-3 days of work | **MEDIUM** | Schedule will slip early |
| 1.1 | Variant/skin cartesian product doesn't hold | **MEDIUM** | Skin compatibility matrix needed |
| 1.2 | AI generation has no quality gate | **MEDIUM** | Broken components will enter the library |
| 5.3 | No shared state/context strategy | **MEDIUM** | Components won't interoperate at runtime |
| 6.1 | No import path validation | **MEDIUM** | Generated components may reference non-existent files |
| 3.1 | AI can't reliably evaluate design quality from screenshots | **MEDIUM** | Design loop may not converge |
| 6.4 | Existing generator code abandoned, not migrated | **MEDIUM** | Domain knowledge lost |
| 1.3 | 50-100 skins is unmaintainable | **LOW** | Maintenance burden without proportional value |
| 6.3 | Version drift across templates | **LOW** | Long-term compatibility risk |

### Recommended Action

1. **Fix the Tailwind 4 color system immediately.** The plan's approach will produce non-compiling projects. Keep the current `@theme inline` approach.
2. **Define the backend variant model before Day 4.** You cannot build CRUD features without it.
3. **Re-scope Days 3, 4, 5, and 8.** The current schedule has at least 8-10 days of work compressed into 4 calendar days.
4. **Add post-generation validation** (TypeScript compilation, import resolution, Tailwind class verification) before any component enters the library.
5. **Define the project assembly pipeline explicitly** -- this is the hardest engineering problem in the system and it's currently a one-line bullet point.
