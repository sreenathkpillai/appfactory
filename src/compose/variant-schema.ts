import { z } from "zod";

// --- Complexity levels for variant implementations ---
const complexitySchema = z.enum(["low", "medium", "high"]);

// --- Single variant entry within variant.json ---
export const variantEntrySchema = z.object({
  /** Unique identifier for this variant (e.g., "email-password", "social-oauth") */
  id: z.string(),

  /** Relative path to the .tsx implementation file */
  file: z.string(),

  /** Human-readable description of what this variant does */
  description: z.string(),

  /** Guidance on when to select this variant */
  whenToUse: z.string(),

  /** List of capabilities this variant provides (e.g., ["password-reset", "remember-me"]) */
  capabilities: z.array(z.string()).default([]),

  /** Implementation complexity — influences AI selection for appropriate contexts */
  complexity: complexitySchema,

  /** npm packages or feature IDs this variant requires */
  dependencies: z.array(z.string()).default([]),

  /** data-testid values that must appear in the variant's TSX implementation */
  testIds: z.array(z.string()).min(1, "Variants must declare at least one data-testid"),
});

// --- variant.json: array of variant entries (one file per feature) ---
export const variantFileSchema = z
  .array(variantEntrySchema)
  .min(1, "variant.json must contain at least one variant");

export type VariantEntry = z.infer<typeof variantEntrySchema>;
export type VariantFile = z.infer<typeof variantFileSchema>;
export type VariantComplexity = z.infer<typeof complexitySchema>;
