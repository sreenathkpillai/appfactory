# Phase 3 Post-Audit: Devil's Advocate

**Phase:** 3 (Tasks 5-6)
**Status:** Complete
**Date:** 2026-04-03
**Audit type:** Post-audit, adversarial

---

## Pre-Audit Remediation Verification

Before Task 6 (design-system), several pre-audit findings were addressed. Verification:

| Pre-Audit Finding | Status | Evidence |
|---|---|---|
| Add `testIds` to variant-schema.ts | FIXED | `testIds: z.array(z.string()).min(1, ...)` present in schema |
| Add `data-testid` to auth-login variants | FIXED | All 3 variants have testids matching variant.json declarations |
| Add `testIds` to auth-login variant.json | FIXED | All 3 entries have `testIds` arrays with 6-8 entries each |
| Fix token mismatches in color-config.ts | FIXED | `--surface-hover`, `--surface-alt`, `--text-muted` now present in color-config.ts |
| Decide variant/skin model for design-system | FIXED | `hasSkins` omitted from feature.json (defaults to false), skins are page-level only |

---

## Audit Findings

### 1. CRITICAL -- All 9 Variants Use Named Exports Instead of Default Exports

The component standard (section 3) explicitly states:

> "**Exports:** One default export per file. No named exports."

Every single design-system variant uses named exports exclusively. Zero use `export default`. Examples:

- `button-gradient.tsx`: `export { ButtonGradient, buttonVariants };`
- `card-glass.tsx`: `export { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter };`
- `badge-pill.tsx`: `export { BadgePill, badgeVariants };`

This is a 100% failure rate against a clearly stated standard requirement. The generation engine expects `export default function MyComponent()` -- named exports will break any import that does `import Component from "./component"`.

Additionally, several variants export supplementary items (`buttonVariants`, `BadgePillProps`, `ButtonGradientProps`) which are also explicitly prohibited by "No named exports."

**Impact:** The generation engine cannot use standard default import syntax. Every consumer must use `import { Component } from` instead of `import Component from`. This is not a style preference -- it changes the contract.

**Fix:** Convert all 9 variants to use `export default` for the primary component. If `buttonVariants` and type exports are needed by consumers, the standard needs to be updated to allow them, or they need to move to a separate file.

---

### 2. HIGH -- button-gradient.tsx Uses Non-Semantic Color Token `red-600/700/800`

The danger variant in `button-gradient.tsx` uses Tailwind's default `red-*` scale:

```tsx
"bg-gradient-to-r from-error to-red-600",
"hover:from-red-600 hover:to-red-700 hover:shadow-lg hover:shadow-error/30",
"active:from-red-700 active:to-red-800",
```

The component standard (section 3) and the color system design are explicit: no Tailwind default colors. All colors must reference defined tokens. The `red-600`, `red-700`, `red-800` classes reference Tailwind's built-in red scale, not the design-system's `--error` token or any custom property.

The `from-error` part is correct -- but then it gradients into a hardcoded color. If someone sets `errorColor: "#dc2626"` (which IS red-600), this works by accident. If they set `errorColor: "#e11d48"` (rose), the gradient goes from rose to red, creating an inconsistent mix.

**Fix:** Use error token with opacity or custom property variations. For example: `from-error to-error/80` or define `--error-600`, `--error-700`, `--error-800` in the color system.

---

### 3. HIGH -- card-glass.tsx Uses `border-white/10`, `border-white/20`, `border-white/5`

The glassmorphism card uses hardcoded white borders at various opacities:

```tsx
"glass rounded-xl border border-white/10 transition-all duration-300",
"hover:shadow-lg hover:shadow-primary-500/5 hover:border-white/20",
// CardFooter:
"flex items-center p-6 pt-0 border-t border-white/5",
```

In light mode, `border-white/10` is nearly invisible on a white background. In dark mode it provides a subtle glass edge -- but `white` is a raw CSS color, not a semantic token.

The design system already defines `--surface-glass-border: rgba(0, 0, 0, 0.08)` (light) and `rgba(255, 255, 255, 0.08)` (dark) in `color-config.ts`. These auto-switch between light and dark mode. The `glass` CSS utility class already applies this border. Since `card-glass` already uses the `glass` class (which applies the border), the inline `border border-white/10` is redundant AND incorrect for light mode.

