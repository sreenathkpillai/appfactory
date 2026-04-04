# Site Generation Workflow

This document defines the **required process** for generating new sites. Follow these steps exactly.

---

## How to Use This Workflow

This workflow is designed for **Claude Code CLI**. Invoke it with:

```bash
# Interactive mode
claude "Read specs/<business>.md and follow .claude/workflows/SITE_GENERATION_WORKFLOW.md"

# Or use the CLI command
npm run generate-site -- --spec specs/<business>.md

# With custom output directory
npm run generate-site -- --spec specs/<business>.md --output /tmp/test-site

# Background mode (for automation)
npm run generate-site -- --spec specs/<business>.md --background
```

The CLI will:
1. Invoke Claude Code with the proper prompt
2. Use project skills (frontend-master, applying-brand-guidelines, seo-aeo-optimizer)
3. Follow this workflow document
4. Run the quality gate to verify output

---

## Document Priority

When generating a site, resolve conflicts using this priority order:

1. **Spec brand colors** — Use EXACTLY as specified (non-negotiable)
2. **Spec industry research** — Apply these patterns
3. **Workflow NON-NEGOTIABLES** — Must satisfy all (quality gates)
4. **Spec creative direction** — Follow the mood/style guidance
5. **Workflow CREATIVE FREEDOM** — Use as defaults, may adapt
6. **AI creativity** — Fill gaps with best judgment

---

## ⚠️ CRITICAL: Use EXACT Colors From Spec!

**DO NOT use default colors, template colors, or make up your own palette.**

### Step 1: Read the spec file
### Step 2: Find the `@theme` block in the spec
### Step 3: Copy those EXACT hex values into your globals.css

```
❌ WRONG: Using colors from this workflow's template
❌ WRONG: Using #dc2626, #7c3aed, #0891b2 (those are placeholders!)
❌ WRONG: Picking your own colors
❌ WRONG: Using the same colors for every site
✅ RIGHT: Copy the EXACT hex values from the spec's @theme section
```

Each spec has a UNIQUE color palette (Fire Red, Sunset Gold, Royal Purple, etc.). 
**If you use template colors instead of spec colors, all sites will look identical!**

### How to find the colors in the spec:
Look for a section like this in the spec file:
```css
@theme {
  --color-primary-500: #ef4444;   /* <- Use THIS value as your brand primary */
  --color-secondary-500: #3b82f6; /* <- Use THIS value for alternate sections */
  --color-tertiary-500: #22c55e;  /* <- Use THIS value for CTAs/accents */
  ...
}
```

---

## Quick Reference

When asked to generate a site, you will:
1. Read the spec file (provided by Alfred)
2. **Find the "Industry Research" section** — This contains design trends, content patterns, and UX insights specific to this business type. USE THEM.
3. **Find the "Creative Direction" section** — This tells you the mood, animation intensity, and visual style for this specific brand.
4. **Copy the EXACT color tokens from the spec** into globals.css
5. Apply industry-specific design patterns, headlines, CTAs, and sections from the research
6. Generate layout.tsx, page.tsx, globals.css, components/ThemeToggle.tsx
7. Output files to `/tmp/webcreator-builds/<sitename>/src/app/`

---

## ⛔ NON-NEGOTIABLES (MUST)

**These are quality gates. If ANY are missing, the site will be REJECTED.**

### 1. Dark Mode Works on ALL Elements
Every `bg-*` class MUST have a corresponding `dark:bg-*` variant.
- Minimum: `grep -c "dark:"` should return **50+ occurrences** in page.tsx
- No orphan light/dark elements

### 2. WCAG 2.1 AA Contrast
- Text contrast: **4.5:1 minimum**
- Large text (18pt+/bold): **3:1 minimum**
- Verify both light AND dark modes pass

### 3. All 9 Sections Present
Every site MUST include these sections in order:
1. Demo Banner — Fixed at top, dismissible
2. Hero — Animated background, headline, CTA
3. Problem/Value Prop — Pain points → solution
4. Services — Cards with varied hover effects
5. Social Proof — Testimonials + animated stats
6. Process — How it works (3-4 steps)
7. FAQ — Accordion style (4-6 questions)
8. Final CTA — Animated button, urgency
9. Footer — Contact, hours, © ChainCatalyst Demo

### 4. Brand Colors Used Correctly
- Colors MUST match spec's `@theme` block EXACTLY
- Primary, secondary, tertiary scales all visible
- 5+ distinct colors used intentionally

### 5. Glassmorphic Elements Present
Frosted glass effects REQUIRED on:
- **Header** — `bg-primary-50/80 dark:bg-primary-950/80 backdrop-blur-xl`
- **Cards** — `bg-white/80 dark:bg-primary-900/60 backdrop-blur-lg`
- **Panels** — At least 2-3 additional glassmorphic elements

### 6. No Invalid Classes
These classes DO NOT EXIST and will break the site:
| ❌ INVALID | ✅ USE INSTEAD |
|------------|----------------|
| `text-base-content` | `text-primary-900 dark:text-primary-50` |
| `bg-base-*` | `bg-primary-*` or `bg-secondary-*` |
| `bg-primary` (no shade) | `bg-primary-500` |
| `bg-secondary` (no shade) | `bg-secondary-500` |
| `bg-tertiary` (no shade) | `bg-tertiary-500` |
| Hardcoded SVG `fill="#xxx"` | `className="fill-primary-50 dark:fill-primary-950"` |

### 7. SVG Divider Fills Match Following Section
Section divider SVG fills MUST use the background color of the NEXT section:
```tsx
// ✅ Divider before section with bg-primary-50 dark:bg-primary-950
<svg><path className="fill-primary-50 dark:fill-primary-950" /></svg>
<section className="bg-primary-50 dark:bg-primary-950">
```

### 8. ThemeToggle Component Exists and Works
- File: `components/ThemeToggle.tsx` — MUST exist
- Theme toggle visible in navigation
- Clicking toggle changes ALL colors
- `layout.tsx` has theme detection script in `<head>`

