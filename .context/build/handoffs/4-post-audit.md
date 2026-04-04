# Phase 4 Post-Audit: Infrastructure (Tasks 7-9)

**Auditor:** Devil's Advocate (ultrathink)
**Date:** 2026-04-03
**Scope:** `src/compose/resolver.ts`, `src/compose/generator.ts`, `src/compose/validate-component.ts`, `src/compose/assembler.ts`, `src/compose/assembler-helpers.ts`, `src/compose/assembler-layouts.ts`

---

## Summary

Phase 4 built the three core infrastructure modules: dependency resolver, generation engine with post-gen validation, and the 9-step project assembler. The code is structurally sound, well-separated by responsibility, and all files stay under the 300-line limit. However, there are several issues ranging from a critical one-directional conflict bug to missing error handling and unresolved Phase 3 carry-overs that were marked as blocking for Phase 4 but were never fixed.

**Totals:** 2 CRITICAL, 4 HIGH, 5 MEDIUM, 4 LOW

---

## Findings

### CRITICAL-1: One-Directional Conflict Detection Allows Invalid Feature Combinations

**File:** `src/compose/resolver.ts` (lines 117-128) + `features/auth-credentials/feature.json`

**Issue:** The conflict detection loop at step 3 only checks if `selectedMap.has(conflictId)` from the perspective of each feature's own `conflicts` array. `auth-login` declares `conflicts: ["auth-credentials"]`, but `auth-credentials` declares `conflicts: []`. If a user selects `auth-credentials` first, the loop checking `auth-credentials.conflicts` finds nothing. When it then checks `auth-login.conflicts` and finds `auth-credentials` IS in the selected map, it correctly throws. So the *detection* technically works for this pair because the loop iterates all features.

However, the `findConflictingSelected()` function at lines 186-208 (used during auto-expansion, step 2) has a real bug: it only considers a conflict a "substitution" if the features are in the same category. `auth-login` is category `"auth"` and `auth-credentials` is category `"auth"` -- so this works. But if two features in different categories declared conflicts (e.g., a `ui` component that conflicts with a `page` feature), the substitution logic would fail silently, auto-add the conflicting dependency, and then step 3 would throw a confusing error blaming the user for a conflict the resolver itself introduced.

**Impact:** Confusing, misleading error when auto-expansion introduces a conflict across categories.

**Fix:** The `findConflictingSelected` function should also handle the case where the conflict exists but the categories differ -- in that case, it should throw a `ResolverError` explaining that the dependency cannot be satisfied because it conflicts with a selected feature, rather than silently continuing and letting step 3 throw a generic conflict error.

### CRITICAL-2: Unresolved Phase 3 Blocking Items Were Not Fixed

**Files:** `features/design-system/variants/button-gradient.tsx`, `features/design-system/variants/card-glass.tsx`

**Issue:** The Phase 3 handoff explicitly listed 3 "Must-Fix (Blocking for Phase 4)" items:
1. Named exports vs default exports -- not resolved
2. `red-600/700/800` in button-gradient.tsx -- still present
3. `border-white/*` in card-glass.tsx -- still present

These were supposed to be fixed before Phase 4 work began. They remain unfixed. The `red-600/700/800` references are non-semantic Tailwind defaults that the validation gate (`validate-component.ts`) would flag as warnings on *generated* components but does not retroactively enforce on existing library variants. This means the reference implementations that AI reads as RAG context contain bad patterns the AI will replicate.

**Impact:** AI generation prompts will contain `red-600` and `border-white/10` in variant source code, teaching the AI to use non-semantic colors. The validator will then flag the AI's output. The factory's own library violates the rules the factory enforces.

**Fix:** Replace `red-600/700/800` with `error-600/700/800` (or equivalent semantic tokens). Replace `border-white/*` with the `glass` CSS class border handling. Resolve the named/default export question by updating the component standard.

---

### HIGH-1: Self-Referencing Feature in `requires` Is Not Guarded

**File:** `src/compose/resolver.ts` (lines 76-113)

**Issue:** Nothing prevents a feature.json from declaring `requires: ["itself"]`. If a feature listed its own ID in `requires`, the expansion loop would find it already in `selectedMap`, skip it (line 82: `if (selectedMap.has(depId)) continue`), and no error would be raised. While this is "safe" (no crash), it masks a malformed manifest. The catalog loader (`catalog.ts` lines 107-129) also does not check for self-references.

**Impact:** Silently accepts malformed manifests that would confuse future debugging.

**Fix:** Add a self-reference check in `loadCatalog()` validation or in the resolver expansion loop.

