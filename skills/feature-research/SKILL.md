---
name: feature-research
description: Research modern implementations of a feature category using web search, then produce a feature brief that guides variant creation. Use when researching new features to add to the library, planning feature variants, or identifying gaps in the feature catalog.
---

# Feature Research

Research modern implementations of a named feature category (e.g., "auth", "payments", "notifications") and produce a structured brief that drives variant creation.

## Inputs

Receive a `feature-id` string (kebab-case, e.g., `auth`, `payments`, `notifications`).

## Workflow

### 1. Web Research

Use `WebSearch` to gather current patterns and best practices:

- Search for "modern {feature} patterns 2025", "best practices SaaS {feature}", "{feature} implementation approaches"
- Target 3-5 high-quality sources (official docs, engineering blogs, architecture guides)
- Focus on what real SaaS products ship today, not theoretical patterns

### 2. Identify Variants

From research, extract the common variants users expect. For each variant, capture:

- **Name** -- short label (e.g., "magic-link", "oauth-google")
- **What it does** -- one-sentence description
- **When to use** -- the scenario where this variant is the right choice
- **Complexity** -- low / medium / high
- **Key dependencies** -- npm packages, external services, APIs required

Aim for 5-15 variants per feature. Prefer breadth over depth at this stage.

### 3. Write Feature Brief

Create `.context/research/<feature-id>/brief.md` with this structure:

```markdown
# Feature Brief: <Feature Name>

## Overview
One paragraph summarizing the feature category and its role in a SaaS app.

## Variants

### <variant-name>
- **Description:** What it does
- **When to use:** Scenario guidance
- **Complexity:** low | medium | high
- **Dependencies:** list of packages/services

(repeat for each variant)

## Implementation Considerations
- Shared patterns across variants
- Security concerns
- Accessibility requirements
- Performance implications

## Recommended Stack
- Primary packages and why
- Alternative options with tradeoffs
```

### 4. Create Feature Manifest

Create or update `features/<feature-id>/feature.json`:

```json
{
  "id": "<feature-id>",
  "name": "<Feature Name>",
  "description": "Brief description",
  "variants": [],
  "skins": [],
  "status": "researched"
}
```

Set `status` to `"researched"`. The `variants` array populates as `component-designer` builds each one.

### 5. Dispatch Variant Design

Invoke the `component-designer` skill for each variant identified in the brief. Pass:

- Feature ID
- Variant name
- Brief path for reference context

Process variants sequentially -- each must pass validation before starting the next.

## Quality Checks

- Brief must contain at least 5 variants
- Every variant must have all four fields (description, when-to-use, complexity, dependencies)
- Feature manifest must be valid JSON
- No placeholder or TODO content in the brief