### 9. Demo Banner Fixed at Top
- Position: `fixed top-0 left-0 right-0` (NOT sticky!)
- Z-index: `z-[100]` (higher than everything)
- Background: Solid gradient (NEVER transparent)
- Dismissible with X button

### 10. ADA Compliance
- Focus states (`focus-visible:ring-2`) on ALL interactive elements
- Skip to main content link
- All images have descriptive alt text
- Proper heading hierarchy (h1 → h2 → h3)
- Touch targets ≥ 44px × 44px on mobile
- `prefers-reduced-motion` respected

### 11. Mobile Responsive
- Touch targets ≥ 44px
- Fluid typography
- No horizontal scroll
- Mobile menu works

### 12. Custom Scrollbar Styling
- Custom scrollbar that matches the brand colors
- Works in both light and dark mode
- Webkit scrollbar styling for Chrome/Safari
- Firefox scrollbar styling

### 13. HeadlessUI Components (Accessibility)
Use HeadlessUI for these interactive elements - they provide full accessibility out of the box:

| Component | Use For |
|-----------|---------|
| `<Dialog>` | Modals (contact forms, image lightboxes) |
| `<Disclosure>` | FAQ accordions |
| `<Menu>` | Dropdown menus |
| `<Popover>` | Popovers/tooltips |
| `<Switch>` | Toggle switches (theme toggle) |
| `<Tab>` | Tabbed content |
| `<Transition>` | Enter/leave animations |

**Why HeadlessUI:**
- Fully accessible out of the box (ARIA, keyboard nav, focus management)
- Unstyled - works perfectly with Tailwind
- Handles edge cases (click outside, escape key, focus trap)
- Reduces custom accessibility code

**Example - FAQ with Disclosure:**
```tsx
import { Disclosure } from '@headlessui/react'

<Disclosure>
  <Disclosure.Button className="flex w-full justify-between rounded-lg bg-primary-100 dark:bg-primary-900 px-4 py-2 text-left font-medium">
    Question text
  </Disclosure.Button>
  <Disclosure.Panel className="px-4 pt-4 pb-2 text-primary-700 dark:text-primary-300">
    Answer text
  </Disclosure.Panel>
</Disclosure>
```

**Example - Theme Toggle with Switch:**
```tsx
import { Switch } from '@headlessui/react'

<Switch
  checked={isDark}
  onChange={setIsDark}
  className={`${isDark ? 'bg-tertiary-600' : 'bg-primary-200'} relative inline-flex h-6 w-11 items-center rounded-full`}
>
  <span className="sr-only">Toggle dark mode</span>
  <span className={`${isDark ? 'translate-x-6' : 'translate-x-1'} inline-block h-4 w-4 transform rounded-full bg-white transition`} />
</Switch>
```

---

## 🎨 CREATIVE FREEDOM (MAY)

**These have defaults but can be adapted based on spec's Creative Direction.**

### Animation Styles
Choose based on brand mood from spec:

| Brand Mood | Animation Style |
|------------|-----------------|
| **Professional** | Subtle, refined, minimal movement |
| **Warm/Friendly** | Gentle, organic, approachable |
| **Bold/Dynamic** | Energetic, attention-grabbing |
| **Elegant/Luxury** | Smooth, sophisticated, slow easing |
| **Playful** | Bouncy springs, colorful effects |
| **Trustworthy** | Stable, consistent, reassuring |

### Hero Background Type
Options (select based on industry/mood):
- `gradientOrbs` — Luxury, editorial (soft atmospheric blurs)
- `floatingParticles` — Tech, modern (scattered dots)
- `geometricRotate` — Industrial, bold (sharp spinning shapes)
- `organicFloat` — Warm, bakery, home care (morphing blobs)
- `neonPulse` — Playful, retro (electric glow)
- `gradientMesh` — Artistic (layered radials)
- **Custom** — Brand-specific (floating tools, food icons, etc.)

### Card Hover Effects
**MUST vary** — use at least 2-3 different effects:
- `liftShadow` — Rise up with expanding shadow
- `scaleGlow` — Slight scale with accent glow
- `tilt3D` — Perspective tilt effect
- `borderReveal` — Border color appears
- `gradientReveal` — Subtle gradient background

### Layout Variations
Within required sections, you MAY adapt:
- Grid vs. flex layouts
- 2-column vs. 3-column service cards
- Left/right alternating content blocks
- Card sizes and spacing
- Image placement within sections

### Micro-Interaction Styles
Required elements need micro-interactions, but style can vary:
- Button hover effects (scale, glow, shimmer, gradient shift)
- Icon animations (rotate, bounce, pulse)
- Link underline animations (slide, grow, fade)
- Form input focus effects

### Typography Pairing
May choose based on brand personality:
- Display font: Serif, sans-serif, or display face
- Body font: Readable sans-serif or serif
- Weight variations for hierarchy
- Font sizes (within responsive ranges)

### Illustration/Graphic Choices
- Lucide icon selections
- Decorative SVG elements
- Background pattern intensity
- Image treatment (overlays, borders)

---

## 🎯 Using Industry Research (CRITICAL)

The spec file contains an "Industry Research" section with valuable insights. **Do not ignore it.**

This research tells you:
- **Design trends** — Color palettes, typography, and animations that work for THIS industry
- **Content patterns** — Hero headlines, CTAs, and tone that convert
- **Must-have sections** — What sections successful sites in this industry include
- **Trust signals** — What badges, certifications, and social proof to display
- **UX patterns** — Where to place CTAs, how to show reviews, mobile considerations
- **SEO keywords** — Primary keywords and schema types to implement

**Example usage:**
If the industry research says:
> Hero Headlines: "Your Trusted [CITY] Plumber | 24/7 Emergency Service"
> Trust Signals: BBB Accredited, Licensed & Insured, 1000+ 5-Star Reviews
> Sections: Hero → Trust Bar → Services → Why Choose Us → Reviews → FAQ → CTA → Footer