### HIGH-2: No `try/catch` on Template Copy in Assembler

**File:** `src/compose/assembler.ts` (lines 67-68)

**Issue:** `cpSync(TEMPLATE_DIR, projectDir, { recursive: true })` will throw an unhandled `ENOENT` if the `template/` directory does not exist. The `TEMPLATE_DIR` is resolved relative to the compiled output (`join(__dirname, "../../template")`), which means it depends on the build/execution context being correct. If someone runs the code from a different location, or the template directory is missing, the error message will be a raw Node.js filesystem error with no context about what went wrong.

**Impact:** Cryptic error for users if template path is wrong.

**Fix:** Wrap in try/catch with a descriptive `AssemblerError` that says "Template directory not found at <path>. Ensure the template/ directory exists at the project root."

### HIGH-3: `countFiles()` Could Blow the Stack on Deep or Symlinked Directories

**File:** `src/compose/assembler-helpers.ts` (lines 25-36)

**Issue:** `countFiles()` uses recursion with no depth limit and no symlink detection. `readdirSync` with `withFileTypes: true` will follow symlinks by default (the `Dirent.isDirectory()` check returns true for symlink-to-directory). A circular symlink would cause infinite recursion and a stack overflow. Additionally, this function is called on the freshly-copied template directory, which itself includes `node_modules` (excluded) but could include other deep nested structures.

**Impact:** Stack overflow on circular symlinks. Unlikely in practice with a controlled template, but the function is a general utility that could be reused.

**Fix:** Add a `maxDepth` parameter (default 20) and/or check `entry.isSymbolicLink()` before recursing.

### HIGH-4: Prisma Schema Merge Strips All Comment Lines Including Documentation

**File:** `src/compose/assembler-helpers.ts` (lines 102-138)

**Issue:** The `mergePrismaSchema()` function filters lines with:
```typescript
.filter((line) => !line.startsWith("//") || line.trim() === "")
```
This strips ALL lines starting with `//`, including Prisma `///` documentation comments that some teams use for `@db` annotations and `/// @description` tags. The condition `line.trim() === ""` is also wrong -- it keeps blank lines that happen to start with `//` (which is none), but it does NOT keep blank lines that are empty strings. The logic seems inverted: it should be `line.trim() === ""` OR `!line.startsWith("//")`, which is what the `||` does... actually on re-read, the filter REMOVES lines that start with `//` UNLESS they are blank (which `//` lines never are). So it strips all comment lines. This removes attribution, documentation, and Prisma `///` doc strings.

**Impact:** Prisma documentation comments from feature `.prisma` fragments are silently removed. If features use `/// @description` for Prisma model documentation, it is lost.

**Fix:** Only strip lines starting with `// ---` or similar delimiter comments. Preserve `///` Prisma doc comments. Or better: don't strip comments at all -- let the merged schema be readable.

---

### MEDIUM-1: `validate-component.ts` TypeScript Syntax Check Is Naive About Strings

**File:** `src/compose/validate-component.ts` (lines 69-118)

**Issue:** The bracket-balancing logic tracks single/double quotes and template literals, but has flaws:
1. It does not handle escaped backticks inside template literals correctly -- `prev !== "\\"` is a single-character lookback that fails for `\\` (an escaped backslash before a backtick).
2. It does not handle regex literals at all. A regex like `/\{/g` would increment `braceCount` incorrectly.
3. JSX content like `<div>{"{"}</div>` would increment both brace and string tracking incorrectly.

These are unlikely to cause false positives on well-formed generated code, but the gate is supposed to catch *broken* generated code, which is exactly where edge cases appear.

**Impact:** False positives or false negatives on bracket balancing for code with regex literals or tricky string escapes.

**Fix:** Document as a known limitation. For production-grade checking, use a real TypeScript parser (the plan originally called for `tsc` compiler API). The regex-based approach is a pragmatic MVP.

### MEDIUM-2: `buildMiddleware()` Produces Middleware With Trailing Comma After Last Matcher

**File:** `src/compose/assembler-helpers.ts` (lines 144-173)

**Issue:** Line 170: `uniqueMatchers.map((m) => \`    ${m},\`).join("\\n")` -- every matcher gets a trailing comma, including the last one. While JavaScript/TypeScript parsers accept trailing commas in arrays, this is inconsistent with the rest of the codebase's style and looks sloppy in generated code.

**Impact:** Cosmetic. No functional issue.

**Fix:** Use `.join(",\n")` instead and add the trailing newline separately, or accept trailing commas as intentional for diff-friendliness.

