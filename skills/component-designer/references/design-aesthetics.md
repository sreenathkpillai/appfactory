# Design Aesthetics Reference

Extracted from the proven SITE_GENERATION_WORKFLOW. These standards produce "jaw-dropping" results.

## Premium Quality Mandate

Every component should make someone say "WOW." Not a template — a custom, hand-designed, premium UI.

Ask before shipping:
- Would a $10K client be impressed?
- Does every section have purposeful animation?
- Is the typography distinctive?
- Do the colors pop while maintaining accessibility?

## Glassmorphism (Required on Page Components)

```tsx
// Header
className="bg-primary-50/80 dark:bg-primary-950/80 backdrop-blur-xl"

// Cards
className="bg-white/80 dark:bg-primary-900/60 backdrop-blur-lg border border-primary-200 dark:border-primary-800"

// Feature panels
className="bg-gradient-to-br from-white/70 to-white/40 dark:from-primary-900/70 dark:to-primary-900/40 backdrop-blur-xl border border-primary-200/30 dark:border-primary-800/30"

// Stat boxes
className="bg-tertiary-500/10 backdrop-blur-sm border border-tertiary-500/20"
```

Every page-level component needs 3+ glassmorphic elements.

## Dark Mode Standards

- Every `bg-*` class MUST have a corresponding `dark:bg-*`
- Every `text-*` class MUST have `dark:text-*` (except text-white on colored bg)
- Target: 50+ `dark:` occurrences per page component
- Use tinted backgrounds (primary-50/primary-950), NOT plain white/black
- SVG fills use className, never hardcoded hex: `className="fill-primary-50 dark:fill-primary-950"`

## Animation Patterns

### Hero Backgrounds (pick by mood)
| Option | Best For |
|--------|----------|
| `gradientOrbs` | Luxury, editorial — soft atmospheric blurs |
| `floatingParticles` | Tech, modern — scattered dots |
| `geometricRotate` | Industrial, bold — sharp spinning shapes |
| `organicFloat` | Warm, friendly — morphing blobs |
| `neonPulse` | Playful, retro — electric glow |
| `gradientMesh` | Artistic — layered radials |

### CTA Buttons (must be animated)
| Option | Effect |
|--------|--------|
| `ringPulse` | Expanding ring waves + scale |
| `shimmer` | Sliding highlight sweep |
| `glowPulse` | Pulsing box-shadow glow |
| `gradientShift` | Background gradient swap on hover |

### Card Hover Effects (MUST VARY — use 2-3 different)
| Option | Effect |
|--------|--------|
| `liftShadow` | Rise up with expanding shadow |
| `scaleGlow` | Slight scale with accent glow |
| `tilt3D` | Perspective tilt effect |
| `borderReveal` | Border color appears |
| `gradientReveal` | Subtle gradient background |

### Section Entrance Animations
| Option | Effect |
|--------|--------|
| `fadeUp` | Fade in while sliding up |
| `fadeLeft` | Fade from left |
| `scaleReveal` | Fade in with scale |
| `staggerChildren` | Elements animate in sequence |
| `blurReveal` | Fade from blurred state |

### Animation Intensity by Mood
| Mood | Implementation |
|------|----------------|
| Professional | Slow easing (0.8s+), minimal movement (4-8px) |
| Moderate | Medium speed (0.4-0.6s), balanced |
| Dynamic | Fast springs, larger movements (12-20px) |

## Micro-Interactions (Required on ALL Interactive Elements)

```tsx
// Buttons — scale + tactile
<motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>

// Links — underline slide
<a className="relative after:absolute after:bottom-0 after:h-0.5 after:w-0 hover:after:w-full after:transition-all">

// Cards — lift + shadow
<motion.div whileHover={{ y: -4, boxShadow: "0 20px 40px rgba(0,0,0,0.15)" }}>

// Stats — count-up on scroll (always)
```

Every interactive element needs hover + tap feedback. Never same effect on all cards.

## Color Usage Rules

- Use ALL color scales (primary, secondary, accent) — not just primary
- Vary backgrounds across sections (primary-50, secondary-50, etc.)
- 5+ distinct colors used intentionally
- CTAs need high saturation (HSL saturation >= 60%)
- WCAG 2.1 AA: text 4.5:1, large text 3:1

## Invalid Classes (Will Break)
| Invalid | Use Instead |
|---------|-------------|
| `bg-primary` (no shade) | `bg-primary-500` |
| `text-base-content` | `text-primary-900 dark:text-primary-50` |
| `bg-base-*` | `bg-primary-*` or `bg-secondary-*` |
| Hardcoded SVG `fill="#xxx"` | `className="fill-primary-50 dark:fill-primary-950"` |

## Anti-Patterns (Automatic Failure)

- Static hero background (no animation)
- CTAs without attention-grabbing animation
- Same hover effect on all cards
- System fonts (Arial, Helvetica defaults)
- Generic purple/blue gradient on white (AI cliche)
- Stacked rectangles with uniform padding
- Fewer than 5 colors used
- Plain white/black backgrounds (use tinted primary/secondary)
- Only header is glassmorphic (cards must also be)

## Accessibility (Non-Negotiable)

- `focus-visible:ring-2` on ALL interactive elements
- Skip to main content link
- All images have descriptive alt text
- Proper heading hierarchy (h1 -> h2 -> h3)
- Touch targets >= 44px on mobile
- `prefers-reduced-motion` respected
- Use HeadlessUI for complex interactive elements (accordions, modals, toggles)

## 2025-2026 Design Trends

- Glassmorphism everywhere
- Micro-interactions on every element
- Organic shapes (blob backgrounds, flowing SVG dividers)
- Bold typography (oversized headlines, variable fonts)
- Full dark mode support
- Scroll experiences (parallax, reveal animations)
- 3D elements (subtle depth, layered shadows)
- AI-inspired gradients (mesh gradients, aurora effects)