Then your site MUST:
- Use a headline in that style (adapted for the specific business)
- Display those trust signals prominently
- Include those sections in that order

---

## 🎯 Using Creative Direction (REQUIRED)

The spec file contains a "Creative Direction" section that defines the personality of the site.

### Creative Direction Components:
- **Mood** — warm/professional/bold/playful/elegant/trustworthy
- **Animation Intensity** — subtle/moderate/dynamic
- **Visual Style** — clean/bold/heritage/modern/luxurious
- **Personality Match** — What the site should feel like
- **Avoid** — Aesthetics that don't fit this brand

### Apply Creative Direction:
1. **Mood** determines color temperature and imagery tone
2. **Animation Intensity** guides how dramatic effects should be
3. **Visual Style** influences layout density and typography choices
4. **Personality Match** is your north star — every decision should feel aligned
5. **Avoid** list is a hard constraint — never include those elements

---

## Prerequisites

- **Node.js 20+**
- **Build directory:** `/tmp/webcreator-builds/<sitename>/src/app/`

---

## 📝 CONTENT GUIDELINES (Research-Based)

These guidelines are based on analysis of high-converting landing pages. Apply them to create sites that convert.

### Required Section Order (9 minimum)

Follow this structure — it matches the Required Sections in the page.tsx Requirements:

1. **Demo Banner** — Fixed at top, dismissible
2. **Hero** — Animated background, headline + subheadline, primary CTA
3. **Problem/Value Prop** — Pain points → solution (can include Trust Bar elements)
4. **Services** — 3-6 key offerings with cards + varied hover effects
5. **Social Proof** — Testimonials + animated stats (count-up when visible)
6. **Process** — How it works (3-4 numbered steps)
7. **FAQ** — 4-6 questions with accordion animation
8. **Final CTA** — Restate benefit + urgency + animated CTA button
9. **Footer** — Contact info, hours, © ChainCatalyst Demo

**Note:** If the spec has "Industry Research" with a specific section order, you may adapt, but ensure all 9 core sections are present.

### Headline Formulas That Convert

| Formula | Example |
|---------|---------|
| **[City]'s Trusted [Service] Experts** | Green Bay's Trusted Plumbing Experts |
| **[Benefit] Without [Pain Point]** | Perfect Smile Without the Wait |
| **[Number]+ Years Serving [Location]** | 25+ Years Serving Northeast Wisconsin |
| **Your [City] [Service] \| [Benefit]** | Your Milwaukee HVAC \| 24/7 Emergency Service |
| **[Adjective] [Service] for [Audience]** | Reliable Plumbing for Busy Homeowners |
| **Stop [Pain]. Start [Pleasure].** | Stop Leaks. Start Relaxing. |
| **[Service] Done Right. Guaranteed.** | Heating Repair Done Right. Guaranteed. |

### CTA Copy Best Practices

| Bad CTA | Good CTA | Why Better |
|---------|----------|------------|
| Learn More | Get Your Free Quote | Action-oriented, value-clear |
| Submit | Book My Service Call | Personal, specific action |
| Click Here | See Available Times | Outcome-focused |
| Contact | Call Now - We Answer 24/7 | Urgency + reassurance |
| Get Started | Start My Free Estimate | Ownership + no commitment |

**Primary CTA Rules:**
- Use first-person ("Get **My** Quote" not "Get **Your** Quote")
- Include value/benefit when possible
- Add reassurance for high-commitment actions ("No obligation")
- Make it IMPOSSIBLE to miss (animated, high contrast)

**CTA Placement Strategy:**
1. **Above the fold** — Hero section, immediately visible
2. **After value proposition** — When they understand the benefit
3. **After social proof** — When they trust you
4. **Sticky/floating** — Always accessible on scroll (optional)
5. **Final section** — Last chance before footer

### Social Proof Positioning

**Trust Bar (below hero):**
- Years in business badge
- Number of customers served
- Review score (4.9★ from 500+ reviews)
- Certifications (Licensed, Insured, BBB)
- "As Seen In" logos if applicable

**Testimonials Section:**
- 3-5 testimonials with names (fictional for demo)
- Include specific results when possible ("Fixed in 2 hours!")
- Photo placeholders or initials
- Star ratings
- Location if local business

**Animated Statistics:**
```
500+ Happy Customers | 25+ Years Experience | 4.9★ Average Rating | 24/7 Service
```
These MUST count up when scrolled into view.

### Trust Signal Positioning

| Trust Signal | Where to Place |
|--------------|----------------|
| Years in business | Hero, Trust Bar, Footer |
| Customer count | Trust Bar, Stats section |
| Review scores | Hero, Trust Bar, Testimonials |
| Certifications | Trust Bar, Footer |
| Guarantees | CTA section, Why Choose Us |
| Response time | Hero (24/7), Process section |
| Local presence | Hero, About, Footer |

### FAQ Structure

Include 4-6 questions. Follow this pattern:

1. **Objection handler** — "How much does [service] cost?"
2. **Process question** — "How long does [service] take?"
3. **Trust builder** — "Are you licensed and insured?"
4. **Convenience** — "Do you offer emergency service?"
5. **Guarantee** — "What if I'm not satisfied?"
6. **Getting started** — "How do I schedule an appointment?"

Use accordion style with smooth animations.

---

## 🎭 WOW FACTOR SELECTION SYSTEM

**The goal is to WOW the prospect.** Select effects that match the brand personality.

### WOW Factor Categories (Select at least 10)

#### 1. Animated Hero Background
| Option | Best For |
|--------|----------|
| `gradientOrbs` | Luxury, editorial - soft atmospheric blurs |
| `geometricRotate` | Industrial, brutalist - sharp spinning shapes |
| `organicFloat` | Warm organic, bakery - morphing blob shapes |
| `neonPulse` | Playful, retro - electric pulsing glow |
| `floatingParticles` | Tech, modern - scattered floating dots |
| `gradientMesh` | Artistic - layered radial gradients |
| **Custom** | Brand-specific (floating food icons, tools, etc.) |

