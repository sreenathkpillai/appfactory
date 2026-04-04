---
name: library-growth
description: Autonomous loop that grows the App Factory feature library by identifying gaps, researching features, designing components, testing them, and committing to the repo. Use when growing the feature library autonomously, running overnight build loops, or filling gaps in the component catalog.
---

# Library Growth

Autonomous growth loop for the App Factory feature library. Scans the catalog, identifies gaps, researches missing features, designs components, validates with Playwright, and commits -- repeating until targets are met or the session ends.

## Targets

- Every feature: at least 10 variants
- Every feature: at least 20 skins
- All common SaaS features covered (see `references/common-features.md`)

## Workflow

### 1. Scan Library Status

Read every `features/*/feature.json` manifest. For each feature, count:

- Total variants (entries in `variants` array)
- Total skins (entries in `skins` array)
- Current status (`researched`, `in-progress`, `complete`)

Build a gap report as a sorted priority list.

### 2. Identify Gaps

Compare the catalog against `references/common-features.md`. Classify gaps into three tiers:

| Priority | Condition | Action |
|----------|-----------|--------|
| P0 | Feature missing entirely | Invoke `feature-research` |
| P1 | Feature has fewer than 10 variants | Invoke `component-designer` (variant mode) |
| P2 | Feature has fewer than 20 skins | Invoke `component-designer` (skin mode) |

### 3. Execute by Priority

Process P0 items first, then P1, then P2.

**For missing features (P0):**
1. Invoke `feature-research` skill with the feature ID
2. Feature research will invoke `component-designer` for each variant
3. Verify all variants pass build and Playwright tests

**For low-variant features (P1):**
1. Read the existing feature brief at `.context/research/<feature-id>/brief.md`
2. Identify unbuilt variants from the brief
3. Invoke `component-designer` for each missing variant
4. If no unbuilt variants remain, research additional variants via `WebSearch`

**For low-skin features (P2):**
1. Read existing variants for the feature
2. Invoke `component-designer` in skin mode, passing an existing variant as the base
3. Target diverse visual styles: minimal, corporate, playful, dark-first, glassmorphism

### 4. Validate and Commit

After each component is designed:

1. Run `pnpm run build` to verify no TypeScript or import errors
2. Run Playwright visual test against the component
3. If both pass, commit with message: `feat: add <feature>/<variant-or-skin>`
4. Update the feature manifest (`feature.json`) with the new entry

If validation fails, fix the issue and retry once. If it fails again, log the failure and move to the next item.

### 5. Report Progress

After each cycle through the priority list, output a summary:

- Features added
- Variants added
- Skins added
- Failures (with reasons)
- Remaining gaps

Continue looping until all targets are met or the session approaches its limit.

## Resuming a Session

When starting a new session, re-run step 1 (scan) to pick up where the last session left off. The feature manifests are the source of truth for what exists.
