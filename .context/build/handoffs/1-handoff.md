# Phase 1 Handoff: Foundation Schemas + Catalog Loader

**Phase:** 1 (Tasks 1-2)
**Status:** Complete
**Date:** 2026-04-03 (retroactive)

---

## What Was Built

### Task 1: Variant & Skin Schemas

| File | Action | Purpose |
|------|--------|---------|
| `src/compose/variant-schema.ts` | Created | Zod schema for `variant.json` files |
| `src/compose/skin-schema.ts` | Created | Zod schema for `skin.json` files |
| `src/compose/schema.ts` | Modified | Added `hasVariants`, `hasSkins`, `serverDir` fields to feature manifest |

**Variant schema** defines: `id`, `file`, `description`, `whenToUse`, `capabilities` (string array), `complexity` (low/medium/high), `dependencies` (string array). The file-level schema is an array with a minimum of 1 entry.

**Skin schema** defines: `id`, `file`, `description`, `mood`, `style`, `bestFor` (string array), `colorTokensUsed` (string array), `compatibleWith` (string array, min 1). File-level schema: array, min 1, max 15.

**Feature manifest additions:** Three new optional fields on `featureManifestSchema`:
- `hasVariants: z.boolean().default(false)`
- `hasSkins: z.boolean().default(false)`
- `serverDir: z.string().optional()`

### Task 2: Updated Catalog Loader

| File | Action | Purpose |
|------|--------|---------|
| `src/compose/catalog.ts` | Modified | `LoadedFeature` interface, variant/skin loading, prompt generation |
| `scripts/validate-catalog.ts` | Modified | Prints variant/skin counts per feature |

**LoadedFeature** interface now carries: `manifest`, `variants` (VariantFile or undefined), `skins` (SkinFile or undefined), `dir` (absolute path to feature directory).

**Loading behavior:** When `manifest.hasVariants` is true, loads `variants/variant.json` from the feature directory and validates with Zod. Same for `hasSkins` with `skins/skin.json`. Failures are collected and thrown as a single aggregate error.

**catalogToPrompt()** now renders variant descriptions (id, complexity, description, whenToUse, capabilities) and skin metadata (id, style, mood, description, bestFor, compatibleWith) in the prompt output.

**validate-catalog.ts** prints variant and skin counts alongside feature ID and category.

---

## Key Decisions

1. **Variant schema has no `testIds` field.** The Zod schema (`variant-schema.ts`) does not include `testIds` in its definition. The component standard doc (written later in Phase 3, Task 5) specifies `testIds` as a required field in `variant.json`. This is a schema-standard mismatch that was not caught during Phase 1 because the standard did not yet exist.

2. **Skin cap at 15.** The `skinFileSchema` enforces a max of 15 skins per feature via `.max(15)`. The implementation plan says 10-15. The schema chose the upper bound.

3. **`compatibleWith` minimum 1.** Skins must declare at least one compatible variant. This prevents orphan skins that work with nothing.

4. **Aggregate error reporting.** The catalog loader collects all validation errors and throws them in a single message, rather than failing fast on the first error. This is better for developer experience during catalog development.

5. **Feature ID must match directory name.** Enforced at catalog load time (`manifest.id !== dir.name` check). Prevents confusion from mismatched IDs.

---

## Deviations from Plan

- None significant. The plan called for these exact files and behaviors.

---

## Audit Findings (Retroactive)

No formal pre-audit or post-audit was run for Phase 1. These findings are retroactive, identified during handoff preparation:

| Severity | Finding |
|----------|---------|
| **HIGH** | `variant-schema.ts` does not include `testIds` field. The component standard (Task 5) requires it. The schema and standard are out of sync. Phase 3 or earlier should reconcile this. |
| **MEDIUM** | No runtime validation that variant `file` paths actually exist on disk. The catalog loader trusts the declared filenames. If a variant.json references `social-oauth.tsx` but the file is missing, the catalog loads successfully but downstream generation will fail. |
| **LOW** | `validate-catalog.ts` only previews the first 50 lines of the prompt. For a large catalog, this limits debugging. Acceptable for now. |

---

## Codebase State

- All schema files compile (TypeScript).
- Catalog loader works with features that have `hasVariants: false, hasSkins: false` (backward compat).
- Catalog loader works with features that declare variants and skins (validated in Phase 2 with auth-login).
- No features existed in `features/` during Phase 1, so the catalog loaded an empty set.

---

## Prerequisites for Phase 2

1. `features/` directory must exist at the expected path relative to `src/compose/catalog.ts` (already exists).
2. A feature with `hasVariants: true` and `hasSkins: true` is needed to validate the full loading pipeline (Task 3 provides this).
3. `src/colors/palette.ts` must exist for Task 4 (pre-existing from the original monolithic generator).