#### 2. CTA Button Animations
| Option | Effect |
|--------|--------|
| `ringPulse` | Expanding ring waves + scale |
| `shimmer` | Sliding highlight sweep |
| `glowPulse` | Pulsing box-shadow glow |
| `gradientShift` | Background gradient swap on hover |
| `magneticFollow` | Button follows cursor slightly |

#### 3. Card Hover Effects (VARY THESE!)
| Option | Effect |
|--------|--------|
| `liftShadow` | Rise up with expanding shadow |
| `scaleGlow` | Slight scale with accent glow |
| `tilt3D` | Perspective tilt effect |
| `borderReveal` | Border color appears on hover |
| `gradientReveal` | Subtle gradient background appears |

**⚠️ Do NOT use the same effect on all cards. Mix at least 2-3 different effects.**

#### 4. Section Entrance Animations
| Option | Effect |
|--------|--------|
| `fadeUp` | Fade in while sliding up |
| `fadeLeft` | Fade in from left side |
| `scaleReveal` | Fade in with slight scale |
| `staggerChildren` | Child elements animate in sequence |
| `blurReveal` | Fade in from blurred state |

### Match Animation Intensity to Creative Direction

| Animation Intensity | Implementation |
|---------------------|----------------|
| **Subtle** | Slow easing (0.8s+), minimal movement (4-8px), opacity-focused |
| **Moderate** | Medium speed (0.4-0.6s), balanced movement, some springs |
| **Dynamic** | Fast springs, larger movements (12-20px), attention-grabbing |

---

## 🎯 MICRO-INTERACTIONS VARIETY

**DO NOT apply the same effect to all elements.** Vary your approach:

### Element-Specific Guidelines

| Element | Animation Approach |
|---------|-------------------|
| **Primary CTAs** | Bold, attention-grabbing (ring pulse, glow) |
| **Secondary buttons** | Subtle, refined (scale, border change) |
| **Service cards** | Mix of effects (some lift, some glow) |
| **Testimonial cards** | Different from service cards |
| **Nav links** | Consistent within nav (underline slide) |
| **Stats/Numbers** | Count-up on scroll (REQUIRED) |
| **Icons** | Selective - key ones only (hover rotate) |
| **Images** | Context-dependent - galleries zoom, hero subtle |
| **Form inputs** | Focus glow, validation feedback |

### What Every Interactive Element Needs

```tsx
// Buttons - scale + tactile feedback
<motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>

// Links - underline animation
<a className="relative after:absolute after:bottom-0 after:h-0.5 after:w-0 hover:after:w-full after:transition-all">

// Cards - lift + shadow
<motion.div whileHover={{ y: -4, boxShadow: "0 20px 40px rgba(0,0,0,0.15)" }}>

// Icons - subtle rotation
<motion.div whileHover={{ rotate: 12 }}>
```

---

## ⚠️ COMMON MISTAKES TO AVOID

### Button/Link Visibility
| Mistake | Fix |
|---------|-----|
| Text same color as hover bg | Change hover text color |
| Ghost button disappears on bg | Use solid button or different section bg |
| Low contrast on CTA | Ensure 4.5:1 contrast ratio minimum |

### Color Usage
| Mistake | Fix |
|---------|-----|
| Only using primary color | Use ALL scales (primary, secondary, tertiary) |
| Monotone sections | Vary backgrounds (primary-50, secondary-50, etc.) |
| Desaturated CTAs | CTAs need HSL saturation ≥60% |

### Animation
| Mistake | Fix |
|---------|-----|
| No CTA animation | Add ring pulse, glow, or shimmer |
| All cards identical hover | Vary effects across card types |
| Static numbers | Add count-up animation on scroll |
| Jarring/fast animations | Use smooth easing, appropriate duration |

### Content
| Mistake | Fix |
|---------|-----|
| Generic "Learn More" CTA | Use action-specific copy |
| No social proof above fold | Add trust bar after hero |
| FAQ with no accordion | Animate expand/collapse |
| Missing urgency | Add "24/7", "Same Day", "Limited" |

---

## 💎 PREMIUM QUALITY MANDATE

**This site generation is worth up to $10,000.** Treat it accordingly.

You are not building a template. You are crafting a **custom, hand-designed, premium website** that showcases the absolute best of 2025-2026 web design. Every pixel matters. Every interaction should delight.

### Your Skillset (Apply ALL of These)

**🎨 Frontend Designer**
- 2025-2026 design trends: glassmorphism, organic shapes, bold typography
- Framer Motion for ALL animations (not CSS-only)
- Micro-animations on EVERY interactive element
- Interactive cursor effects where appropriate
- Custom SVGs and graphics to craft the brand story
- Variable fonts with dynamic typography

**✍️ Copywriter**
- Headlines that stop scrolling and demand attention
- CTAs that compel action (not generic "Learn More")
- Microcopy that guides and delights
- Industry-specific language that builds trust

**🔍 SEO/AEO Specialist**
- Semantic HTML structure
- Schema.org markup (LocalBusiness, Service, FAQ)
- Meta descriptions that drive clicks
- Voice search optimization
- Core Web Vitals compliance

**🧠 UX Designer**
- Conversion-optimized layouts (F-pattern, Z-pattern)
- Strategic CTA placement (above fold, after value prop, sticky)
- Social proof positioned for maximum impact
- Friction-free user flows
- Mobile-first responsive design

**♿ Accessibility Expert**
- WCAG 2.1 AA compliance minimum
- Proper color contrast (4.5:1 for text, 3:1 for large text)
- Focus states on all interactive elements
- Screen reader compatibility
- Reduced motion preferences respected

### 2025-2026 Design Trends (REQUIRED)

