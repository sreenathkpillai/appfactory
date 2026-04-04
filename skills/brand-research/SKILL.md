---
name: brand-research
description: Research a client's brand online and produce a brand brief with colors, tone, and style preferences. Use when assembling an app and the client's brand colors or style direction are unknown, before a client meeting to prepare context, or when the feature-selector skill needs color and skin inputs.
---

# Brand Research

Research a client's brand identity and produce a structured brief that feeds into the feature-selector skill.

## Process

1. **Receive client name.** If no client is provided, skip to defaults (step 5).

2. **Search for brand info.** Use `WebSearch` to find:
   - Client's main website
   - Brand guidelines or press kits (often at `/brand`, `/press`, `/media`)
   - Recent marketing materials or product pages

3. **Extract brand signals.** From the website and search results, identify:
   - **Primary color** — dominant brand color (logo, buttons, headers)
   - **Secondary color** — supporting color (backgrounds, secondary actions)
   - **Accent color** — highlight color (CTAs, alerts, badges)
   - **Tone** — how the brand communicates (formal vs. casual, bold vs. understated)
   - **Style cues** — flat design, gradients, glassmorphism, editorial layout, etc.

4. **Map tone to skin preferences.** Use this table (matches feature-selector heuristics):

   | Brand Tone | Skin Mood | Skin Style |
   |-----------|-----------|------------|
   | Tech startup, modern SaaS | modern | glassmorphism |
   | Enterprise, corporate | corporate | flat or minimal |
   | Luxury brand, premium | luxury | editorial |
   | Consumer app, friendly | playful | neumorphism |
   | Minimal, clean | minimal | flat |

5. **Apply defaults when needed.** If no client is provided or research yields nothing:
   - Primary: `#6366f1` (indigo)
   - Secondary: `#8b5cf6` (purple)
   - Accent: `#f59e0b` (amber)
   - Tone: modern
   - Style: glassmorphism

6. **Write the brand brief.** Save to `.context/clients/<client-slug>/brand.md`:

   ```markdown
   # Brand Brief: Client Name

   ## Colors
   - Primary: #hex (usage note)
   - Secondary: #hex (usage note)
   - Accent: #hex (usage note)

   ## Tone
   corporate | modern | luxury | playful | minimal

   ## Style Direction
   Preferred skin mood and style for feature-selector.

   ## Notes
   Any relevant brand observations from research.
   ```

7. **Output hex colors.** Print the three hex values so the caller can feed them directly into a compose YAML `colors` block:
   ```yaml
   colors:
     primary: "#hex"
     secondary: "#hex"
     accent: "#hex"
   ```

## Examples

**Before a meeting:**
"Research Acme Corp's brand for the upcoming meeting" — search Acme Corp, extract colors from their site, identify brand tone, write `.context/clients/acme-corp/brand.md`.

**During assembly:**
"We need colors for this project, the client is Nike" — search Nike brand, produce black/white/orange palette with bold/athletic tone, output hex colors and skin preferences.

**No client info:**
"Start a new project, no client yet" — skip research, apply defaults, note that colors can be updated later.