### MEDIUM-3: `buildNavItemsConfig()` Does Not Escape Strings

**File:** `src/compose/assembler-helpers.ts` (lines 180-189)

**Issue:** Nav items' `label`, `icon`, and `href` are interpolated directly into template strings without escaping. If a feature.json has a nav label containing a double quote (e.g., `"My "Special" Page"`), the generated code would be syntactically broken:
```typescript
{ href: "/special", label: "My "Special" Page", icon: "Star", group: "Main" },
```

**Impact:** Broken generated code if nav item metadata contains quotes. Unlikely with well-formed feature.json, but no validation prevents it.

**Fix:** Add string escaping for interpolated values, or validate that nav item fields do not contain quote characters during catalog loading.

### MEDIUM-4: `resolveServerFileTarget()` Basename Matching Is Fragile

**File:** `src/compose/assembler-helpers.ts` (lines 81-96)

**Issue:** The function matches a server file to its target by comparing the basename of the `providedFiles` entry to the `serverFileName`. If two features provide files with the same basename at different paths (e.g., `src/lib/auth.ts` and `src/app/api/auth/route.ts` both having basenames that don't match cleanly), or if a feature has multiple `route.ts` files at different API paths, only the first match wins. The `route.ts` fallback on lines 90-93 finds the first `providedFiles` entry ending in `/route.ts`, regardless of which API route the file belongs to.

**Impact:** If a feature provides multiple API routes (e.g., `src/app/api/users/route.ts` and `src/app/api/teams/route.ts`), only one `route.ts` from the server directory would be copied, and it would go to whichever `providedFiles` entry matches first.

**Fix:** Require a 1:1 mapping between server directory files and `provides.files` entries, or add a `serverFile` field to the provides schema that explicitly declares the mapping.

### MEDIUM-5: Generation Prompt Does Not Specify Component Name

**File:** `src/compose/generator.ts` (lines 162-268)

**Issue:** The `buildGenerationPrompt()` function tells the AI to generate "a single TypeScript React component file" but never specifies what the component should be named. The `targetPath` is included, which implies the filename, but the AI is left to infer the component name from the feature name and variant. This could lead to inconsistent naming across generated components.

**Impact:** Inconsistent component naming in generated projects. The assembler does not post-process component names.

**Fix:** Derive the expected component name from `targetPath` (e.g., `dashboard-page-client.tsx` -> `DashboardPageClient`) and include it explicitly in the prompt.

---

### LOW-1: `filesWritten` Counter in Assembler Is Unreliable

**File:** `src/compose/assembler.ts` (lines 62-111)

**Issue:** The `filesWritten` counter starts by counting ALL files from the copied template (line 69), then incrementally adds files from each step. But the subsequent steps (globals.css, prisma schema, middleware, etc.) may overwrite files that were already counted from the template copy. For example, if the template includes a `prisma/schema.prisma`, it gets counted in step 1, and then step 4 overwrites it and increments the counter again. The reported count is inflated.

**Impact:** Misleading `filesWritten` count in `AssembleResult`. No functional issue.

**Fix:** Count only files that exist after all steps complete, not incrementally.

### LOW-2: `color-config.ts` Approaches 300 Lines

**File:** `src/compose/color-config.ts` (298 lines)

**Issue:** At 298 lines, this file is 2 lines below the 300-line quality gate. Most of the content is CSS template strings, which are inherently verbose. The file has a single clear responsibility (generate themed CSS from color inputs), so splitting it would be artificial.

**Impact:** None currently. But any additions will push it over the limit.

**Fix:** Accept as-is. If more tokens or dark mode rules are added, extract the CSS templates into a separate `color-templates.ts` file.

### LOW-3: `assembler.ts` Does Not Run `prisma generate` or `npm install`

**File:** `src/compose/assembler.ts` (lines 60-111)

**Issue:** The implementation plan (Task 9) called for step 8 to "install dependencies" and step 9 to "run `prisma generate`". The actual implementation writes the merged package.json (step 8) and writes the generation manifest (step 9) but does NOT execute `npm install` or `prisma generate`. The assembler is a file-writing pipeline, not an execution pipeline.

This may be intentional -- the CLI layer (Phase 5) would handle the install/generate steps. But it is a deviation from the plan.

**Impact:** The assembled project directory is not immediately runnable. `npm install` and `prisma generate` must be run externally.

**Fix:** Document this as intentional deferral to the CLI layer, or add async execution steps.

### LOW-4: `assembler-layouts.ts` Hardcodes Plus Jakarta Sans Font

**File:** `src/compose/assembler-layouts.ts` (lines 19-20)

**Issue:** The root layout hardcodes `Plus_Jakarta_Sans` as the font family. This is not parameterizable from the `AssembleOptions` or any feature configuration. Users who want a different font must manually edit the generated layout.

**Impact:** No customization pathway for font selection.

**Fix:** Add a `fontFamily` parameter to `AssembleOptions` or defer to Phase 5/7 as a feature parameter.

---

## File Size Compliance

| File | Lines | Status |
|---|---|---|
| `resolver.ts` | 266 | OK |
| `generator.ts` | 268 | OK |
| `validate-component.ts` | 290 | OK |
| `assembler.ts` | 111 | OK |
| `assembler-helpers.ts` | 269 | OK |
| `assembler-layouts.ts` | 88 | OK |
| `color-config.ts` | 298 | Borderline (2 lines under limit) |

All files are under the 300-line limit. Responsibilities are cleanly split: assembler orchestrates, helpers implement per-step logic, layouts handle template generation.

---

## Responsibility Check

| File | Single Responsibility | Assessment |
|---|---|---|
| `resolver.ts` | Dependency resolution + topological sort | Clear |
| `generator.ts` | Load context + build prompt | Clear |
| `validate-component.ts` | 5-gate post-generation validation | Clear |
| `assembler.ts` | 9-step assembly orchestration | Clear |
| `assembler-helpers.ts` | Individual assembly step implementations | Acceptable (utility collection for the assembler) |
| `assembler-layouts.ts` | Layout template generation | Clear |

---

## Edge Case Analysis

### Resolver Edge Cases

| Scenario | Handled? | Notes |
|---|---|---|
| Circular dependencies | Yes | Kahn's algorithm detects cycles, descriptive error message |
| Missing features | Yes | Checked at lines 63-69 and 87-92 |
| Self-referencing | No | Silently ignored (HIGH-1) |
| Cross-category conflicts during expansion | Partially | Substitution fails, step 3 catches it but error is misleading (CRITICAL-1) |
| Empty selections array | Yes | Returns empty plan with no features |
| Duplicate selections | Partial | `selectedMap` deduplicates by featureId, but if two selections have same featureId with different variants, last wins silently |

### Validator Edge Cases

| Scenario | Handled? | Notes |
|---|---|---|
| No exports in generated code | Yes | Gate 1 checks for `export` keyword |
| Unknown npm packages | Yes | Gate 2 checks against `KNOWN_PACKAGES` set |
| Hardcoded hex colors | Yes | Gate 3 warns on `[#...]` arbitrary values |
| Missing test IDs | Yes | Gate 4 checks all required IDs from variant |
| Template literal test IDs | Yes | Gate 4 checks 3 formats: static, template, brace |
| Prisma model not referenced | Yes | Gate 5 checks model name appears in source |
| Dynamic className construction | No | `cn()` parsing is basic, misses nested ternaries |

---

## Summary Table

| ID | Severity | Finding | Status |
|---|---|---|---|
| CRITICAL-1 | CRITICAL | Cross-category conflict during auto-expansion produces misleading error | Must fix |
| CRITICAL-2 | CRITICAL | Phase 3 blocking items (red-600, border-white, export pattern) never fixed | Must fix |
| HIGH-1 | HIGH | Self-referencing feature in requires not guarded | Must fix |
| HIGH-2 | HIGH | No try/catch on template directory copy | Must fix |
| HIGH-3 | HIGH | countFiles() vulnerable to circular symlinks | Must fix |
| HIGH-4 | HIGH | Prisma schema merge strips all comments including documentation | Must fix |
| MEDIUM-1 | MEDIUM | TypeScript syntax checker naive about regex and string escapes | Document as known limitation |
| MEDIUM-2 | MEDIUM | Trailing comma on last middleware matcher | Cosmetic, accept |
| MEDIUM-3 | MEDIUM | Nav config string interpolation has no escaping | Fix or validate |
| MEDIUM-4 | MEDIUM | Server file target resolution fragile for multi-route features | Fix mapping |
| MEDIUM-5 | MEDIUM | Generation prompt does not specify component name | Add to prompt |
| LOW-1 | LOW | filesWritten counter double-counts overwritten files | Document |
| LOW-2 | LOW | color-config.ts at 298 lines (borderline) | Accept |
| LOW-3 | LOW | Assembler does not run npm install or prisma generate | Intentional deferral |
| LOW-4 | LOW | Hardcoded Plus Jakarta Sans font | Defer to Phase 5+ |
