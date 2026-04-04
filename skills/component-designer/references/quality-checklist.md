# Component Quality Checklist

Every variant and skin must pass all items before registration.

## Self-Contained

- [ ] Includes its own background (gradient, pattern, or solid fill)
- [ ] Defines its own layout (grid, flex, or positioning)
- [ ] Creates its own atmosphere (shadows, glows, textures, depth)
- [ ] Does not rely on a parent wrapper for visual identity

## Color System & Dark Mode

See `references/color-system.md` for full specification.

- [ ] Three scales: `primary-*` (base), `secondary-*` (alternate), `tertiary-*` (accents/CTAs)
- [ ] No `bg-white`, `bg-black`, `bg-gray-*` — use `primary-*`/`secondary-*` tinted equivalents
- [ ] No hardcoded hex values, RGB values, or named CSS colors
- [ ] Every `bg-*` class has a corresponding `dark:bg-*` variant
- [ ] Every `text-*` class has a `dark:text-*` variant (except text-white on colored bg)
- [ ] Dark backgrounds: `primary-950` (near-black, tinted), NOT `bg-black`
- [ ] SVG fills use className (`fill-primary-50 dark:fill-primary-950`), never hardcoded hex
- [ ] Target: 50+ `dark:` occurrences per page component
- [ ] 5+ distinct colors from all 3 scales used intentionally
- [ ] Sections alternate between `primary-50`/`secondary-50` backgrounds (not all same)

## Backgrounds & Atmosphere (page-level components)

- [ ] **Strongly prefer dynamic backgrounds** — gradient mesh, floating orbs, dot grids, grain texture
- [ ] Flat solid backgrounds are acceptable ONLY when brand research explicitly calls for a minimal/editorial aesthetic
- [ ] When in doubt, default to dynamic — atmospheric backgrounds are the safe choice
- [ ] At least one animated gradient orb (`blur-3xl`, slow drift animation) when using dynamic bg
- [ ] Section transitions use SVG dividers whose fill matches the NEXT section's bg
- [ ] Dark mode backgrounds equally atmospheric (not just dark flat surface)

## Responsive

- [ ] Includes at least one `md:` or `lg:` breakpoint modifier
- [ ] Content is readable and usable at 375px width (mobile)
- [ ] No horizontal overflow at any standard breakpoint

## Testability

- [ ] `data-testid` attributes on all interactive elements (buttons, inputs, links)
- [ ] `data-testid` attributes on key structural containers
- [ ] Naming convention: `<feature>-<element>` (e.g., `auth-login-submit`, `dashboard-stat-card`)

## No External Dependencies

- [ ] No external image URLs (`<img src="https://...">` is forbidden)
- [ ] Use SVG patterns, CSS gradients, or inline SVG for visual elements
- [ ] No CDN links for fonts or icons — use what the harness provides

## Tailwind CSS 4 Compatibility (Critical)

**`@theme inline` must use literal hex values, NOT `var()` references.** Tailwind CSS 4 processes `@theme` at build time, before CSS custom properties resolve. Using `var()` inside `@theme` produces no CSS output.

**`@source` must include the features directory.** Add `@source "../../features"` (or equivalent relative path) to the harness/project CSS so Tailwind scans feature component TSX files for class names.

## Tailwind Class Detection (Critical)

Tailwind CSS JIT only generates classes it can statically detect in source files. Components MUST follow these rules:

- [ ] All Tailwind classes are written as complete, static strings — NEVER dynamically constructed
- [ ] No template literals for class names: `bg-${color}-500` is BANNED — use a lookup object instead
- [ ] CVA compound variants use full class strings: `"bg-primary-500"` not `"bg-" + color + "-500"`
- [ ] Inline SVGs have explicit `width` and `height` attributes (e.g., `width="16" height="16"`) or Tailwind size classes (`w-4 h-4`) — never rely on viewBox alone
- [ ] Custom `<select>` styling uses `appearance-none` with a constrained SVG chevron (`w-4 h-4 absolute right-3`)
- [ ] Pseudo-elements (`before:`, `after:`) use only static Tailwind classes

Example of the CORRECT pattern for color variants:
```tsx
// GOOD — static strings, Tailwind can detect all of them
const colorMap = {
  success: "bg-emerald-100 text-emerald-700",
  error: "bg-red-100 text-red-700",
} as const;

// BAD — dynamic string, Tailwind cannot detect
const cls = `bg-${color}-100 text-${color}-700`;
```

## Code Quality

- [ ] Single default export per file
- [ ] Props interface matches the feature's slot contract
- [ ] No `any` types
- [ ] No commented-out code or TODOs
- [ ] File under 300 lines — split into sub-components if needed