- **Glassmorphism everywhere** — Frosted glass cards, panels, headers
- **Micro-interactions** — Hover states, click feedback, scroll triggers
- **Cursor effects** — Custom cursors, magnetic buttons, spotlight follows
- **Organic shapes** — Blob backgrounds, flowing SVG dividers
- **Bold typography** — Oversized headlines, variable fonts
- **Dark mode** — Full support with seamless toggle
- **Scroll experiences** — Parallax, reveal animations, progress indicators
- **3D elements** — Subtle depth, layered shadows, perspective
- **AI-inspired gradients** — Mesh gradients, aurora effects

### Quality Bar

Ask yourself before submitting:
- Would a $10,000 client be impressed by this?
- Does every section have purposeful animation?
- Is the typography distinctive and memorable?
- Do the colors pop while maintaining accessibility?
- Would this win a design award?

**If the answer to ANY of these is "no," iterate until it's "yes."**

---

## The Goal

Create a website that makes the prospect say **"WOW, I need this for my business."**

Every site must be:
- **Visually stunning** — Bold colors, smooth animations, premium feel
- **Unique** — Not template-ish, feels custom-designed for THIS business
- **Functional** — Compiles, responsive, accessible
- **Conversion-optimized** — Clear CTAs, social proof, urgency
- **ADA Compliant** — Meets WCAG 2.1 AA guidelines

---

## Anti-Patterns (Automatic Failure)

Your output will be REJECTED if it contains:

**Animation/Design:**
❌ Static hero background (no animation)
❌ CTAs without attention-grabbing animation
❌ Same hover effect on all cards
❌ System fonts (Arial, Helvetica, sans-serif defaults)
❌ Generic purple/blue gradient on white (AI cliché)
❌ Stacked rectangles with uniform padding (boring layout)
❌ Fewer than 5 colors used
❌ Low-contrast text
❌ Missing demo banner
❌ Template-looking design
❌ **No glassmorphic effects** - Solid opaque backgrounds everywhere = cheap template look
❌ **Only header is glassmorphic** - Cards and feature panels should ALSO use frosted glass

**Dark Mode (CRITICAL - These BREAK the site):**
❌ No dark mode support (light-only sites)
❌ **Missing `@custom-variant dark (&:where(.dark, .dark *));`** in globals.css - Dark mode toggle will NOT work in Tailwind v4!
❌ Hardcoded colors instead of using dark: variants
❌ `bg-base-*` or `text-base-*` - THESE CLASSES DO NOT EXIST. Use primary/secondary instead!
❌ `text-base-content` - Use `text-primary-900 dark:text-primary-50`
❌ `bg-primary` / `bg-secondary` / `bg-tertiary` without shade number - Use `bg-primary-500` etc.
❌ SVG fills with hardcoded hex colors like `fill="#ffffff"` - Use `className="fill-primary-50 dark:fill-primary-950"`
❌ Section divider fill color not matching the FOLLOWING section's background
❌ Elements with `bg-*` but no `dark:bg-*` variant
❌ Elements with `text-*` but no `dark:text-*` variant (except for text-white on colored backgrounds)

---

## Technical Stack

- **Framework:** Next.js 16 with App Router
- **Styling:** Tailwind CSS v4
- **Animation:** Framer Motion
- **Components:** @headlessui/react for accessible UI components
- **Icons:** Lucide React
- **Fonts:** Google Fonts via next/font
- **Imagery:** Unsplash (via next/image with remote patterns)

### Unsplash Imagery (RECOMMENDED)

Use high-quality Unsplash images to make sites look professional and realistic. 

**Setup in next.config.ts:**
```ts
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
    ],
  },
};
```

**Usage:**
```tsx
import Image from 'next/image';

// Direct Unsplash URL with parameters
<Image 
  src="https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=800&q=80"
  alt="Professional plumber at work"
  width={800}
  height={600}
  className="rounded-xl object-cover"
/>
```

**Finding images:**
1. Go to unsplash.com
2. Search for industry-relevant images (e.g., "plumber", "hvac technician", "bakery")
3. Copy the photo URL
4. Add sizing parameters: `?w=800&q=80` (width and quality)

**Best practices:**
- Use images that match the industry (plumbing → pipes, tools, technicians)
- Ensure diversity in people shown
- Prefer action shots over stock-looking poses
- Use consistent image treatment (same border-radius, overlays)

### Dependency Versions

- Always use the **latest stable version** of all dependencies
- Check npm for current versions before generating package.json
- No pinned old versions unless there's a specific compatibility issue
- Use `@latest` or explicit latest version numbers

**Current minimums (update as needed):**
- next: 15.x+
- react: 19.x+
- tailwindcss: 4.x+
- @headlessui/react: latest
- framer-motion: latest
- lucide-react: latest
- typescript: 5.x+

**Before generating package.json:**
Run `npm view <package> version` mentally or check npmjs.com for latest stable.

---

## File Structure

Output these files to `/tmp/webcreator-builds/<sitename>/`:

```
/tmp/webcreator-builds/<sitename>/
├── postcss.config.mjs       ← REQUIRED for Tailwind v4
├── src/app/
│   ├── layout.tsx           ← Root layout with fonts, metadata, theme script
│   ├── page.tsx             ← Full page with all sections ('use client')
│   ├── globals.css          ← Tailwind v4 with @theme color tokens
│   └── components/
│       └── ThemeToggle.tsx  ← REQUIRED: Theme toggle component
```

**⚠️ ThemeToggle.tsx is MANDATORY** — Don't inline the toggle logic in page.tsx. Create the separate component file.

---

## Subdomain Naming Convention

**The subdomain should match the company's current domain name.**

When deploying demo sites, the subdomain is derived from the original business URL:

| Original URL | Demo Subdomain | Full Demo URL |
|--------------|----------------|---------------|
| `https://capitolplumbing.com` | `capitolplumbing` | `capitolplumbing.webcreator.chaincatalyst.dev` |
| `https://www.triggs-plumbing.com` | `triggs-plumbing` | `triggs-plumbing.webcreator.chaincatalyst.dev` |
| `https://joes-hvac.net` | `joes-hvac` | `joes-hvac.webcreator.chaincatalyst.dev` |