**Fix:** Remove the inline border classes from the Card component. The `glass` CSS class already handles the border. If additional border control is needed, use `border-border` or `border-surface-glass-border` (after adding it to the theme map).

---

### 4. MEDIUM -- testIds in variant.json Are Generic Single-Element References

All 9 variant entries declare only a single testId:

| Variant | testIds |
|---|---|
| button-gradient | `["button"]` |
| button-outline | `["button"]` |
| button-minimal | `["button"]` |
| card-glass | `["card"]` |
| card-solid | `["card"]` |
| input-standard | `["input"]` |
| input-floating | `["input"]` |
| badge-pill | `["badge"]` |
| badge-dot | `["badge"]` |

The component standard (section 3) shows the naming convention should be `<feature-id>-<element>`:

> `data-testid="<feature-id>-container"`, `data-testid="<feature-id>-form"`, etc.

For auth-login, testIds follow the pattern: `auth-login-container`, `auth-login-form`, `auth-login-email-input`. For design-system, the pattern should be `design-system-button` or at minimum be specific enough to identify the component in a full page context.

Having `data-testid="button"` on every button variant means:
- In a rendered page with multiple buttons, `[data-testid="button"]` matches all of them
- The testId provides zero feature-level specificity
- Gate 4 (variant contract verification) passes trivially since the check is just "does the string appear in the file"

This is technically passing but low-value. The testIds exist but they provide almost no testing utility.

**Fix:** Either namespace them (`design-system-button`, `design-system-card`) or accept that primitives have generic testIds and document this as an intentional exception. The latter is more honest -- a `<Button>` component should not assume it lives in a `design-system` context.

---

### 5. MEDIUM -- Compound Components (Card) Have No testIds on Sub-Components

`card-glass.tsx` and `card-solid.tsx` export 6 compound components: `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter`. Only `Card` has a `data-testid`. The other 5 sub-components have none.

For testing, selecting `CardHeader` or `CardFooter` requires DOM traversal from the `card` testid parent. This is brittle for any test that needs to assert on card structure.

The variant.json only declares `["card"]`, so this "passes" Gate 4 validation, but it means the contract is incomplete.

**Fix:** Add testIds to compound sub-components: `card-header`, `card-title`, `card-description`, `card-content`, `card-footer`. Update variant.json accordingly.

---

### 6. MEDIUM -- `text-white` Used in Gradient Buttons and Solid Badges

Multiple variants use `text-white`:

- `button-gradient.tsx`: 3 occurrences (primary, secondary, danger variants)
- `badge-pill.tsx`: 5 occurrences (all solid color variants)

The color system defines `--text-inverse: #ffffff` (light mode) / `var(--neutral-950)` (dark mode). In dark mode, `text-white` stays white -- which is correct for a solid badge on a colored background. But `text-text-inverse` would flip to dark text, which would be wrong.

This is a genuine tension: `text-white` is the right choice for text on solid colored backgrounds, but it IS a raw color. The standard says "no hardcoded hex values, RGB, or HSL literals" -- `white` is technically a named CSS color, not hex/RGB/HSL, so it arguably passes. But the spirit of the rule is "use tokens."

**Verdict:** This is acceptable. On a `bg-primary-500` surface, you always want white text regardless of light/dark mode. `text-text-inverse` would break in dark mode. The standard should add a note that `text-white` and `text-black` are acceptable on solid-colored surfaces where the background doesn't change with theme.

---

### 7. MEDIUM -- `button-gradient.tsx` Shimmer Uses `via-white/20`

The shimmer overlay uses a hardcoded white gradient:

```tsx
className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent"
```

On a light-themed primary button, the shimmer is white-on-color -- correct. In dark mode, the button gradient uses `from-primary-500 to-primary-600` (same hues, inverted scale), and white shimmer still reads well. This is acceptable as a decorative effect, but it's the same pattern as finding #6 -- raw white on a known-colored surface.

**Verdict:** Acceptable for the same reason as finding #6. Document as an intentional exception.

---

### 8. LOW -- feature.json Missing `hasSkins` Field

`features/design-system/feature.json` has `"hasVariants": true` but no `"hasSkins"` field. The decision was that design-system should have `hasSkins: false` (skins are page-level only). The field should be explicitly set to `false` rather than relying on implicit defaults, so the decision is visible in the manifest.

