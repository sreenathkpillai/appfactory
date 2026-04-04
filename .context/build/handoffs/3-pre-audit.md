# Phase 3 Pre-Audit: Devil's Advocate

**Phase:** 3 (Tasks 5-6)
**Status:** Task 5 complete, Task 6 in progress
**Date:** 2026-04-03
**Audit type:** Pre-audit, adversarial

---

## 1. Are 8 Variants the Right Number for design-system?

**Plan:** button (3 variants), card (2), input (2), badge (1) = 8 total

### CRITICAL -- Badge with only 1 variant is meaningless in the variant system

The entire architecture exists so AI can choose between functional alternatives. A badge with 1 variant offers no choice. Either:
- Add at least 2 badge variants (e.g., `status-badge`, `count-badge`, `notification-badge`), or
- Remove badge from the variant system entirely and make it a static file in `design-system/server/` or `_shared/`

A "variant" that is the only option is just a component. Don't cargo-cult the architecture where it adds no value.

### HIGH -- Missing critical UI primitives

The plan lists Button, Card, Input, Badge. Missing from the design system:
- **Select/Dropdown** -- every CRUD form needs selects. The existing `generators/components.ts` doesn't generate one, but the crud-form feature (Phase later) will need it.
- **Dialog/Modal** -- confirmations, delete dialogs, detail views all need modals. Current generated apps use browser `confirm()`.
- **Table** -- crud-table is a separate feature, but a base table primitive should live in design-system.

These don't necessarily need to be in Phase 3 (they can come later), but the plan has no mention of them anywhere. If design-system is supposed to be the component library, it's missing fundamental pieces.

### MEDIUM -- 3 button variants may be over-splitting

The existing button in `generators/components.ts` is a single CVA-based component with `variant` and `size` props. This is one component, not three. What would 3 button "variants" in the new system be?

Options:
- `cva-button` (current approach with variant prop), `icon-button` (icon-only), `button-group` (grouped buttons)
- `primary-button`, `outline-button`, `ghost-button` -- but this is what CVA variants handle internally

The concern: **a CVA-based component with internal variants is NOT the same thing as the feature variant system.** The word "variant" means two completely different things:
1. **Feature variant** = a different functional implementation of a feature (email-password vs social-oauth)
2. **CVA variant** = a style variant prop within a single component

If the 3 button "variants" are just 3 different CVA variant sets (e.g., one with gradients, one flat, one outlined), those are really **skins** for the button, not feature variants. This is the core conceptual confusion -- see finding #2 below.

---

## 2. Is the Variant/Skin Split Correct for UI Primitives?

### CRITICAL -- The variant/skin model breaks down for atomic UI components

For auth-login, the split makes perfect sense:
- **Variant** = functional behavior (email-password form vs social OAuth buttons vs hybrid)
- **Skin** = visual wrapper (glassmorphism background vs minimal card vs split-screen layout)

The variant owns interaction logic. The skin owns layout and decoration. The skin wraps the variant via `children`. Clean separation.

**For a Button component, this model collapses.** A button's "function" is: it's a button. You click it. The "variant" in the feature sense would be... what? A button that does something different when clicked? That's not a design-system concern.

The real variation in buttons is visual: gradient vs flat vs outline vs ghost. But that's what CVA handles internally. And the "skin" concept (a layout wrapper via `children`) makes no sense for a button -- you don't wrap a button in a layout shell.

**The conceptual split for design-system should be different:**
- **Variant** = the component's API shape and internal structure (e.g., `cva-button` with props vs `icon-button` with different DOM structure vs `split-button` with dropdown)
- **Skin** = the CSS treatment applied across ALL components uniformly (glassmorphism cards use `glass` class, brutalist cards use hard shadows and borders)

But that means skins for design-system need to modify ALL components, not wrap them. A skin file that receives `children` and wraps it in a layout is meaningless for `<Button>`. The skin needs to be a CSS file or a set of CVA variant overrides, not a TSX wrapper.

