---
name: component-designer
description: Design and build production-quality component variants and skins for the App Factory feature library. Wraps the frontend-design skill with App Factory context and a Playwright verification loop. Use when designing new variants, creating skins, or iterating on component aesthetics.
---

# Component Designer

Design production-quality variants and skins for the App Factory feature library. Invoke the `frontend-design` skill with App Factory-specific constraints, write output to the correct feature path, verify with Playwright, and register the result.

## Workflow

### 1. Gather Context

Read these files from the target feature directory:

- `features/<feature-id>/feature.json` — feature metadata, slot contract, props interface
- `features/<feature-id>/variants/variant.json` or `skins/skin.json` — existing registry
- 1-2 existing variant/skin TSX files — learn the pattern, imports, prop shapes
- `.context/research/<feature-id>/brief.md` — feature brief (if it exists)

If any file is missing, ask the user before proceeding.

### 2. Design the Component

Invoke the `frontend-design` skill. Provide it with:

- **Component requirements** from the user's request
- **Existing variant source code** as reference for structure and prop contract
- **Color system** — Read `references/color-system.md` for the full token spec. Three analogous scales: `primary` (base/backgrounds/text), `secondary` (alternate sections), `tertiary` (CTAs/accents). 50-950 each. Dark mode backgrounds at `*-950`. Never plain white/black/gray.
- **Target constraint** — self-contained page-level component with its own atmospheric background (gradient mesh, floating orbs, dot grids, grain texture), layout, and depth. NOT flat solid backgrounds.

Pass the quality checklist from `references/quality-checklist.md` as acceptance criteria.

**Icon library:** Use `@phosphor-icons/react` (Light or Regular weight) as the primary icon library. Fall back to `react-icons` if Phosphor doesn't have a needed icon. Never use Lucide — it's an AI tell.

**Accessible interactive elements:** Use `@headlessui/react` for complex interactive components (Dialog, Disclosure, Menu, Popover, Switch, Tab, Transition). These provide full accessibility (ARIA, keyboard nav, focus management) out of the box. Use HeadlessUI's unstyled components + Tailwind for styling.

### 3. Write the Output

Write the generated TSX to the correct path:

- Variant: `features/<feature-id>/variants/<variant-id>.tsx`
- Skin: `features/<feature-id>/skins/<skin-id>.tsx`

Use kebab-case for file names. One component per file.

### 4. Verify with Playwright

Start the harness and visually verify the component:

```bash
pnpm --filter harness dev
```

Then use the Playwright MCP tools:

1. Navigate to the component route in the harness
2. Take a screenshot
3. Check for rendering issues: missing backgrounds, broken layout, overflow, invisible text
4. If issues found, fix the TSX and re-screenshot (max 3 attempts)
5. If still broken after 3 attempts, stop and report the issue to the user

### 5. Register the Variant/Skin

Update `variant.json` or `skin.json` with the new entry:

```json
{
  "id": "<variant-id>",
  "name": "<Human Readable Name>",
  "description": "<one-line description>",
  "file": "./<variant-id>.tsx",
  "tags": ["<relevant>", "<tags>"]
}
```

### 6. Commit

Commit the new/modified files using conventional commits:

- New variant: `feat(<feature-id>): add <variant-id> variant`
- New skin: `feat(<feature-id>): add <skin-id> skin`
- Iteration fix: `fix(<feature-id>): resolve rendering issues in <id>`

## Examples

**"Design a magic-link login variant"**
1. Read `features/auth-login/feature.json` and existing variants
2. Invoke `frontend-design` with magic-link login requirements + existing variant code as reference
3. Write to `features/auth-login/variants/magic-link.tsx`
4. Playwright: navigate, screenshot, verify
5. Update `variant.json`, commit

**"Create a neon-glow dashboard skin"**
1. Read `features/dashboard/feature.json` and existing skins
2. Invoke `frontend-design` with dark neon aesthetic requirements
3. Write to `features/dashboard/skins/neon-glow.tsx`
4. Playwright: navigate, screenshot, verify
5. Update `skin.json`, commit

## References

- `references/quality-checklist.md` — mandatory quality gates for every component
- `references/design-aesthetics.md` — proven design patterns, animation systems, glassmorphism standards, and WOW factor guidelines. **Read this before designing any component.** It defines the visual bar: glassmorphism on 3+ elements, varied card hover effects, animated CTAs, micro-interactions on every interactive element, full dark mode with tinted backgrounds.