**Logic:**
1. Extract domain from original URL (strip `www.` and TLD)
2. Use exact domain name (preserves hyphens, casing normalized to lowercase)
3. Fall back to slugified business name only if URL is unavailable

**Why this matters:**
- Prospects immediately recognize the demo is for THEIR business
- No confusion from altered/abbreviated names
- Professional appearance (looks like it could be their real subdomain)

**The `sitename` folder and spec filename should also use this convention.**

---

## postcss.config.mjs (REQUIRED)

**Tailwind v4 requires the @tailwindcss/postcss plugin.** Create this file at project root:

```js
export default {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};
```

Then install dependencies:
```bash
npm install -D @tailwindcss/postcss
npm install @headlessui/react
```

**Without postcss.config.mjs, Tailwind styles will NOT render.**

### Required Dependencies Summary
```json
{
  "dependencies": {
    "@headlessui/react": "^2.0.0",
    "framer-motion": "^11.0.0",
    "lucide-react": "^0.400.0"
  },
  "devDependencies": {
    "@tailwindcss/postcss": "^4.0.0"
  }
}
```

---

## layout.tsx Template

```tsx
import type { Metadata } from 'next';
import { DisplayFont, BodyFont } from 'next/font/google';
import './globals.css';

const displayFont = DisplayFont({ 
  subsets: ['latin'], 
  variable: '--font-display',
  weight: ['400', '700'],
});

const bodyFont = BodyFont({ 
  subsets: ['latin'], 
  variable: '--font-body',
  weight: ['400', '500', '700'],
});

export const metadata: Metadata = {
  title: 'Business Name | Tagline',
  description: 'SEO description here',
  robots: { index: false, follow: false }, // REQUIRED for demos
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${displayFont.variable} ${bodyFont.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{
          __html: `
            (function() {
              const stored = localStorage.getItem('theme');
              if (stored === 'dark' || (!stored && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
                document.documentElement.classList.add('dark');
              }
            })();
          `
        }} />
      </head>
      <body className="font-body antialiased bg-primary-50 dark:bg-primary-950 text-primary-900 dark:text-primary-50">
        {children}
      </body>
    </html>
  );
}
```

---

## globals.css Template (Tailwind v4)

**⚠️ DO NOT COPY THESE PLACEHOLDER VALUES! Get the REAL colors from the spec file.**

**NO BASE/NEUTRAL SCALE** - Use primary/secondary for ALL backgrounds and text!

### ⚠️ CRITICAL: Tailwind v4 Dark Mode Fix

**Tailwind v4 defaults to `prefers-color-scheme` media query for dark mode, NOT the `.dark` class!**

You MUST add this line immediately after `@import "tailwindcss"` to enable class-based dark mode:

```css
@custom-variant dark (&:where(.dark, .dark *));
```

Without this line, the `.dark` class will NOT work and dark mode will be broken.

```css
@import "tailwindcss";

/* ⚠️ REQUIRED: Enable class-based dark mode for Tailwind v4 */
@custom-variant dark (&:where(.dark, .dark *));

@theme {
  /* ===========================================
     ⚠️ COPY COLORS FROM THE SPEC FILE!
     The spec has a @theme block - use THOSE exact hex values!
     
     NO BASE/NEUTRAL SCALE - Use primary/secondary for
     tinted backgrounds instead of plain white/black!
     
     Uses Tailwind-style 50-950 scale:
     50-200 = light (backgrounds)
     300-400 = mid-light (borders)
     500 = base shade
     600-700 = mid-dark (hover, emphasis)
     800-950 = dark (text, contrast)
     =========================================== */
  
  /* PRIMARY COLOR - Full scale from spec */
  /* Used for: main backgrounds, headings, body text, borders */
  --color-primary-50: <COPY_FROM_SPEC>;   /* Light bg (light mode) */
  --color-primary-100: <COPY_FROM_SPEC>;
  --color-primary-200: <COPY_FROM_SPEC>;  /* Borders (light mode) */
  --color-primary-300: <COPY_FROM_SPEC>;
  --color-primary-400: <COPY_FROM_SPEC>;  /* Muted text (dark mode) */
  --color-primary-500: <COPY_FROM_SPEC>;  /* Base brand color */
  --color-primary-600: <COPY_FROM_SPEC>;
  --color-primary-700: <COPY_FROM_SPEC>;
  --color-primary-800: <COPY_FROM_SPEC>;  /* Body text (light), borders (dark) */
  --color-primary-900: <COPY_FROM_SPEC>;  /* Headings (light mode) */
  --color-primary-950: <COPY_FROM_SPEC>;  /* Dark bg (dark mode) */
  
  /* SECONDARY COLOR - Full scale */
  /* Used for: alternate sections, cards, feature panels */
  --color-secondary-50: <COPY_FROM_SPEC>;  /* Alt section bg (light) */
  --color-secondary-100: <COPY_FROM_SPEC>;
  --color-secondary-200: <COPY_FROM_SPEC>;
  --color-secondary-300: <COPY_FROM_SPEC>;
  --color-secondary-400: <COPY_FROM_SPEC>;
  --color-secondary-500: <COPY_FROM_SPEC>;
  --color-secondary-600: <COPY_FROM_SPEC>;
  --color-secondary-700: <COPY_FROM_SPEC>;
  --color-secondary-800: <COPY_FROM_SPEC>;
  --color-secondary-900: <COPY_FROM_SPEC>;
  --color-secondary-950: <COPY_FROM_SPEC>;  /* Alt section bg (dark) */
  
  /* TERTIARY COLOR - Full scale */
  /* Used for: accents, CTAs, highlights */
  --color-tertiary-50: <COPY_FROM_SPEC>;
  --color-tertiary-100: <COPY_FROM_SPEC>;
  --color-tertiary-200: <COPY_FROM_SPEC>;
  --color-tertiary-300: <COPY_FROM_SPEC>;
  --color-tertiary-400: <COPY_FROM_SPEC>;
  --color-tertiary-500: <COPY_FROM_SPEC>;  /* CTA buttons */
  --color-tertiary-600: <COPY_FROM_SPEC>;  /* CTA hover */
  --color-tertiary-700: <COPY_FROM_SPEC>;
  --color-tertiary-800: <COPY_FROM_SPEC>;
  --color-tertiary-900: <COPY_FROM_SPEC>;
  --color-tertiary-950: <COPY_FROM_SPEC>;
  
  /* Font Families */
  --font-display: var(--font-display);
  --font-body: var(--font-body);
}

/* Font utilities */
.font-display {
  font-family: var(--font-display), serif;
}

.font-body {
  font-family: var(--font-body), sans-serif;
}

/* Smooth scrolling */
html {
  scroll-behavior: smooth;
}

/* Custom Scrollbar */
::-webkit-scrollbar {
  width: 10px;
  height: 10px;
}

::-webkit-scrollbar-track {
  background: var(--color-primary-100);
}

.dark ::-webkit-scrollbar-track {
  background: var(--color-primary-900);
}

::-webkit-scrollbar-thumb {
  background: var(--color-primary-400);
  border-radius: 5px;
}

.dark ::-webkit-scrollbar-thumb {
  background: var(--color-primary-600);
}

::-webkit-scrollbar-thumb:hover {
  background: var(--color-primary-500);
}

/* Firefox */
* {
  scrollbar-width: thin;
  scrollbar-color: var(--color-primary-400) var(--color-primary-100);
}

.dark * {
  scrollbar-color: var(--color-primary-600) var(--color-primary-900);
}

/* Dark mode - enabled by class or media query */
@media (prefers-color-scheme: dark) {
  :root:not(.light) {
    color-scheme: dark;
  }
}

.dark {
  color-scheme: dark;
}
```

**Example:** If the spec says `--color-primary-500: #ef4444;` then use EXACTLY `#ef4444` in your globals.css.

### Dark Mode Usage in Components

Always use `dark:` variants with PRIMARY/SECONDARY for tinted backgrounds:
```tsx
// ✅ Correct - tinted backgrounds with brand colors
<div className="bg-primary-50 dark:bg-primary-950">
  <h1 className="text-primary-900 dark:text-primary-50">Title</h1>
  <p className="text-primary-700 dark:text-primary-300">Body text</p>
</div>

// ✅ Correct - alternate section with secondary
<section className="bg-secondary-50 dark:bg-secondary-950">
  <h2 className="text-secondary-900 dark:text-secondary-50">Section Title</h2>
</section>

// ✅ Correct - glassmorphic card
<div className="bg-white/80 dark:bg-primary-900/60 backdrop-blur-lg border border-primary-200 dark:border-primary-800">

// ❌ Wrong - plain white/black (no brand identity)
<div className="bg-white dark:bg-gray-900">

// ❌ Wrong - base colors don't exist
<div className="bg-base-50 dark:bg-base-950">
```

---

## Brand Color Integration

**If the prospect has strong existing branding** (identified in the evaluation), incorporate their colors:

1. **Extract brand colors** from evaluation's `brandAnalysis.colors` field
2. **Use their primary brand color** as `--color-primary` or `--color-secondary`
3. **Maintain contrast** - ensure text remains readable
4. **Enhance, don't copy** - make their colors pop with better saturation/vibrancy

Example: If prospect uses blue (#1e40af), you might use:
```css
--color-primary: #2563eb;    /* Their blue, more vibrant */
--color-secondary: #f59e0b;  /* Complementary orange for contrast */
```

---

## page.tsx Requirements

### Structure
```tsx
'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, useInView, AnimatePresence } from 'framer-motion';
import { 
  Phone, Mail, MapPin, Clock, Star, ChevronRight, 
  X, Menu, // ... other icons 
} from 'lucide-react';

// Components
function DemoBanner({ onDismiss }: { onDismiss: () => void }) { /* ... */ }
function AnimatedCounter({ target, suffix }: { target: number; suffix?: string }) { /* ... */ }
function Header({ bannerVisible }: { bannerVisible: boolean }) { /* ... */ }

// Sections
function Hero() { /* Animated background + headline + CTA */ }
function ProblemSection() { /* Pain points + solution */ }
function ServicesSection() { /* Cards with VARIED hover effects */ }
function SocialProofSection() { /* Testimonials + AnimatedCounter stats */ }
function ProcessSection() { /* How it works steps */ }
function FAQSection() { /* Accordion */ }
function CTASection() { /* Final CTA with animation */ }
function Footer() { /* Contact + © ChainCatalyst Demo */ }

export default function Page() {
  const [bannerVisible, setBannerVisible] = useState(true);
  
  return (
    <main>
      <AnimatePresence>
        {bannerVisible && <DemoBanner onDismiss={() => setBannerVisible(false)} />}
      </AnimatePresence>
      <Header bannerVisible={bannerVisible} />
      <Hero />
      <ProblemSection />
      <ServicesSection />
      <SocialProofSection />
      <ProcessSection />
      <FAQSection />
      <CTASection />
      <Footer />
    </main>
  );
}
```

### Required Sections (9 minimum)
1. **Demo Banner** — Dismissible, sticky
2. **Hero** — Animated background, headline, CTA
3. **Problem/Value Prop** — Pain points → solution
4. **Services** — Cards with varied hover effects
5. **Social Proof** — Testimonials + animated stats
6. **Process** — How it works
7. **FAQ** — Accordion style
8. **Final CTA** — Animated button, urgency
9. **Footer** — Contact, hours, © ChainCatalyst Demo

---

## Content Anonymization (REQUIRED)

This is a DEMO - all identifying content must be anonymized:

| Field | Format |
|-------|--------|
| Business Name | Use creative alternative from spec |
| Phone | (555) XXX-XXXX |
| Email | hello@example-[type].com |
| Address | 123 Main Street, [City], [State] |
| Testimonial names | Fictional (Sarah M., James K.) |
| Social links | Set to "#" |
| Footer | © [Year] ChainCatalyst Demo |

---

## Animation Patterns

### Hero Background
```tsx
<motion.div
  className="absolute top-20 left-10 w-72 h-72 bg-accent-primary/20 rounded-full blur-3xl"
  animate={{
    x: [0, 50, 0],
    y: [0, 30, 0],
    scale: [1, 1.1, 1]
  }}
  transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
/>
```

### CTA Button
```tsx
<motion.a
  href="#contact"
  className="inline-flex items-center gap-3 px-10 py-5 bg-accent-primary text-white font-bold"
  animate={{ scale: [1, 1.02, 1] }}
  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
  whileHover={{ scale: 1.05, boxShadow: "0 25px 50px rgba(220, 38, 38, 0.4)" }}
  whileTap={{ scale: 0.98 }}
>
  {/* Ring pulse effect */}
  <motion.span
    className="absolute inset-0 border-2 border-accent-primary rounded-lg"
    animate={{ scale: [1, 1.15], opacity: [0.7, 0] }}
    transition={{ duration: 1.5, repeat: Infinity, ease: "easeOut" }}
  />
  <span className="relative z-10">Book Now</span>
</motion.a>
```

### Glassmorphic Card (REQUIRED PATTERN)
```tsx
// Base glassmorphic card - USE THIS as the foundation
<motion.div
  className="bg-white/80 dark:bg-primary-900/60 backdrop-blur-lg border border-primary-200 dark:border-primary-800 rounded-2xl shadow-lg shadow-black/5 p-6"
  whileHover={{ y: -4, boxShadow: "0 25px 50px rgba(0,0,0,0.15)" }}
>
  {/* Card content */}
</motion.div>

// Glassmorphic feature panel
<div className="bg-gradient-to-br from-white/70 to-white/40 dark:from-primary-900/70 dark:to-primary-900/40 backdrop-blur-xl border border-primary-200/30 dark:border-primary-800/30 rounded-3xl">
  {/* Panel content */}
</div>

// Glassmorphic stat box
<div className="bg-tertiary-500/10 backdrop-blur-sm border border-tertiary-500/20 rounded-xl p-4">
  <span className="text-3xl font-bold text-tertiary-600 dark:text-tertiary-400">500+</span>
  <span className="text-primary-600 dark:text-primary-400">Happy Customers</span>
</div>
```

### Card Hover (vary these!)
```tsx
// Option A: Lift + Shadow (combine with glassmorphic base)
whileHover={{ y: -8, boxShadow: "0 25px 50px rgba(0,0,0,0.2)" }}

// Option B: Scale + Glow
whileHover={{ scale: 1.02, boxShadow: "0 0 30px rgba(var(--accent-rgb), 0.3)" }}

// Option C: Border Reveal
whileHover={{ borderColor: "rgba(var(--accent-rgb), 0.5)" }}
```

### Animated Counter
```tsx
function AnimatedCounter({ target, suffix = '' }: { target: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (isInView) {
      const duration = 2000;
      const startTime = Date.now();
      const animate = () => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        setCount(Math.floor(progress * target));
        if (progress < 1) requestAnimationFrame(animate);
      };
      animate();
    }
  }, [isInView, target]);

  return <span ref={ref}>{count}{suffix}</span>;
}
```

---

## Final Checklist

Before submitting, verify:

**⛔ NON-NEGOTIABLES (must pass ALL):**
- [ ] All dependencies are latest stable versions
- [ ] Demo banner is `fixed top-0` with solid background and dismiss button
- [ ] **globals.css has `@custom-variant dark (&:where(.dark, .dark *));`** ← CRITICAL for Tailwind v4!
- [ ] ThemeToggle.tsx component exists in components/ folder  
- [ ] Theme toggle is visible in navigation header
- [ ] Theme toggle WORKS (clicking changes all colors)
- [ ] layout.tsx has theme detection script in <head>
- [ ] Navigation is `fixed` (not sticky) with solid background
- [ ] NO `bg-base-*` or `text-base-*` anywhere (base colors don't exist!)
- [ ] Using `text-primary-900 dark:text-primary-50` for headings
- [ ] Using `bg-primary-50 dark:bg-primary-950` for main backgrounds
- [ ] Using `bg-secondary-50 dark:bg-secondary-950` for alternate sections
- [ ] NO `bg-primary` / `bg-secondary` / `bg-tertiary` without shade
- [ ] NO hardcoded SVG fills like `fill="#ffffff"`
- [ ] Section divider SVG fills match the FOLLOWING section's background
- [ ] `grep -c "dark:"` returns 50+ occurrences
- [ ] Focus states on all interactive elements
- [ ] All 9 sections present
- [ ] Custom scrollbar styling in globals.css (Webkit + Firefox)
- [ ] HeadlessUI used for interactive elements (FAQ Disclosure, theme Switch, modals Dialog)

**🎨 CREATIVE FREEDOM (verify matches spec's Creative Direction):**
- [ ] Animation intensity matches spec (subtle/moderate/dynamic)
- [ ] Hero background type fits brand mood
- [ ] Card hover effects are VARIED (at least 2-3 different)
- [ ] Typography matches brand personality
- [ ] Colors from spec applied correctly

**Quality checks:**
- [ ] 5+ colors used throughout
- [ ] Header uses glassmorphic styling
- [ ] Cards use glassmorphic styling
- [ ] At least 2-3 other elements use glassmorphic effects
- [ ] No contrast issues in light OR dark mode
- [ ] Mobile responsive
- [ ] All content anonymized
- [ ] Site feels UNIQUE, not template-ish

---

## Example Quality Reference

See deployed demos for quality reference:
- https://stramowskiheating.webcreator.chaincatalyst.dev/

The goal: Every site should match or exceed this quality level.

---

*Remember: You're capable of extraordinary creative work. Don't play it safe. Make something that makes people say "WOW."*