Auth-login's `feature.json` has both `"hasVariants": true` and `"hasSkins": true` explicitly. Design-system should match the pattern with an explicit `"hasSkins": false`.

**Fix:** Add `"hasSkins": false` to design-system's `feature.json`.

---

### 9. LOW -- No `skins/` Directory in design-system

Auth-login has both `variants/` and `skins/` directories. Design-system only has `variants/`. This is correct given the "no skins for primitives" decision, but the absence might confuse contributors who look at auth-login as the reference.

**Verdict:** This is fine. The decision is documented. Don't create an empty directory. But the component standard (section 1) shows `skins/` as part of every feature directory -- it should note that `skins/` is optional and only present when `hasSkins: true`.

---

### 10. LOW -- Component Standard Section 5 (Skins) Has No Exemption for Primitives

The standard defines skins as TSX wrappers with `children: ReactNode`. This model works for page-level features. For design-system primitives, the team decided skins don't apply. But section 5 reads as if skins are universal:

> "Skins provide layout and visual treatment. They wrap a variant via `children` and own the outer shell."

There is no note saying "some features opt out of skins" or "primitive/component-level features typically set `hasSkins: false`." A new contributor reading the standard would assume every feature needs skins.

**Fix:** Add a note to section 5 or section 1 stating that `hasSkins` can be `false` for component-level features where the wrapper pattern doesn't apply, and that skin-level visual variation for primitives is handled through CVA internal variants instead.

---

## Compliance Matrix

| Standard Requirement | Design-System Status | Verdict |
|---|---|---|
| `"use client"` on line 1 of variants | All 9 variants have it | PASS |
| One default export per variant file | 0 of 9 use default export | **FAIL** |
| No named exports | 0 of 9 comply (all use named exports) | **FAIL** |
| PascalCase export name from variant id | Names are PascalCase (`ButtonGradient`, `CardGlass`, etc.) | PASS |
| No relative imports (use `@/` alias) | All use `@/lib/utils` | PASS |
| No direct prisma imports | None present | PASS |
| Tailwind semantic tokens only (no hardcoded hex/RGB/HSL) | No hex/RGB/HSL literals | PASS |
| No Tailwind default color palette classes | `red-600/700/800` in button-gradient | **FAIL** |
| `data-testid` on key elements | All 9 have at least one testid | PASS |
| testIds in variant.json match TSX testids | All match (1:1 for each) | PASS |
| testIds follow `<feature-id>-<element>` naming | Generic names (`button`, `card`, etc.) | **PARTIAL** |
| Standard section 5 addresses non-skin features | No exemption documented | **FAIL** |

**Score: 7 PASS, 3 FAIL, 1 PARTIAL, 1 FAIL (docs)**

---

## Summary by Severity

| Severity | Count | Findings |
|---|---|---|
| CRITICAL | 1 | #1 -- Named exports instead of default exports (all 9 variants) |
| HIGH | 2 | #2 -- `red-600/700/800` in button-gradient; #3 -- `border-white/*` in card-glass |
| MEDIUM | 4 | #4 -- Generic testIds; #5 -- No testIds on card sub-components; #6 -- `text-white` usage; #7 -- shimmer white |
| LOW | 3 | #8 -- Missing explicit `hasSkins: false`; #9 -- No skins directory; #10 -- Standard needs primitives exemption |

---

## Recommended Actions

### Must-Fix Before Phase 4

1. **Convert all 9 variants to default exports.** The standard is clear. If supplementary exports (`buttonVariants`, types) are needed, either update the standard to allow them for component-level features, or move them.

2. **Replace `red-600/700/800` in button-gradient.** Use `error` token with opacity modifiers or extend the error scale in the color system.

3. **Remove redundant `border-white/*` from card-glass.** The `glass` CSS class already handles the themed border.

### Should-Fix

4. **Add `"hasSkins": false` explicitly** to design-system's `feature.json`.

5. **Add a primitives exemption** to the component standard (section 1 or 5) documenting that component-level features use `hasSkins: false` and that the skin wrapper pattern is page-level only.

6. **Add testIds to card compound sub-components** if they will be tested independently.

### Acceptable As-Is

7. `text-white` on solid-colored surfaces (buttons, badges) -- correct behavior, not a semantic token violation in spirit.

8. Shimmer `via-white/20` -- decorative effect on a known-colored surface.

9. Generic testId names for primitives -- arguably correct since primitives don't know their feature context. Document the exception.