**Possible resolutions:**
1. Design-system skins are CSS-only (`.css` files with class overrides), not TSX wrappers
2. Design-system skins provide CVA variant maps that components consume
3. Design-system doesn't use the skin system at all -- skins only apply to page-level features (auth-login, dashboard, etc.)

Option 3 is the most honest. The component standard doc defines skins as "layout and visual treatment wrappers with `children`" -- that only makes sense for page-level features.

### HIGH -- The component standard doc does not address this

`docs/component-standard.md` section 5 (Skin Files) says:

> "Skins provide layout and visual treatment. They wrap a variant via `children` and own the outer shell: background, card shape, spacing, decorative elements."

This works for auth-login. It does NOT work for Button, Input, Card, or Badge. The standard needs a second model for component-level features, or an explicit exemption.

---

## 3. Do the 3 Skin Choices Cover Enough Ground?

**Plan:** clean-modern, glassmorphism, brutalist

### MEDIUM -- Missing the "corporate/enterprise" aesthetic

Three skins cover modern/trendy (glassmorphism), clean/safe (clean-modern), and edgy/distinctive (brutalist). Missing:
- **Corporate/enterprise** -- subtle, muted, no-nonsense. Think Salesforce, Workday. This is the most common real-world need.
- **Playful/rounded** -- soft shadows, rounded corners, pastel-friendly. Think Notion, Linear.

Three is a reasonable starting point, but the choices skew toward designer preferences rather than market demand. Corporate enterprise apps are the bulk of the CRUD app use case.

### LOW -- "Brutalist" is niche

Brutalist design is polarizing and rarely appropriate for business applications. It's fine as a library offering for differentiation, but it's the 3rd skin out of 3. If you only had 3 slots, brutalist is a risky use of one of them. Counter-argument: having a visually extreme option helps validate that the skin system actually works across styles, which is valuable for Phase 3 as a proof point.

---

## 4. Structural Issues in auth-login That Should Be Fixed Before design-system

### CRITICAL -- No `data-testid` attributes in any variant

The component standard (Task 5, section 3) explicitly requires `data-testid` attributes on all key interactive elements. Example from the standard:

```tsx
<div data-testid="<feature-id>-container">
  <form data-testid="<feature-id>-form">
    <input data-testid="<feature-id>-email-input">
    <button data-testid="<feature-id>-submit">
  </form>
  <div data-testid="<feature-id>-error">
</div>
```

None of the 3 auth-login variants have ANY `data-testid` attributes. Zero. The standard also says `variant.json` should include a `testIds` array -- it doesn't (and the Zod schema doesn't even define this field).

If design-system is built as the second reference feature and also lacks testids, the pattern becomes "ignore this part of the standard." Fix auth-login first.

### HIGH -- Token mismatches between variants and color system

Auth-login variants use tokens that don't exist in `color-config.ts`:
- `bg-surface-hover` -- not defined
- `bg-surface-alt` -- not defined (used in minimal-centered skin)
- `text-text-muted` / `placeholder:text-text-muted` -- not defined (color system has `text-text-tertiary`)

The component standard lists `bg-surface-hover` and `text-text-muted` as required token patterns (section 3, "Tailwind tokens -- required patterns"). But `color-config.ts` doesn't generate these tokens. The standard and the color system disagree.

This must be reconciled before design-system is built:
- Either update `color-config.ts` to define the missing tokens
- Or update the component standard to use the tokens that actually exist

### MEDIUM -- Parameters declared but not wired

`feature.json` declares `loginHeading`, `loginSubheading`, `appName` parameters, but variant files hardcode "Welcome back" and "Sign in to your account". This means the parameterization story is untested. If design-system also declares parameters but doesn't wire them, the pattern of "declare but don't implement" becomes the norm.

### MEDIUM -- `auth.config.ts` uses unsafe type casts

```ts
const role = (auth?.user as unknown as Record<string, unknown>)?.role;
```

This appears 3 times across auth.config.ts and admin-auth.ts. The `provides.files` list includes `src/types/next-auth.d.ts` but no such file exists in the server directory. The type augmentation file is declared as an output but never created.

---

