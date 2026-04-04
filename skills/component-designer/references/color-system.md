# Color Token System

Follows the SITE_GENERATION_WORKFLOW pattern. Three analogous color scales plus semantic colors.

## Token Structure

| Scale | Purpose | Light bg | Dark bg |
|-------|---------|----------|---------|
| `primary-50` to `primary-950` | Main backgrounds, headings, body text, borders | `primary-50` | `primary-950` |
| `secondary-50` to `secondary-950` | Alternate sections, cards, feature panels | `secondary-50` | `secondary-950` |
| `tertiary-50` to `tertiary-950` | Accents, CTAs, highlights, interactive elements | `tertiary-500` | `tertiary-400` |

**Primary is the base.** Use it for everything structural — backgrounds, text, borders. Not just an "accent."

## Color Relationships

Colors must be **analogous** — adjacent on the color wheel. Creates visual harmony.

Examples:
- Primary: deep slate blue → Secondary: teal → Tertiary: amber
- Primary: charcoal → Secondary: warm gray → Tertiary: gold
- Primary: navy → Secondary: indigo → Tertiary: coral

## Background Patterns

Backgrounds should NOT be flat solid colors. Use gradients, shapes, and atmospheric effects:

```tsx
// Main page background — gradient mesh with floating orbs
<div className="bg-primary-50 dark:bg-primary-950">
  <div className="absolute inset-0 overflow-hidden">
    <div className="absolute top-20 left-10 w-72 h-72 bg-tertiary-500/10 rounded-full blur-3xl animate-drift" />
    <div className="absolute bottom-40 right-20 w-96 h-96 bg-secondary-500/10 rounded-full blur-3xl animate-drift-slow" />
  </div>
</div>

// Alternate section — secondary tinted
<section className="bg-secondary-50 dark:bg-secondary-950">

// CTA section — contrasting band
<section className="bg-tertiary-500 dark:bg-tertiary-600 text-white">
```

## Dark Mode Rules

- Main backgrounds: `primary-950` (near-black, tinted)
- Alt backgrounds: `secondary-950`
- Elevated surfaces: `primary-900` or `primary-900/60` with backdrop-blur
- Text: `primary-50` for headings, `primary-300` for body, `primary-400` for muted
- Borders: `primary-800`
- NEVER use plain `bg-white`, `bg-black`, `bg-gray-*`. Always tinted.

## Usage in Components

```tsx
// Heading text
className="text-primary-900 dark:text-primary-50"

// Body text
className="text-primary-700 dark:text-primary-300"

// Muted text
className="text-primary-500 dark:text-primary-400"

// Card surface
className="bg-white/80 dark:bg-primary-900/60 backdrop-blur-lg border border-primary-200 dark:border-primary-800"

// Glassmorphic header
className="bg-primary-50/80 dark:bg-primary-950/80 backdrop-blur-xl"

// CTA button
className="bg-tertiary-500 hover:bg-tertiary-600 text-white"

// Alternate section background
className="bg-secondary-50 dark:bg-secondary-950"

// SVG fills (NEVER hardcoded hex)
className="fill-primary-50 dark:fill-primary-950"
```

## Banned Patterns

- `bg-white dark:bg-gray-900` — use `bg-primary-50 dark:bg-primary-950`
- `bg-gray-*` — gray doesn't exist, use `primary-*` for neutrals
- `text-gray-*` — use `primary-*` tinted text
- `border-gray-*` — use `primary-200 dark:primary-800`
- Hardcoded hex in SVG fills
- Same background color for all sections (vary with primary/secondary)

## Section Divider SVGs

Divider fill MUST match the NEXT section's background:
```tsx
// Divider before a section with bg-secondary-50 dark:bg-secondary-950
<svg><path className="fill-secondary-50 dark:fill-secondary-950" /></svg>
<section className="bg-secondary-50 dark:bg-secondary-950">
```

## Gradient Mesh Backgrounds (Required for page-level components)

Every page-level component (auth, dashboard, landing) should have atmospheric backgrounds:

```tsx
// Floating gradient orbs
<motion.div
  className="absolute top-20 left-10 w-72 h-72 bg-tertiary-500/20 rounded-full blur-3xl"
  animate={{ x: [0, 50, 0], y: [0, 30, 0], scale: [1, 1.1, 1] }}
  transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
/>

// Dot grid pattern
<svg className="absolute inset-0 h-full w-full" xmlns="http://www.w3.org/2000/svg">
  <defs><pattern id="dots" width="20" height="20" patternUnits="userSpaceOnUse">
    <circle cx="1" cy="1" r="1" className="fill-primary-300/20 dark:fill-primary-600/20" />
  </pattern></defs>
  <rect width="100%" height="100%" fill="url(#dots)" />
</svg>

// Noise/grain texture
<div className="fixed inset-0 z-50 pointer-events-none opacity-[0.03]">
  <svg width="100%" height="100%"><filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch"/></filter><rect width="100%" height="100%" filter="url(#grain)"/></svg>
</div>
```
