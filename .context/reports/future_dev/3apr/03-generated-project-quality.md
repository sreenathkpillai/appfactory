# Cycle 03 — Generated Project Quality Analysis

**Focus:** Inspecting the compose output for UI/UX and backend gaps

## Generated Project Quality

### What's Good
- **Color system:** Full 50-950 scales for primary/secondary/accent/neutral, dark mode, @theme inline. Looks professional.
- **Root layout:** ThemeProvider, Plus Jakarta Sans font, proper metadata
- **Portal layout:** Auth check with redirect, sidebar slot, correct structure
- **Prisma schema:** Clean User model, correct generator config with Neon adapter
- **Auth stack:** auth.ts, auth.config.ts, admin-auth.ts, middleware.ts all present and correct
- **utils.ts:** cn(), slugify(), formatDate() — the essentials

### What's Missing (Backend)
1. **`src/lib/prisma.ts`** — Prisma client singleton with Neon adapter. Every feature needs this. Should be in core-nextjs or _shared.
2. **`src/lib/motion.ts`** — Framer Motion presets (fadeIn, slideUp, stagger). Landing page and dashboard variants import these.
3. **`src/types/next-auth.d.ts`** — Type augmentation for session.user.id and role. Declared in provides but not generated.
4. **No seed.ts** — prisma/seed.ts for admin user. Auth-login declares it in provides.files but assembler doesn't copy it.

### What's Missing (UI/UX)
1. **No UI components in output** — Button, Card, Input, Badge are in generation-manifest.json but not actually written. The assembler punts them to "AI generation needed." Fix: copy variant TSX files directly for design-system when no variant is specified.
2. **No pages** — No dashboard page, no landing page, no login page in the output. These are marked as needing generation.
3. **No sidebar** — sidebar-nav is selected but no component written.

### Architecture Gap: Direct Copy vs AI Generation
The assembler creates a generation-manifest.json listing components that need AI generation. But for many cases, the variant TSX files can be copied directly:
- `features/design-system/variants/button-gradient.tsx` → `src/components/ui/button.tsx`
- `features/auth-login/variants/email-password-basic.tsx` → `src/app/(public)/login/page.tsx`

This should be a "fast path" in the assembler — if a variant is selected and the target path matches, copy it directly. AI generation is only needed when combining variant + skin.

### Improvement Priority
1. **HIGH:** Add prisma.ts, motion.ts, next-auth.d.ts to template or _shared feature
2. **HIGH:** Implement direct-copy path in assembler for variant files
3. **MEDIUM:** Add seed.ts generation to auth features
4. **MEDIUM:** Theme-toggle and animated-counter should be in design-system variants (they are in provides.components)
5. **LOW:** Validate that the generated project actually runs `next build` successfully

## Next Steps
- Fix the missing lib files (add to template)
- Implement variant direct-copy in assembler
- Test `next build` on the generated project