## 5. Does the Component Standard Match What Was Built in auth-login?

### Compliance Matrix

| Standard Requirement | auth-login Status | Verdict |
|---------------------|-------------------|---------|
| `"use client"` on line 1 of variants | All 3 variants have it | PASS |
| One default export per variant file | All 3 comply | PASS |
| PascalCase export name from variant id | `EmailPasswordLogin` (not `EmailPasswordBasicLogin`), `SocialOAuthLogin`, `HybridLogin` | PARTIAL -- email-password-basic export should be `EmailPasswordBasicLogin` per standard, actual is `EmailPasswordLogin` |
| No relative imports (use `@/` alias) | Variants have no `@/` imports at all -- they only import from external packages | PASS (vacuously) |
| No direct prisma imports | None present | PASS |
| Tailwind semantic tokens only | Uses `text-text-muted` (undefined), `bg-surface-hover` (undefined) | FAIL |
| `data-testid` on all key elements | Zero testids in any variant | FAIL |
| Skin has `children: ReactNode` prop | All 3 skins have it | PASS |
| Skin has no `"use client"` directive | All 3 skins lack it | PASS |
| Skin has no feature logic | All 3 skins are pure layout | PASS |
| Skin extra props are optional with defaults | split-screen has `appName` and `tagline` with defaults | PASS |
| variant.json has `testIds` field | Not present in any entry | FAIL |
| Server static files use `@/` imports | `auth.ts`, `admin-auth.ts`, `route.ts` all use `@/` | PASS |
| Fragment files are valid TS on their own | `middleware.fragment.ts` is valid standalone | PASS |
| Prisma fragments: one model per file | `user.prisma` has one model | PASS |

### Summary

auth-login passes 11 of 15 standard checks. The 4 failures are:

1. **CRITICAL** -- No `data-testid` attributes (standard section 3)
2. **CRITICAL** -- No `testIds` in variant.json (standard section 4)
3. **HIGH** -- Undefined tokens used (`text-text-muted`, `bg-surface-hover`, `bg-surface-alt`)
4. **LOW** -- Export name doesn't match naming convention (`EmailPasswordLogin` vs expected `EmailPasswordBasicLogin`)

---

## Recommendations Before Proceeding with Task 6

### Must-fix (blocking)

1. **Add `testIds` to variant-schema.ts** and add the field to all auth-login variant.json entries. Then add `data-testid` attributes to all 3 variant TSX files.

2. **Reconcile token vocabulary.** Pick one set of names and update both `color-config.ts` and the component standard. Either:
   - Add `--surface-hover`, `--surface-alt`, `--text-muted` to color-config.ts, OR
   - Update the standard and auth-login variants to use `--text-tertiary` instead of `--text-muted`

3. **Decide the design-system variant/skin model BEFORE building it.** The page-level skin-wraps-variant model does not apply to atomic components. Document the decision in an ADR. Options:
   - Design-system uses `hasVariants: true, hasSkins: false` (skins don't apply to primitives)
   - Design-system skins are CSS override files (new skin type, requires schema update)
   - Design-system skins are component wrapper sets (one skin file per component per skin -- 8 variants x 3 skins = 24 files)

### Should-fix (improves quality)

4. **Create `core-nextjs` feature stub** so catalog validation passes with the full feature set.

5. **Wire at least one parameter** in auth-login to prove the parameterization pattern works before replicating it in design-system.

6. **Create `next-auth.d.ts`** in auth-login/server/ since it's declared in provides.files but missing.

---

## Risk Assessment for Phase 3

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|------------|
| Variant/skin model doesn't fit design-system | HIGH | HIGH | Decide model before implementation |
| Token mismatches propagate to design-system | HIGH | MEDIUM | Fix color-config.ts first |
| No testids becomes the accepted pattern | HIGH | MEDIUM | Fix auth-login, update schema |
| 8 variants x 3 skins = 24+ files | MEDIUM | LOW | Acceptable if model is right; wasteful if wrong |
| Brutalist skin too niche for reference feature | LOW | LOW | Validates the system, acceptable tradeoff |
